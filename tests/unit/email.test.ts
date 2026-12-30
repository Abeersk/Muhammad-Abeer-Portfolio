// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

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

import type { ContactEnv } from "@/lib/env";
import {
  buildContactEmail,
  escapeHtml,
  sanitizeEmailHeaderValue,
  sendContactEmail,
} from "@/lib/email";

const env: ContactEnv = {
  resendApiKey: "re_test_secret_key",
  to: "owner@example.com",
  from: "Portfolio Contact <contact@example.com>",
};

const input = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "I would like to discuss an agentic AI project.",
};

beforeEach(() => {
  mocks.send.mockReset();
  mocks.ctor.mockReset();
});

describe("contact email templates", () => {
  it("escapes HTML and strips line breaks from subject values", () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;",
    );
    expect(sanitizeEmailHeaderValue("Ada\r\nBcc: evil@example.com")).toBe(
      "Ada Bcc: evil@example.com",
    );

    const built = buildContactEmail({
      name: "Ada <Admin>\r\nBcc: evil@example.com",
      email: "ada+tag@example.com",
      message: `Hello & <script>alert("x")</script>\nSecond line 'ok'`,
    });

    expect(built.replyTo).toBe("ada+tag@example.com");
    expect(built.subject).not.toMatch(/[\r\n]/);
    expect(built.subject).toContain("Ada <Admin> Bcc: evil@example.com");
    expect(built.text).toContain("ada+tag@example.com");
    expect(built.text).toContain(`Hello & <script>alert("x")</script>`);
    expect(built.html).toContain("Ada &lt;Admin&gt;");
    expect(built.html).not.toContain("<script>");
    expect(built.html).toContain(
      "Hello &amp; &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;<br />Second line &#39;ok&#39;",
    );
  });

  it("leaves the template unchanged when no business context is attached", () => {
    const built = buildContactEmail(input);
    expect(built.text).toBe(
      [
        "New message from your portfolio contact form.",
        "",
        "Name: Ada Lovelace",
        "Email: ada@example.com",
        "",
        "Message:",
        "I would like to discuss an agentic AI project.",
        "",
      ].join("\n"),
    );
    expect(built.text).not.toContain("Business requirements");
    expect(built.html).not.toContain("Business Requirements");
  });

  it("adds plain-text and escaped HTML business requirements only when present", () => {
    const built = buildContactEmail({
      ...input,
      business: {
        industry: `Community repair café <script>alert("x")</script>`,
        businessName: "FixIt & Co.",
        challenges: ["Custom Business Challenges", "Repetitive Tasks"],
        suggestedSolution: "Workflow Automation",
        proposedWorkflow: "Intake → Triage → <Review>",
        notes: `Line one & <b>bold</b>\nLine two`,
      },
    });

    expect(built.text).toContain(
      [
        "Business requirements (from the AI Automation Playground):",
        `Industry: Community repair café <script>alert("x")</script>`,
        "Business: FixIt & Co.",
        "Challenges: Custom Business Challenges, Repetitive Tasks",
        "Suggested Solution: Workflow Automation",
        "Proposed Workflow: Intake → Triage → <Review>",
        "Workflow notes: Line one & <b>bold</b>\nLine two",
      ].join("\n"),
    );

    expect(built.html).toContain("Business Requirements · AI Automation Playground");
    expect(built.html).toContain(
      "Community repair café &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;",
    );
    expect(built.html).toContain("FixIt &amp; Co.");
    expect(built.html).toContain("Custom Business Challenges, Repetitive Tasks");
    expect(built.html).toContain("Intake → Triage → &lt;Review&gt;");
    expect(built.html).toContain("Line one &amp; &lt;b&gt;bold&lt;/b&gt;<br />Line two");
    expect(built.html).not.toContain("<script>alert");
    expect(built.html).not.toContain("<b>bold</b>");

    // Optional business name and notes are omitted when blank.
    const minimal = buildContactEmail({
      ...input,
      business: {
        industry: "E-commerce & Retail",
        businessName: "   ",
        challenges: ["Customer Support"],
        suggestedSolution: "Intelligent Customer Support",
        proposedWorkflow: "Intake → Draft → Approval",
        notes: "   ",
      },
    });
    expect(minimal.text).toContain("Industry: E-commerce & Retail");
    expect(minimal.text).not.toContain("Business:");
    expect(minimal.text).not.toContain("Workflow notes:");
    expect(minimal.html).not.toContain(">Business<");
    expect(minimal.html).not.toContain("Workflow notes");
  });
});

describe("sendContactEmail", () => {
  it("sends one email through Resend with visitor replyTo", async () => {
    mocks.send.mockResolvedValue({
      data: { id: "email_123" },
      error: null,
    });

    const result = await sendContactEmail(input, env);

    expect(result).toEqual({ id: "email_123" });
    expect(mocks.ctor).toHaveBeenCalledWith("re_test_secret_key");
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: env.from,
        to: env.to,
        replyTo: "ada@example.com",
        subject: "Portfolio inquiry from Ada Lovelace",
        text: expect.stringContaining(input.message),
        html: expect.stringContaining(input.message),
      }),
    );
  });

  it("throws when Resend returns a provider error or no message id", async () => {
    mocks.send.mockResolvedValueOnce({
      data: null,
      error: { name: "validation_error", message: "Domain not verified" },
    });
    await expect(sendContactEmail(input, env)).rejects.toThrow(
      "Resend rejected contact email: Domain not verified",
    );

    mocks.send.mockResolvedValueOnce({ data: null, error: null });
    await expect(sendContactEmail(input, env)).rejects.toThrow(
      "Resend returned no message id",
    );
  });

  it("propagates SDK/network failures so callers never report success", async () => {
    mocks.send.mockRejectedValueOnce(new Error("network unavailable"));
    await expect(sendContactEmail(input, env)).rejects.toThrow(
      "network unavailable",
    );
  });
});
