import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import path from "path";
import { existsSync } from "fs";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { ENV } from "./env";
import { isOriginAllowed, parseAllowedOrigins } from "./security";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  const allowedOrigins = parseAllowedOrigins(ENV.allowedOrigins);

  // Restrict CORS with credentials to explicitly allowed origins (plus localhost in dev)
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    res.header("Vary", "Origin");
    if (
      origin &&
      isOriginAllowed(origin, {
        allowedOrigins,
        isProduction: ENV.isProduction,
      })
    ) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header("Access-Control-Allow-Credentials", "true");
    }
    res.header(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS",
    );
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization",
    );

    // Handle preflight requests
    if (req.method === "OPTIONS") {
      res.sendStatus(200);
      return;
    }
    next();
  });

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const staticSiteDirectory = path.resolve(
    process.cwd(),
    process.env.NODE_ENV === "production" ? "dist/website" : "website",
  );
  const staticSiteIndex = path.join(staticSiteDirectory, "index.html");

  if (existsSync(staticSiteIndex)) {
    app.use(express.static(staticSiteDirectory));
    app.get(["/website", "/website/"], (_req, res) => {
      res.sendFile(staticSiteIndex);
    });
  }

  const exportedAppDirectory = path.resolve(
    process.cwd(),
    process.env.NODE_ENV === "production"
      ? "dist/app"
      : "/tmp/siraj-web-export-test",
  );
  const exportedAppIndex = path.join(exportedAppDirectory, "index.html");

  if (existsSync(exportedAppIndex)) {
    app.use("/app", express.static(exportedAppDirectory));
    app.get(["/app", "/app/"], (_req, res) => {
      res.sendFile(exportedAppIndex);
    });
    app.get("/app/*", (req, res, next) => {
      const requestedPath =
        (req.params as Record<string, string>)["0"]?.replace(
          /^\/+|\/+$/g,
          "",
        ) ?? "";
      if (!requestedPath || requestedPath.startsWith("_expo/")) {
        next();
        return;
      }

      const requestedPage = path.resolve(
        exportedAppDirectory,
        `${requestedPath}.html`,
      );
      if (
        !requestedPage.startsWith(`${exportedAppDirectory}${path.sep}`) ||
        !existsSync(requestedPage)
      ) {
        next();
        return;
      }

      res.sendFile(requestedPage);
    });
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`[api] server listening on port ${port}`);
  });
}

startServer().catch(console.error);
