import "server-only";

export type ContactEnv = {
  resendApiKey: string;
  to: string;
  from: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FROM_WITH_NAME_PATTERN = /^[^<>\r\n]+<([^<>\r\n]+)>$/;

function isEmailAddress(value: string): boolean {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

function isValidFromAddress(value: string): boolean {
  if (/[\r\n]/.test(value)) return false;
  if (isEmailAddress(value)) return true;
  const match = FROM_WITH_NAME_PATTERN.exec(value);
  const address = match?.[1]?.trim();
  return Boolean(address && isEmailAddress(address));
}

/**
 * Reads and validates Resend contact settings lazily so the site can build
 * and render without email credentials. All three variables — RESEND_API_KEY,
 * CONTACT_TO_EMAIL, and CONTACT_FROM_EMAIL — are required for live delivery;
 * missing or malformed configuration returns `null` and the contact route
 * reports a generic `not_configured` 503 response. Secrets stay server-side
 * (`server-only`) and are never returned to clients.
 */
export function getContactEnv(): ContactEnv | null {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();

  if (
    !resendApiKey ||
    /\s/.test(resendApiKey) ||
    !to ||
    !isEmailAddress(to) ||
    !from ||
    !isValidFromAddress(from)
  ) {
    return null;
  }

  return { resendApiKey, to, from };
}

export function isContactConfigured(): boolean {
  return getContactEnv() !== null;
}
