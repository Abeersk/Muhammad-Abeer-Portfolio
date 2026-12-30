// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  CONTACT_RATE_LIMIT,
  checkContactRateLimit,
  resetContactRateLimitStore,
} from "@/lib/contact-rate-limit";

beforeEach(() => {
  resetContactRateLimitStore();
});

afterEach(() => {
  resetContactRateLimitStore();
});

describe("contact rate limit", () => {
  it("allows up to the configured limit per identifier and window", () => {
    const now = 1_000_000;

    for (let index = 0; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
      const result = checkContactRateLimit("203.0.113.10", now + index);
      expect(result.allowed).toBe(true);
      if (result.allowed) {
        expect(result.remaining).toBe(
          CONTACT_RATE_LIMIT.maxRequests - index - 1,
        );
      }
    }

    const blocked = checkContactRateLimit("203.0.113.10", now + 100);
    expect(blocked).toEqual({
      allowed: false,
      retryAfterSeconds: Math.ceil(
        (now + CONTACT_RATE_LIMIT.windowMs - (now + 100)) / 1000,
      ),
      resetAt: now + CONTACT_RATE_LIMIT.windowMs,
    });
  });

  it("tracks identifiers independently and accepts missing identifiers", () => {
    const now = 5_000;
    for (let index = 0; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
      checkContactRateLimit("203.0.113.10", now);
    }
    expect(checkContactRateLimit("203.0.113.10", now).allowed).toBe(false);
    expect(checkContactRateLimit("203.0.113.11", now).allowed).toBe(true);

    const missing = checkContactRateLimit("", now);
    expect(missing).toMatchObject({
      allowed: true,
      remaining: CONTACT_RATE_LIMIT.maxRequests - 1,
    });
    // Missing identifiers share the "unknown" bucket.
    expect(checkContactRateLimit("unknown", now)).toMatchObject({
      allowed: true,
      remaining: CONTACT_RATE_LIMIT.maxRequests - 2,
    });
  });

  it("resets after the window without extending on blocked requests", () => {
    const start = 10_000;
    for (let index = 0; index < CONTACT_RATE_LIMIT.maxRequests; index += 1) {
      checkContactRateLimit("198.51.100.4", start);
    }

    const blocked = checkContactRateLimit(
      "198.51.100.4",
      start + CONTACT_RATE_LIMIT.windowMs - 1,
    );
    expect(blocked).toMatchObject({
      allowed: false,
      retryAfterSeconds: 1,
    });

    const nextWindow = checkContactRateLimit(
      "198.51.100.4",
      start + CONTACT_RATE_LIMIT.windowMs,
    );
    expect(nextWindow.allowed).toBe(true);
    if (nextWindow.allowed) {
      expect(nextWindow.remaining).toBe(
        CONTACT_RATE_LIMIT.maxRequests - 1,
      );
    }
  });
});
