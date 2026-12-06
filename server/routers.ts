import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { createRateLimiter, extractClientIp } from "./_core/security";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { askGemini, getGeminiStatus } from "./gemini";

const assistantRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 20,
});

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  assistant: router({
    status: publicProcedure.query(() => getGeminiStatus()),
    ask: publicProcedure
      .input(z.object({ prompt: z.string().trim().min(1).max(4000) }))
      .mutation(({ ctx, input }) => {
        const key = ctx.user?.openId
          ? `user:${ctx.user.openId}`
          : `ip:${extractClientIp(ctx.req)}`;
        const rateLimit = assistantRateLimiter.consume(key);
        if (!rateLimit.allowed) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message:
              "تم تجاوز الحد المؤقت لطلبات المساعد. حاول مجدداً بعد قليل.",
          });
        }
        return askGemini(input.prompt);
      }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
