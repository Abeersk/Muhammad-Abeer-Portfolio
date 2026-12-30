import type { ContactContent } from "@/types/portfolio";

/**
 * Contact section copy preserved from reference.html lines 1340-1395.
 * The internal Formspree / CONTACT_ENDPOINT integration note was replaced
 * with concise privacy guidance (no delivery endpoint or private recipient
 * address is exposed to the visitor). Optional public email controls appear
 * only if a showcase address is later added to `data/profile.ts`.
 */
/**
 * Editable message suggested when a visitor chooses "Discuss a Role" in the
 * résumé dialog. It is only applied to an empty/auto-filled message field;
 * manual text and active business enquiries are preserved.
 */
export const contactRoleEnquiryMessage =
  "Hi Abeer, I came across your portfolio and would like to discuss a potential opportunity with you.";

/** Non-destructive conflict copy when a manual message already exists. */
export const contactRoleEnquiryConflict = {
  title: "Keep your current message?",
  description:
    "Your message was left untouched. Would you like to replace it with the suggested role enquiry, or keep what you already wrote?",
  keepLabel: "Keep My Message",
  replaceLabel: "Use Suggested Message",
} as const;

export const contactContent = {
  eyebrow: "Let's Work Together",
  title: "Have a project or remote role in mind?",
  description:
    "I'm open to international remote opportunities, freelance AI automation projects, and full-stack web application builds.",
  location: "Hyderabad, Pakistan (Open to Global Remote)",
  emailCopyLabel: "Copy email",
  emailCopiedMessage: "Email copied!",
  emailCopyErrorMessage:
    "Couldn't copy automatically. Please select the email address and copy it manually.",
  form: {
    nameLabel: "Your Name",
    namePlaceholder: "Alex Rivera",
    emailLabel: "Your Email",
    emailPlaceholder: "alex@company.com",
    messageLabel: "Message",
    messagePlaceholder: "Tell me about your project, role, or timeline...",
    submitLabel: "Send Message",
    submittingLabel: "Sending...",
    directEmailLabel: "Direct Email",
    directEmailSubject: "Portfolio Inquiry",
    honeypotLabel: "Leave this field empty",
    privacyNote:
      "Your details are only used to reply to this inquiry and are never shared or added to a mailing list.",
  },
  feedback: {
    success:
      "Your message has been delivered successfully. Thank you for reaching out!",
    invalid_input: "Please check the form and try again.",
    rate_limited:
      "Too many messages sent from this connection. Please wait a few minutes and try again.",
    not_configured:
      "Online form delivery isn't configured right now, so your message was not sent. Please reach out through LinkedIn or Upwork using the links in the hero.",
    send_failed:
      "Your message couldn't be sent right now. Your text is still here so you can try again.",
    network_error:
      "A network error prevented delivery, so your message was not sent. Check your connection and try again.",
  },
} as const satisfies ContactContent;
