import "server-only";

/**
 * Best-effort, per-instance in-memory throttling for `POST /api/contact`.
 *
 * This intentionally uses no database or paid service. On serverless
 * platforms each warm instance keeps its own window, so it slows casual
 * repeat submissions but is not a distributed guarantee. For stronger
 * protection, configure platform-level/WAF rate limiting later.
 */
export const CONTACT_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 10 * 60 * 1000,
  maxTrackedIdentifiers: 5000,
} as const;

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

export type ContactRateLimitResult =
  | { allowed: true; remaining: number; resetAt: number }
  | { allowed: false; retryAfterSeconds: number; resetAt: number };

const buckets = new Map<string, RateLimitBucket>();

function pruneExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Returns whether `identifier` (the best-effort client IP) may submit now.
 * Sliding fixed windows reset after `windowMs`; refused requests do not
 * extend the window. Pass `now` for deterministic tests.
 */
export function checkContactRateLimit(
  identifier: string,
  now: number = Date.now(),
): ContactRateLimitResult {
  const key = identifier.trim() || "unknown";
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    if (
      !existing &&
      buckets.size >= CONTACT_RATE_LIMIT.maxTrackedIdentifiers
    ) {
      pruneExpired(now);
    }
    const bucket: RateLimitBucket = {
      count: 1,
      resetAt: now + CONTACT_RATE_LIMIT.windowMs,
    };
    buckets.set(key, bucket);
    return {
      allowed: true,
      remaining: CONTACT_RATE_LIMIT.maxRequests - 1,
      resetAt: bucket.resetAt,
    };
  }

  if (existing.count >= CONTACT_RATE_LIMIT.maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000),
      ),
      resetAt: existing.resetAt,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: CONTACT_RATE_LIMIT.maxRequests - existing.count,
    resetAt: existing.resetAt,
  };
}

/** Clears throttling state (used by tests and local reloads). */
export function resetContactRateLimitStore(): void {
  buckets.clear();
}
