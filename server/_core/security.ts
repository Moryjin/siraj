const LOCALHOST_ORIGIN_PATTERN =
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/i;

export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

export function isOriginAllowed(
  origin: string | undefined,
  options: { allowedOrigins: readonly string[]; isProduction: boolean },
): boolean {
  if (!origin) return false;
  const normalized = origin.trim().replace(/\/+$/, "");
  if (options.allowedOrigins.includes(normalized)) {
    return true;
  }
  if (!options.isProduction && LOCALHOST_ORIGIN_PATTERN.test(normalized)) {
    return true;
  }
  return false;
}

export type RateLimitOptions = {
  windowMs: number;
  maxRequests: number;
};

export type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; remaining: 0; retryAfterMs: number };

export function createRateLimiter(options: RateLimitOptions) {
  const buckets = new Map<string, { count: number; resetAtMs: number }>();

  const prune = (now: number) => {
    if (buckets.size < 256) return;
    for (const [key, entry] of buckets) {
      if (entry.resetAtMs <= now) {
        buckets.delete(key);
      }
    }
  };

  return {
    consume(key: string, now = Date.now()): RateLimitResult {
      prune(now);
      const current = buckets.get(key);
      if (!current || current.resetAtMs <= now) {
        buckets.set(key, { count: 1, resetAtMs: now + options.windowMs });
        return {
          allowed: true,
          remaining: Math.max(0, options.maxRequests - 1),
        };
      }

      if (current.count >= options.maxRequests) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterMs: Math.max(1, current.resetAtMs - now),
        };
      }

      current.count += 1;
      return {
        allowed: true,
        remaining: Math.max(0, options.maxRequests - current.count),
      };
    },
  };
}

export function extractClientIp(req: {
  headers?: Record<string, string | string[] | undefined>;
  ip?: string;
  socket?: { remoteAddress?: string };
}): string {
  const forwarded = req.headers?.["x-forwarded-for"];
  const firstHop = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === "string"
      ? forwarded.split(",")[0]
      : undefined;
  return firstHop?.trim() || req.ip || req.socket?.remoteAddress || "unknown";
}

export function sanitizeStorageKey(rawKey: string | undefined): string | null {
  if (!rawKey) return null;
  let decoded = rawKey;
  try {
    decoded = decodeURIComponent(rawKey);
  } catch {
    return null;
  }

  const trimmed = decoded.trim();
  if (!trimmed || trimmed.startsWith("/") || trimmed.includes("\\"))
    return null;
  if (/[\0-\x1f\x7f]/.test(trimmed)) return null;

  const segments = trimmed.split("/");
  if (
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return null;
  }

  return segments.join("/");
}
