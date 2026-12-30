import "server-only";

import { Resend } from "resend";

import type { ContactEnv } from "@/lib/env";
import type { ContactSubmission } from "@/lib/contact-schema";

export type ContactEmailInput = Pick<
  ContactSubmission,
  "name" | "email" | "message" | "business"
>;

export type ContactEmailContent = {
  subject: string;
  text: string;
  html: string;
  replyTo: string;
};

const HTML_ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes dynamic values before inserting them into the HTML email. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character] ?? "");
}

/**
 * Removes CR/LF and collapses whitespace so visitor input cannot inject
 * additional email headers through the subject line.
 */
export function sanitizeEmailHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Builds the plain-text and HTML contact notification delivered to the
 * portfolio owner. Every visitor-controlled value is escaped in the HTML,
 * and the subject line is stripped of newlines.
 */
export function buildContactEmail(
  input: ContactEmailInput,
): ContactEmailContent {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  const business = input.business;
  const safeSubjectName = sanitizeEmailHeaderValue(name) || "Visitor";

  const subject = `Portfolio inquiry from ${safeSubjectName}`;

  const textLines = [
    "New message from your portfolio contact form.",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    "",
    "Message:",
    message,
  ];

  if (business) {
    const businessName = business.businessName?.trim();
    const notes = business.notes?.trim();
    textLines.push(
      "",
      "Business requirements (from the AI Automation Playground):",
      `Industry: ${business.industry.trim()}`,
    );
    if (businessName) textLines.push(`Business: ${businessName}`);
    textLines.push(
      `Challenges: ${business.challenges.join(", ")}`,
      `Suggested Solution: ${business.suggestedSolution.trim()}`,
      `Proposed Workflow: ${business.proposedWorkflow.trim()}`,
    );
    if (notes) textLines.push(`Workflow notes: ${notes}`);
  }
  textLines.push("");
  const text = textLines.join("\n");

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");

  const htmlField = (label: string, value: string): string =>
    `<p style="margin:0 0 4px;color:#9ca3af;font-size:12px;">${escapeHtml(label)}</p>` +
    `<p style="margin:0 0 12px;color:#e5e7eb;">${value}</p>`;

  const businessHtml: string[] = [];
  if (business) {
    const businessName = business.businessName?.trim();
    const notes = business.notes?.trim();
    const safeChallenges = escapeHtml(business.challenges.join(", "));
    businessHtml.push(
      '<div style="margin:24px 0 0;padding:16px;border-radius:12px;background:#0b1226;border:1px solid rgba(129,140,248,0.35);">',
      '<p style="margin:0 0 12px;font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#a5b4fc;">Business Requirements · AI Automation Playground</p>',
      htmlField("Industry", escapeHtml(business.industry.trim())),
      businessName ? htmlField("Business", escapeHtml(businessName)) : "",
      htmlField("Challenges", safeChallenges),
      htmlField("Suggested Solution", escapeHtml(business.suggestedSolution.trim())),
      htmlField(
        "Proposed Workflow",
        escapeHtml(business.proposedWorkflow.trim()).replace(/\r?\n/g, "<br />"),
      ),
      notes
        ? htmlField(
            "Workflow notes",
            escapeHtml(notes).replace(/\r?\n/g, "<br />"),
          )
        : "",
      "</div>",
    );
  }

  const html = [
    '<!doctype html>',
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8" />',
    `<title>${escapeHtml(subject)}</title>`,
    "</head>",
    '<body style="margin:0;padding:24px;background:#070a14;color:#f3f4f6;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.6;">',
    '<div style="max-width:640px;margin:0 auto;background:#0d1322;border:1px solid rgba(139,92,246,0.35);border-radius:16px;padding:24px;">',
    '<p style="margin:0 0 16px;font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#818cf8;">Portfolio Contact Form</p>',
    `<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#ffffff;">New inquiry from ${safeName}</h1>`,
    `<p style="margin:0 0 4px;color:#9ca3af;font-size:12px;">Name</p>`,
    `<p style="margin:0 0 12px;color:#ffffff;">${safeName}</p>`,
    `<p style="margin:0 0 4px;color:#9ca3af;font-size:12px;">Email</p>`,
    `<p style="margin:0 0 16px;"><a href="mailto:${safeEmail}" style="color:#a5b4fc;">${safeEmail}</a></p>`,
    `<p style="margin:0 0 4px;color:#9ca3af;font-size:12px;">Message</p>`,
    `<div style="margin:0;padding:16px;border-radius:12px;background:#050811;border:1px solid #1f2937;color:#e5e7eb;white-space:normal;">${safeMessage}</div>`,
    ...businessHtml,
    "</div>",
    "</body>",
    "</html>",
  ].join("");

  return { subject, text, html, replyTo: email };
}

/**
 * Sends one contact notification through Resend. The client is instantiated
 * lazily at send time so the app builds and serves without credentials.
 * Success is returned only after Resend accepts the message and returns an id;
 * provider/config failures throw so the route can return a generic code.
 */
export async function sendContactEmail(
  input: ContactEmailInput,
  env: ContactEnv,
): Promise<{ id: string }> {
  const content = buildContactEmail(input);
  const resend = new Resend(env.resendApiKey);

  const result = await resend.emails.send({
    from: env.from,
    to: env.to,
    replyTo: content.replyTo,
    subject: content.subject,
    text: content.text,
    html: content.html,
  });

  if (result.error || !result.data?.id) {
    const reason = result.error?.message ?? "Resend returned no message id";
    throw new Error(`Resend rejected contact email: ${reason}`);
  }

  return { id: result.data.id };
}
