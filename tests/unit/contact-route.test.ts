// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  ctor: vi.fn(),
}));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mocks.send };
    constructor(apiKey: string) {
      mocks.ctor(apiKey);
    }
  },
}));

import { POST } from "@/app/api/contact/route";
import { resetContactRateLimitStore } from "@/lib/contact-rate-limit";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "I would like to discuss an agentic AI project.",
  website: "",
};

const envKeys = [
  "RESEND_API_KEY",
  "CONTACT_TO_EMAIL",
  "CONTACT_FROM_EMAIL",
] as const;

function setValidEnv() {
  process.env.RESEND_API_KEY = "re_test_secret_key";
  process.env.CONTACT_TO_EMAIL = "owner@example.com";
  process.env.CONTACT_FROM_EMAIL = "Portfolio Contact <contact@example.com>";
}

function clearEnv() {
  for (const key of envKeys) delete process.env[key];
}

function makeRequest(
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.10, 10.0.0.1",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function post(
  body: unknown,
  headers?: Record<string, string>,
): Promise<{ response: Response; json: Record<string, unknown> }> {
  const response = await POST(makeRequest(body, headers));
  return {
    response,
    json: (await response.json()) as Record<string, unknown>,
  };
}

beforeEach(() => {
  mocks.send.mockReset();
  mocks.ctor.mockReset();
  mocks.send.mockResolvedValue({
    data: { id: "email_123" },
    error: null,
  });
  resetContactRateLimitStore();
  setValidEnv();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  clearEnv();
  resetContactRateLimitStore();
});

describe("POST /api/contact", () => {
  it("sends one trimmed message with server-only env config and returns ok only after acceptance", async () => {
    const { response, json } = await post({
      name: "  Ada Lovelace  ",
      email: "  ada@example.com  ",
      message: "  I would like to discuss an agentic AI project.  ",
      website: "",
    });

    expect(response.status).toBe(200);
    expect(json).toEqual({ ok: true });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(mocks.ctor).toHaveBeenCalledWith("re_test_secret_key");
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "Portfolio Contact <contact@example.com>",
        to: "owner@example.com",
        replyTo: "ada@example.com",
        subject: "Portfolio inquiry from Ada Lovelace",
      }),
    );

    const sent = mocks.send.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(String(sent.text)).toContain(
      "I would like to discuss an agentic AI project.",
    );
    expect(JSON.stringify(json)).not.toContain("re_test_secret_key");
    expect(JSON.stringify(json)).not.toContain("owner@example.com");
  });

  it("returns 503 not_configured without sending when CONTACT_TO_EMAIL is omitted", async () => {
    delete process.env.CONTACT_TO_EMAIL;

    const { response, json } = await post(valid);

    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(json).toEqual({ ok: false, code: "not_configured" });
    expect(mocks.ctor).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(
      "[contact] Resend delivery is not configured; expected RESEND_API_KEY, CONTACT_TO_EMAIL, and CONTACT_FROM_EMAIL.",
    );
  });

  it("forwards optional business requirements to the notification email", async () => {
    const { response, json } = await post({
      ...valid,
      business: {
        industry: "  E-commerce & Retail  ",
        businessName: "Northstar Outdoor Co.",
        challenges: ["Customer Support", "Order Processing"],
        suggestedSolution: "Intelligent Customer Support + RAG Knowledge Assistants",
        proposedWorkflow:
          "Customer inquiry → AI intent detection → Response draft → Human approval when required",
        notes: "Peak season triples our inbox volume.",
      },
    });

    expect(response.status).toBe(200);
    expect(json).toEqual({ ok: true });
    expect(mocks.send).toHaveBeenCalledTimes(1);
    const sent = mocks.send.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(String(sent.text)).toContain("Industry: E-commerce & Retail");
    expect(String(sent.text)).toContain("Business: Northstar Outdoor Co.");
    expect(String(sent.text)).toContain(
      "Challenges: Customer Support, Order Processing",
    );
    expect(String(sent.text)).toContain(
      "Workflow notes: Peak season triples our inbox volume.",
    );
    expect(String(sent.text)).not.toContain("  E-commerce & Retail  ");
    expect(String(sent.html)).toContain(
      "Business Requirements · AI Automation Playground",
    );
    expect(String(sent.html)).toContain("Northstar Outdoor Co.");
  });

  it("rejects malformed business requirements without calling Resend", async () => {
    const { response, json } = await post({
      ...valid,
      business: {
        industry: "E-commerce & Retail",
        challenges: [],
        suggestedSolution: "Intelligent Customer Support",
        proposedWorkflow: "Intake → Review",
      },
    });
    expect(response.status).toBe(400);
    expect(json).toEqual({ ok: false, code: "invalid_input" });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("rejects invalid JSON, non-objects, and invalid/incomplete fields without calling Resend", async () => {
    const cases: unknown[] = [
      "{",
      "[]",
      null,
      {},
      { ...valid, name: "A" },
      { ...valid, name: "a".repeat(81) },
      { ...valid, email: "not-an-email" },
      { ...valid, email: `${"a".repeat(250)}@example.com` },
      { ...valid, message: "too short" },
      { ...valid, message: "a".repeat(5001) },
      { ...valid, name: 123 },
      { ...valid, website: 123 },
    ];

    for (const body of cases) {
      const { response, json } = await post(body);
      expect(response.status).toBe(400);
      expect(json).toEqual({ ok: false, code: "invalid_input" });
    }

    expect(mocks.send).not.toHaveBeenCalled();
    expect(mocks.ctor).not.toHaveBeenCalled();
  });

  it("silently accepts honeypot fills without sending", async () => {
    const { response, json } = await post({
      ...valid,
      website: "https://spam.example",
    });

    expect(response.status).toBe(200);
    expect(json).toEqual({ ok: true });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("throttles repeated valid submissions per client IP with Retry-After", async () => {
    for (let index = 0; index < 5; index += 1) {
      const { response } = await post(valid);
      expect(response.status).toBe(200);
    }

    const blocked = await post(valid);
    expect(blocked.response.status).toBe(429);
    expect(blocked.json).toEqual({ ok: false, code: "rate_limited" });
    expect(Number(blocked.response.headers.get("Retry-After"))).toBeGreaterThan(
      0,
    );
    expect(mocks.send).toHaveBeenCalledTimes(5);

    // A different forwarded IP has its own bucket.
    const otherIp = await post(valid, {
      "x-forwarded-for": "203.0.113.11",
    });
    expect(otherIp.response.status).toBe(200);
    expect(mocks.send).toHaveBeenCalledTimes(6);
  });

  it("returns 503 not_configured when Resend env vars are missing or malformed", async () => {
    delete process.env.RESEND_API_KEY;
    const missing = await post(valid);
    expect(missing.response.status).toBe(503);
    expect(missing.json).toEqual({ ok: false, code: "not_configured" });
    expect(mocks.send).not.toHaveBeenCalled();
    expect(JSON.stringify(missing.json)).not.toContain("owner@example.com");

    setValidEnv();
    process.env.CONTACT_TO_EMAIL = "not-an-email";
    const malformed = await post(valid, {
      "x-forwarded-for": "203.0.113.20",
    });
    expect(malformed.response.status).toBe(503);
    expect(malformed.json).toEqual({ ok: false, code: "not_configured" });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("returns generic 500 send_failed without leaking provider, secret, or recipient details", async () => {
    mocks.send.mockResolvedValueOnce({
      data: null,
      error: {
        name: "validation_error",
        message:
          "API key re_test_secret_key is invalid for recipient owner@example.com",
      },
    });

    const { response, json } = await post(valid);
    expect(response.status).toBe(500);
    expect(json).toEqual({ ok: false, code: "send_failed" });
    expect(JSON.stringify(json)).not.toContain("re_test_secret_key");
    expect(JSON.stringify(json)).not.toContain("API key");
    expect(JSON.stringify(json)).not.toContain("owner@example.com");
    expect(console.error).toHaveBeenCalledWith(
      "[contact] Resend delivery failed:",
      "Resend rejected contact email: API key [redacted] is invalid for recipient [redacted]",
    );
  });

  it("returns 500 send_failed when the Resend SDK throws", async () => {
    mocks.send.mockRejectedValueOnce(new Error("network unavailable"));
    const { response, json } = await post(valid);
    expect(response.status).toBe(500);
    expect(json).toEqual({ ok: false, code: "send_failed" });
  });
});
