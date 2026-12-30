import "server-only";

import { contactFormSchema } from "@/lib/contact-schema";
import { checkContactRateLimit } from "@/lib/contact-rate-limit";
import { sendContactEmail } from "@/lib/email";
import { getContactEnv } from "@/lib/env";
import type {
  ContactApiResponse,
  ContactErrorCode,
} from "@/types/portfolio";

// Route Handlers run on the Node.js runtime by default in Next.js; with
// Cache Components enabled the segment `runtime` export is not allowed.
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function jsonResponse(
  body: ContactApiResponse,
  status: number,
  headers?: HeadersInit,
): Response {
  return Response.json(body, {
    status,
    headers: { ...NO_STORE_HEADERS, ...headers },
  });
}

function failure(code: ContactErrorCode, status: number, headers?: HeadersInit) {
  return jsonResponse({ ok: false, code }, status, headers);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isHoneypotFilled(body: Record<string, unknown>): boolean {
  return (
    typeof body.website === "string" && body.website.trim().length > 0
  );
}

/** Best-effort client IP from proxy headers on Vercel/other hosts. */
function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const forwardedIp = forwarded?.split(",")[0]?.trim();
  if (forwardedIp) return forwardedIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

/**
 * Contact delivery endpoint: validates JSON with the shared Zod schema,
 * silently absorbs honeypot fills without sending, applies a best-effort
 * per-IP throttle, then sends one email through Resend. Success is returned
 * only after Resend accepts the message and returns an id.
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure("invalid_input", 400);
  }

  if (!isRecord(body)) {
    return failure("invalid_input", 400);
  }

  // Honeypot: report a generic success without sending anything so bots do
  // not learn how the filter works.
  if (isHoneypotFilled(body)) {
    return jsonResponse({ ok: true }, 200);
  }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return failure("invalid_input", 400);
  }

  const rateLimit = checkContactRateLimit(getClientIdentifier(request));
  if (!rateLimit.allowed) {
    return failure("rate_limited", 429, {
      "Retry-After": String(rateLimit.retryAfterSeconds),
    });
  }

  const env = getContactEnv();
  if (!env) {
    console.error(
      "[contact] Resend delivery is not configured; expected RESEND_API_KEY, CONTACT_TO_EMAIL, and CONTACT_FROM_EMAIL.",
    );
    return failure("not_configured", 503);
  }

  try {
    await sendContactEmail(
      {
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
        business: parsed.data.business,
      },
      env,
    );
    return jsonResponse({ ok: true }, 200);
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message
            .split(env.resendApiKey)
            .join("[redacted]")
            .split(env.to)
            .join("[redacted]")
        : "unknown error";
    console.error("[contact] Resend delivery failed:", detail);
    return failure("send_failed", 500);
  }
}
