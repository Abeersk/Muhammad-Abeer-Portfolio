import { describe, expect, it } from "vitest";

import {
  CONTACT_LIMITS,
  contactBusinessSchema,
  contactFormSchema,
} from "@/lib/contact-schema";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "I would like to discuss an agentic AI project.",
  website: "",
};

describe("contactFormSchema", () => {
  it("exposes the documented limits", () => {
    expect(CONTACT_LIMITS).toEqual({
      nameMin: 2,
      nameMax: 80,
      emailMax: 254,
      messageMin: 10,
      messageMax: 5000,
    });
  });

  it("accepts and trims valid values, allowing an omitted honeypot", () => {
    const parsed = contactFormSchema.parse({
      name: "  Ada Lovelace  ",
      email: "  ada@example.com  ",
      message: "  I would like to discuss an agentic AI project.  ",
    });

    expect(parsed).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "I would like to discuss an agentic AI project.",
    });

    expect(contactFormSchema.parse(valid)).toEqual(valid);
  });

  it("reports friendly required, format, and boundary errors", () => {
    const empty = contactFormSchema.safeParse({
      name: "",
      email: "",
      message: "",
    });
    expect(empty.success).toBe(false);
    expect(empty.error?.issues.map((issue) => issue.message)).toEqual([
      "Please enter your name.",
      "Please enter your email address.",
      "Please enter a message.",
    ]);

    const invalid = contactFormSchema.safeParse({
      name: "A",
      email: "not-an-email",
      message: "too short",
    });
    expect(invalid.success).toBe(false);
    expect(invalid.error?.issues.map((issue) => issue.message)).toEqual([
      "Name must be at least 2 characters.",
      "Please enter a valid email address.",
      "Message must be at least 10 characters.",
    ]);

    const tooLong = contactFormSchema.safeParse({
      name: "a".repeat(81),
      email: `${"a".repeat(250)}@example.com`,
      message: "a".repeat(5001),
    });
    expect(tooLong.success).toBe(false);
    expect(tooLong.error?.issues.map((issue) => issue.message)).toEqual([
      "Name must be 80 characters or fewer.",
      "Email must be 254 characters or fewer.",
      "Message must be 5000 characters or fewer.",
    ]);
  });

  it("rejects a filled honeypot", () => {
    const result = contactFormSchema.safeParse({
      ...valid,
      website: "https://spam.example",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      "Spam protection check failed.",
    );
  });

  it("keeps business context optional and trims valid structured values", () => {
    expect(contactFormSchema.parse(valid)).not.toHaveProperty("business");

    const business = {
      industry: "  Community repair café  ",
      businessName: "  FixIt Collective  ",
      challenges: ["  Custom Business Challenges  ", "Repetitive Tasks"],
      suggestedSolution: "  Workflow Automation  ",
      proposedWorkflow: "  Intake → Triage → Review  ",
      notes: "  Volunteers coordinate pickups.  ",
    };
    const parsed = contactFormSchema.parse({ ...valid, business });
    expect(parsed.business).toEqual({
      industry: "Community repair café",
      businessName: "FixIt Collective",
      challenges: ["Custom Business Challenges", "Repetitive Tasks"],
      suggestedSolution: "Workflow Automation",
      proposedWorkflow: "Intake → Triage → Review",
      notes: "Volunteers coordinate pickups.",
    });

    // Optional fields may be omitted entirely.
    expect(
      contactBusinessSchema.parse({
        industry: "E-commerce & Retail",
        challenges: ["Customer Support"],
        suggestedSolution: "Intelligent Customer Support",
        proposedWorkflow: "Intake → Draft → Approval",
      }),
    ).toEqual({
      industry: "E-commerce & Retail",
      challenges: ["Customer Support"],
      suggestedSolution: "Intelligent Customer Support",
      proposedWorkflow: "Intake → Draft → Approval",
    });
  });

  it("rejects malformed or oversized business context", () => {
    const baseBusiness = {
      industry: "E-commerce & Retail",
      challenges: ["Customer Support"],
      suggestedSolution: "Intelligent Customer Support",
      proposedWorkflow: "Intake → Draft → Approval",
    };
    const cases = [
      { ...baseBusiness, industry: "   " },
      { ...baseBusiness, industry: "a".repeat(121) },
      { ...baseBusiness, businessName: "a".repeat(81) },
      { ...baseBusiness, challenges: [] },
      { ...baseBusiness, challenges: Array.from({ length: 15 }, (_, i) => `Challenge ${i}`) },
      { ...baseBusiness, challenges: ["  "] },
      { ...baseBusiness, suggestedSolution: "a".repeat(241) },
      { ...baseBusiness, proposedWorkflow: "a".repeat(601) },
      { ...baseBusiness, notes: "a".repeat(1201) },
    ];

    for (const business of cases) {
      expect(contactFormSchema.safeParse({ ...valid, business }).success).toBe(
        false,
      );
    }
  });
});
