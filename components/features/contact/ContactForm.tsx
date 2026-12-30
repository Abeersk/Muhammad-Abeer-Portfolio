"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Loader2, Send } from "lucide-react";

import { useAutomationOptional } from "@/components/features/playground/automation-context";
import { businessExplorerCopy } from "@/data/business-solutions";
import { contactRoleEnquiryConflict } from "@/data/contact";
import { buildContactBusinessContext } from "@/lib/business-recommendations";
import {
  contactFormSchema,
  type ContactFormValues,
} from "@/lib/contact-schema";
import { cn } from "@/lib/utils";
import type { BusinessContactAttachment } from "@/types/automation";
import type {
  ContactApiResponse,
  ContactContent,
  ContactErrorCode,
} from "@/types/portfolio";

type ContactFeedbackKind = "success" | ContactErrorCode | "network_error";

type ContactFeedback = {
  kind: ContactFeedbackKind;
};

type ContactFormProps = {
  content: ContactContent;
  /** Optional public showcase email and validated mailto href; fallback link is hidden when null. */
  email: string | null;
  emailHref: string | null;
};

const INPUT_CLASSES =
  "w-full rounded-xl border border-gray-800 bg-slate-900/90 px-4 py-3 text-xs text-white placeholder:text-gray-400 transition-colors focus:border-indigo-500";
const INPUT_ERROR_CLASSES =
  "border-red-500/60 focus:border-red-400 aria-invalid:border-red-500/60";
const LABEL_CLASSES =
  "mb-1 block font-mono text-xs text-gray-300";

const ERROR_CODES: readonly ContactErrorCode[] = [
  "invalid_input",
  "rate_limited",
  "not_configured",
  "send_failed",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isContactErrorCode(value: unknown): value is ContactErrorCode {
  return (
    typeof value === "string" &&
    (ERROR_CODES as readonly string[]).includes(value)
  );
}

function resolveErrorCode(
  responseBody: unknown,
  status: number,
): ContactErrorCode {
  if (isRecord(responseBody) && isContactErrorCode(responseBody.code)) {
    return responseBody.code;
  }
  if (status === 400) return "invalid_input";
  if (status === 429) return "rate_limited";
  if (status === 503) return "not_configured";
  return "send_failed";
}

function isConfirmedSuccess(responseBody: unknown): responseBody is ContactApiResponse {
  return isRecord(responseBody) && responseBody.ok === true;
}

/**
 * Contact form from reference.html lines 1363-1390 rebuilt with React Hook
 * Form + the shared Zod schema. Feedback is announced accessibly; success is
 * shown and fields reset only after `/api/contact` confirms Resend acceptance.
 * Failures preserve the visitor's input and show accessible guidance (plus
 * the optional direct-email fallback only when a public email is configured).
 *
 * When rendered inside `AutomationProvider` and the visitor chose "Discuss My
 * Business", business requirements are transferred into the existing form:
 * - the message is prefilled only when the textarea is empty or still holds a
 *   previous auto-generated message; manual text is never overwritten and a
 *   non-destructive conflict choice is shown instead;
 * - name, email, and all other fields are never touched;
 * - removing the summary clears only the auto-generated message;
 * - optional structured `business` context is attached to the existing
 *   `/api/contact` submission.
 *
 * "Discuss a Role" from the résumé dialog uses the same conflict-safe bridge
 * for its suggested message. An active business enquiry keeps priority, and
 * manual text is preserved with a non-destructive replacement choice.
 */
export function ContactForm({ content, email, emailHref }: ContactFormProps) {
  const [feedback, setFeedback] = useState<ContactFeedback | null>(null);
  // Identifies the attachment whose suggested message the visitor has already
  // kept, replaced, or started editing manually. Cleared on a new attachment
  // or after a successful send.
  const [resolvedAttachmentKey, setResolvedAttachmentKey] = useState<
    string | null
  >(null);
  const [resolvedRoleId, setResolvedRoleId] = useState<number | null>(null);
  const submittingRef = useRef(false);
  const lastAutoMessageRef = useRef<string | null>(null);
  const previousAttachmentRef = useRef<BusinessContactAttachment | null>(null);
  const handledRoleIdRef = useRef<number | null>(null);
  const automation = useAutomationOptional();
  const attachment = automation?.contactAttachment ?? null;
  const roleEnquiry = automation?.roleEnquiry ?? null;

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
      website: "",
    },
  });

  const messageValue = useWatch({ control, name: "message" }) ?? "";

  // Bridge playground business requirements into the existing message field.
  // The effect only moves the RHF value: it fills the suggested message when
  // the textarea is empty or still holds the previous auto-generated text, and
  // clears it again when the attachment is removed. Manual content is never
  // overwritten; a conflict offer is derived during render instead.
  useEffect(() => {
    const previous = previousAttachmentRef.current;
    previousAttachmentRef.current = attachment;

    if (!attachment) {
      if (previous) {
        const current = getValues("message");
        if (
          lastAutoMessageRef.current !== null &&
          current === lastAutoMessageRef.current
        ) {
          setValue("message", "", { shouldDirty: true });
        }
        lastAutoMessageRef.current = null;
      }
      return;
    }

    const suggested = attachment.summary.message;
    const current = getValues("message");

    if (current.trim() === "" || current === lastAutoMessageRef.current) {
      if (current !== suggested) {
        setValue("message", suggested, {
          shouldDirty: true,
          shouldValidate: false,
        });
        clearErrors("message");
      }
      lastAutoMessageRef.current = suggested;
      return;
    }

    if (current === suggested) {
      lastAutoMessageRef.current = suggested;
    }
  }, [attachment, clearErrors, getValues, setValue]);

  // Bridge "Discuss a Role" into the same field. Only a fresh offer id is
  // handled; an active business enquiry keeps priority and manual messages
  // are never overwritten.
  useEffect(() => {
    if (!roleEnquiry) return;
    if (handledRoleIdRef.current === roleEnquiry.id) return;
    handledRoleIdRef.current = roleEnquiry.id;

    if (attachment) return;

    const suggested = roleEnquiry.message;
    const current = getValues("message");

    if (current.trim() === "" || current === lastAutoMessageRef.current) {
      if (current !== suggested) {
        setValue("message", suggested, {
          shouldDirty: true,
          shouldValidate: false,
        });
        clearErrors("message");
      }
      lastAutoMessageRef.current = suggested;
    }
  }, [attachment, clearErrors, getValues, roleEnquiry, setValue]);

  const attachmentKey = attachment ? attachment.summary.message : null;
  const messageConflict =
    attachmentKey !== null &&
    resolvedAttachmentKey !== attachmentKey &&
    messageValue.trim() !== "" &&
    messageValue !== attachmentKey
      ? attachmentKey
      : null;
  const roleConflict =
    attachment === null &&
    roleEnquiry !== null &&
    resolvedRoleId !== roleEnquiry.id &&
    messageValue.trim() !== "" &&
    messageValue !== roleEnquiry.message
      ? roleEnquiry
      : null;

  const directEmailHref =
    email && emailHref
      ? `${emailHref}?subject=${encodeURIComponent(content.form.directEmailSubject)}`
      : null;

  function applySuggestedMessage() {
    if (!messageConflict) return;
    setValue("message", messageConflict, {
      shouldDirty: true,
      shouldValidate: true,
    });
    lastAutoMessageRef.current = messageConflict;
    if (attachmentKey !== null) setResolvedAttachmentKey(attachmentKey);
  }

  function keepCurrentMessage() {
    if (attachmentKey !== null) setResolvedAttachmentKey(attachmentKey);
  }

  function applyRoleSuggestion() {
    if (!roleConflict) return;
    setValue("message", roleConflict.message, {
      shouldDirty: true,
      shouldValidate: true,
    });
    lastAutoMessageRef.current = roleConflict.message;
    setResolvedRoleId(roleConflict.id);
  }

  function keepRoleMessage() {
    if (!roleEnquiry) return;
    setResolvedRoleId(roleEnquiry.id);
  }

  async function submitValues(values: ContactFormValues) {
    // Guard against duplicate submits (e.g. Enter while the request is in
    // flight) before the disabled button state has painted.
    if (submittingRef.current) return;
    submittingRef.current = true;
    setFeedback(null);

    try {
      const payload: Record<string, unknown> = {
        name: values.name,
        email: values.email,
        message: values.message,
        website: values.website ?? "",
      };
      if (attachment) {
        payload.business = buildContactBusinessContext(attachment);
      }

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      let responseBody: unknown = null;
      try {
        responseBody = await response.json();
      } catch {
        responseBody = null;
      }

      if (response.ok && isConfirmedSuccess(responseBody)) {
        reset();
        lastAutoMessageRef.current = null;
        setResolvedAttachmentKey(null);
        setResolvedRoleId(null);
        if (attachment) automation?.removeContactAttachment();
        setFeedback({ kind: "success" });
        return;
      }

      setFeedback({
        kind: resolveErrorCode(responseBody, response.status),
      });
    } catch {
      setFeedback({ kind: "network_error" });
    } finally {
      submittingRef.current = false;
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(submitValues)(event);
  }

  const feedbackKind = feedback?.kind ?? null;
  const isSuccess = feedbackKind === "success";
  const isWarning = feedbackKind === "not_configured" || feedbackKind === "rate_limited";
  const feedbackRole = isSuccess ? "status" : "alert";
  const feedbackClass = isSuccess
    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
    : isWarning
      ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
      : "border-red-500/30 bg-red-500/10 text-red-300";

  function feedbackMessage(kind: ContactFeedbackKind): string {
    return content.feedback[kind];
  }

  return (
    <form
      id="contact-form"
      onSubmit={handleFormSubmit}
      className="relative space-y-4"
      noValidate
      aria-busy={isSubmitting}
    >
      {/* Honeypot: off-screen and out of the tab order; must stay empty. */}
      <div
        className="pointer-events-none absolute top-auto -left-[9999px] h-px w-px overflow-hidden"
        aria-hidden="true"
      >
        <label htmlFor="contact-website">{content.form.honeypotLabel}</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={LABEL_CLASSES}>
            {content.form.nameLabel}
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            placeholder={content.form.namePlaceholder}
            className={cn(INPUT_CLASSES, errors.name && INPUT_ERROR_CLASSES)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={
              errors.name ? "contact-name-error" : undefined
            }
            {...register("name")}
          />
          {errors.name?.message ? (
            <p
              id="contact-name-error"
              className="mt-1 text-[11px] leading-relaxed text-red-300"
            >
              {errors.name.message}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="contact-email" className={LABEL_CLASSES}>
            {content.form.emailLabel}
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder={content.form.emailPlaceholder}
            className={cn(INPUT_CLASSES, errors.email && INPUT_ERROR_CLASSES)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={
              errors.email ? "contact-email-error" : undefined
            }
            {...register("email")}
          />
          {errors.email?.message ? (
            <p
              id="contact-email-error"
              className="mt-1 text-[11px] leading-relaxed text-red-300"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className={LABEL_CLASSES}>
          {content.form.messageLabel}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          placeholder={content.form.messagePlaceholder}
          className={cn(
            INPUT_CLASSES,
            "min-h-24 resize-y",
            errors.message && INPUT_ERROR_CLASSES,
          )}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          {...register("message", {
            onChange: () => {
              // Typing in the message counts as keeping the visitor's own
              // wording, so any pending conflict offer is dismissed.
              if (attachmentKey !== null) {
                setResolvedAttachmentKey(attachmentKey);
              }
              if (roleEnquiry) {
                setResolvedRoleId(roleEnquiry.id);
              }
            },
          })}
        />
        {errors.message?.message ? (
          <p
            id="contact-message-error"
            className="mt-1 text-[11px] leading-relaxed text-red-300"
          >
            {errors.message.message}
          </p>
        ) : null}
      </div>

      {messageConflict ? (
        <div
          role="group"
          aria-labelledby="contact-message-conflict-title"
          className="rounded-xl border border-amber-500/35 bg-amber-500/[0.08] p-3.5"
        >
          <p
            id="contact-message-conflict-title"
            className="text-xs font-semibold text-amber-100"
          >
            {businessExplorerCopy.messageConflictTitle}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-amber-200/90">
            {businessExplorerCopy.messageConflictDescription}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={keepCurrentMessage}
              className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-[11px] font-medium text-gray-100 transition-colors hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              {businessExplorerCopy.messageConflictKeepLabel}
            </button>
            <button
              type="button"
              onClick={applySuggestedMessage}
              className="rounded-lg border border-indigo-400/50 bg-indigo-500/20 px-3 py-2 text-[11px] font-semibold text-indigo-100 transition-colors hover:border-indigo-300/70 hover:bg-indigo-500/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              {businessExplorerCopy.messageConflictReplaceLabel}
            </button>
          </div>
        </div>
      ) : roleConflict ? (
        <div
          role="group"
          aria-labelledby="contact-message-conflict-title"
          className="rounded-xl border border-amber-500/35 bg-amber-500/[0.08] p-3.5"
        >
          <p
            id="contact-message-conflict-title"
            className="text-xs font-semibold text-amber-100"
          >
            {contactRoleEnquiryConflict.title}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-amber-200/90">
            {contactRoleEnquiryConflict.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={keepRoleMessage}
              className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-[11px] font-medium text-gray-100 transition-colors hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              {contactRoleEnquiryConflict.keepLabel}
            </button>
            <button
              type="button"
              onClick={applyRoleSuggestion}
              className="rounded-lg border border-indigo-400/50 bg-indigo-500/20 px-3 py-2 text-[11px] font-semibold text-indigo-100 transition-colors hover:border-indigo-300/70 hover:bg-indigo-500/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              {contactRoleEnquiryConflict.replaceLabel}
            </button>
          </div>
        </div>
      ) : null}

      {feedback && feedbackKind ? (
        <div
          key={feedbackKind}
          id="form-feedback"
          role={feedbackRole}
          aria-live={isSuccess ? "polite" : "assertive"}
          className={cn(
            "rounded-xl border p-3.5 text-xs leading-relaxed",
            feedbackClass,
          )}
        >
          <span>{feedbackMessage(feedbackKind)}</span>
          {!isSuccess && directEmailHref ? (
            <>
              {" "}
              <a
                href={directEmailHref}
                className="font-semibold text-white underline underline-offset-2 hover:text-indigo-200"
              >
                {email}
              </a>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          id="submit-btn"
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="gradient-btn flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-xs font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
        >
          {isSubmitting ? (
            <Loader2
              className="size-3.5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <Send className="size-3.5" aria-hidden="true" />
          )}
          <span>
            {isSubmitting
              ? content.form.submittingLabel
              : content.form.submitLabel}
          </span>
        </button>

        {directEmailHref ? (
          <a
            href={directEmailHref}
            className="glass-card flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-xs font-semibold text-gray-200 transition-all hover:text-white sm:flex-none"
          >
            <Send className="size-3.5" aria-hidden="true" />
            <span>{content.form.directEmailLabel}</span>
          </a>
        ) : null}
      </div>

      <p className="font-mono text-[11px] leading-relaxed text-gray-400">
        {content.form.privacyNote}
      </p>
    </form>
  );
}
