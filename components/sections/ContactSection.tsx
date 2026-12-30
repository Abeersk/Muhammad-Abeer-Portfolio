import { Mail, MapPin } from "lucide-react";

import { ContactForm } from "@/components/features/contact/ContactForm";
import { BusinessRequirementsSummary } from "@/components/features/playground/BusinessRequirementsSummary";
import { ContactBusinessBridge } from "@/components/features/playground/ContactBusinessBridge";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { CopyButton } from "@/components/shared/CopyButton";
import { Reveal } from "@/components/shared/Reveal";
import { contactContent } from "@/data/contact";
import { profile } from "@/data/profile";
import { getEmailHref } from "@/lib/social-links";

/**
 * Contact hub from reference.html lines 1340-1395, preserving the glass
 * container, dark gradient background, two-column layout, location row, and
 * form layout. Public email controls render only when a showcase address is
 * configured; the private delivery inbox stays server-side. The internal
 * Formspree/CONTACT_ENDPOINT note was replaced with privacy guidance.
 */
export function ContactSection() {
  const publicEmail = profile.email;
  const emailHref = getEmailHref(publicEmail);

  return (
    <Section
      id="contact"
      tone="alt"
      className="relative"
      aria-labelledby="contact-heading"
    >
      <ContactBusinessBridge />
      <Container>
        <Reveal>
          <div
            data-contact-card
            className="glass-card rounded-3xl border border-indigo-500/30 p-8 sm:p-12"
          >
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-5">
                <span className="font-mono text-xs tracking-widest text-indigo-400 uppercase">
                  {contactContent.eyebrow}
                </span>
                <h2
                  id="contact-heading"
                  tabIndex={-1}
                  className="text-3xl font-extrabold text-white focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400 sm:text-4xl"
                >
                  {contactContent.title}
                </h2>
                <p className="text-sm leading-relaxed text-gray-300">
                  {contactContent.description}
                </p>

                <div className="space-y-3 pt-2">
                  {emailHref && publicEmail ? (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-200">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                        <Mail className="size-3.5" aria-hidden="true" />
                      </div>
                      <a
                        href={emailHref}
                        className="min-w-0 break-all transition-colors hover:text-indigo-300"
                      >
                        {publicEmail}
                      </a>
                      <CopyButton
                        text={publicEmail}
                        label={contactContent.emailCopyLabel}
                        successMessage={contactContent.emailCopiedMessage}
                        errorMessage={contactContent.emailCopyErrorMessage}
                        className="ml-1"
                      />
                    </div>
                  ) : null}

                  <div className="flex items-center gap-3 text-xs text-gray-200">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                      <MapPin className="size-3.5" aria-hidden="true" />
                    </div>
                    <span>{contactContent.location}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <BusinessRequirementsSummary />
                <ContactForm
                  content={contactContent}
                  email={profile.email}
                  emailHref={emailHref}
                />
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
