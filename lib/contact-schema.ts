import { z } from "zod";

/**
 * Optional structured business context transferred from the AI Automation
 * Playground when the visitor chooses "Discuss My Business". Present only
 * after the visitor explicitly submits the existing contact form; bounded and
 * trimmed so the notification email stays readable and abuse-resistant.
 */
export const contactBusinessSchema = z.object({
  industry: z.string().trim().min(1).max(120),
  businessName: z.string().trim().max(80).optional(),
  challenges: z
    .array(z.string().trim().min(1).max(120))
    .min(1)
    .max(14),
  suggestedSolution: z.string().trim().min(1).max(240),
  proposedWorkflow: z.string().trim().min(1).max(600),
  notes: z.string().trim().max(1200).optional(),
});

/**
 * Shared contact form schema used by React Hook Form on the client and the
 * `POST /api/contact` Route Handler on the server.
 *
 * - `name`: trimmed, 2–80 characters
 * - `email`: trimmed, valid address, at most 254 characters
 * - `message`: trimmed, 10–5000 characters
 * - `website`: honeypot field that must stay empty (hidden from visitors)
 * - `business`: optional structured business requirements from the playground
 */
export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .pipe(
      z
        .string()
        .min(2, "Name must be at least 2 characters.")
        .max(80, "Name must be 80 characters or fewer."),
    ),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .pipe(
      z
        .string()
        .max(254, "Email must be 254 characters or fewer.")
        .pipe(z.email("Please enter a valid email address.")),
    ),
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message.")
    .pipe(
      z
        .string()
        .min(10, "Message must be at least 10 characters.")
        .max(5000, "Message must be 5000 characters or fewer."),
    ),
  website: z
    .string()
    .max(0, "Spam protection check failed.")
    .optional(),
  business: contactBusinessSchema.optional(),
});

export type ContactBusinessValues = z.infer<typeof contactBusinessSchema>;
export type ContactFormValues = z.infer<typeof contactFormSchema>;
export type ContactSubmission = ContactFormValues;

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 254,
  messageMin: 10,
  messageMax: 5000,
} as const;
