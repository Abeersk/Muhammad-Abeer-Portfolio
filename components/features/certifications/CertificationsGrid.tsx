"use client";

import { useRef, useState } from "react";
import {
  CalendarDays,
  ExternalLink,
  Eye,
  FileText,
  Hash,
  ShieldCheck,
} from "lucide-react";

import {
  getVerificationUrl,
} from "@/lib/certifications";
import { cn } from "@/lib/utils";
import type {
  CertificationCardData,
  CertificationStatus,
  CertificationsContent,
} from "@/types/portfolio";
import { Reveal } from "@/components/shared/Reveal";

import { CertificatePreviewDialog } from "./CertificatePreviewDialog";

const statusBadgeClasses: Record<CertificationStatus, string> = {
  issued:
    "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  "in-progress":
    "border-amber-500/30 bg-amber-500/15 text-amber-300",
};

type CertificationsGridProps = {
  cards: readonly CertificationCardData[];
  content: CertificationsContent;
};

/**
 * Credential grid with optional external verification links and local asset
 * actions (image preview dialog or PDF link). Missing assets/URLs are omitted
 * entirely rather than rendered as placeholders.
 */
export function CertificationsGrid({
  cards,
  content,
}: CertificationsGridProps) {
  const [previewCard, setPreviewCard] =
    useState<CertificationCardData | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  function openPreview(
    card: CertificationCardData,
    trigger: HTMLElement,
  ) {
    returnFocusRef.current = trigger;
    setPreviewCard(card);
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {cards.map((card, index) => {
          const certification = card.certification;
          const asset = card.asset;
          const title = certification.title.trim();
          const issuer = certification.issuer.trim();
          const date = certification.completionDate?.trim() || null;
          const credentialId =
            certification.credentialId?.trim() || null;
          const verifyUrl = getVerificationUrl(
            certification.verificationUrl,
          );
          const dateLabel =
            certification.status === "issued"
              ? content.issuedDateLabel
              : content.expectedDateLabel;

          return (
            <Reveal
              key={certification.id}
              delay={Math.min(index * 60, 180)}
              className="h-full"
            >
              <article
                data-certification-id={certification.id}
                className="glass-card flex h-full flex-col justify-between space-y-4 rounded-2xl border-indigo-500/35 p-6"
              >
                <div className="space-y-2">
                  <span
                    className={cn(
                      "inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px]",
                      statusBadgeClasses[certification.status],
                    )}
                  >
                    {content.statusLabels[certification.status]}
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {title}
                  </h3>
                  <p className="text-xs text-indigo-400">
                    <span className="font-mono">
                      {content.issuerLabel}:
                    </span>{" "}
                    {issuer}
                  </p>
                  {date ? (
                    <p className="flex items-center gap-1.5 text-xs text-gray-400">
                      <CalendarDays
                        className="size-3 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {dateLabel}:{" "}
                        <span className="text-gray-300">{date}</span>
                      </span>
                    </p>
                  ) : null}
                  {credentialId ? (
                    <p className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Hash
                        className="size-3 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {content.credentialIdLabel}:{" "}
                        <span className="font-mono break-all text-gray-300">
                          {credentialId}
                        </span>
                      </span>
                    </p>
                  ) : null}
                </div>

                {verifyUrl || asset ? (
                  <div className="flex flex-wrap items-center gap-3 border-t border-gray-800 pt-3 text-xs">
                    {verifyUrl ? (
                      <a
                        href={verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300 transition-colors hover:bg-emerald-500/20 hover:text-emerald-200"
                      >
                        <ShieldCheck
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        {content.verifyLabel}{" "}
                        <span className="sr-only">
                          for {title} ({content.opensInNewTabLabel})
                        </span>
                        <ExternalLink
                          className="size-3"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}

                    {asset?.kind === "pdf" ? (
                      <a
                        href={asset.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        type="application/pdf"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 font-mono text-[11px] text-indigo-300 transition-colors hover:bg-indigo-500/20 hover:text-indigo-200"
                      >
                        <FileText
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        {content.viewPdfLabel}{" "}
                        <span className="sr-only">
                          for {title} ({content.opensInNewTabLabel})
                        </span>
                      </a>
                    ) : null}

                    {asset?.kind === "image" ? (
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={(event) =>
                          openPreview(card, event.currentTarget)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 font-mono text-[11px] text-indigo-300 transition-colors hover:bg-indigo-500/20 hover:text-indigo-200"
                      >
                        <Eye
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        {content.previewLabel}{" "}
                        <span className="sr-only">for {title}</span>
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </article>
            </Reveal>
          );
        })}
      </div>

      <CertificatePreviewDialog
        card={previewCard}
        content={content}
        onOpenChange={(open) => {
          if (!open) setPreviewCard(null);
        }}
        returnFocusRef={returnFocusRef}
      />
    </>
  );
}
