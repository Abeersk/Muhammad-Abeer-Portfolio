import type { RefObject } from "react";
import Image from "next/image";
import { ShieldCheck, X } from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { getVerificationUrl } from "@/lib/certifications";
import type {
  CertificationCardData,
  CertificationsContent,
} from "@/types/portfolio";

type CertificatePreviewDialogProps = {
  /** Selected credential with a resolved local image asset, or `null` when closed. */
  card: CertificationCardData | null;
  content: CertificationsContent;
  onOpenChange: (open: boolean) => void;
  /** Trigger button that opened the preview; focus returns here on close. */
  returnFocusRef: RefObject<HTMLElement | null>;
};

/**
 * Accessible local certificate preview dialog built on shadcn/ui Dialog
 * (Radix): focus trap, Escape/backdrop close, scroll lock, and focus restore.
 * Only image assets resolved from `/public` are previewed here; PDF assets
 * open as a local link from the card instead.
 */
export function CertificatePreviewDialog({
  card,
  content,
  onOpenChange,
  returnFocusRef,
}: CertificatePreviewDialogProps) {
  const imageCard =
    card && card.asset?.kind === "image" ? card : null;
  const certification = imageCard?.certification ?? null;
  const asset = imageCard?.asset ?? null;
  const verifyUrl = certification
    ? getVerificationUrl(certification.verificationUrl)
    : null;
  const title = certification?.title.trim() ?? "";
  const issuer = certification?.issuer.trim() ?? "";
  const assetAlt =
    certification?.assetAlt.trim() || `${title} certificate`;

  return (
    <Dialog open={imageCard !== null} onOpenChange={onOpenChange}>
      {imageCard && certification && asset ? (
        <DialogContent
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            const opener = returnFocusRef.current;
            if (opener && opener.isConnected) {
              event.preventDefault();
              opener.focus();
            }
          }}
          overlayClassName="z-50 bg-black/80 backdrop-blur-md duration-300 supports-backdrop-filter:backdrop-blur-md data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
          className="glass-card max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl gap-0 overflow-y-auto rounded-2xl border border-indigo-500/40 bg-[#0d1322]/95 p-6 text-gray-300 ring-0 duration-300 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 sm:max-w-3xl sm:p-8"
        >
          <DialogClose asChild>
            <button
              type="button"
              className="absolute top-5 right-5 rounded-lg p-2 text-lg text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={content.previewDialog.closeIconLabel}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </DialogClose>

          <span className="font-mono text-[10px] tracking-wider text-indigo-400 uppercase">
            {content.previewDialog.eyebrow}
          </span>
          <DialogTitle className="mt-1 pr-10 text-2xl leading-tight font-bold text-white">
            {title}
          </DialogTitle>
          <DialogDescription className="mt-1 mb-4 font-mono text-xs text-cyan-400">
            {issuer} — {content.statusLabels[certification.status]}
          </DialogDescription>

          <div className="flex justify-center overflow-hidden rounded-xl border border-gray-800 bg-[#050811] p-2">
            <Image
              src={asset.path}
              alt={assetAlt}
              width={1200}
              height={900}
              unoptimized
              className="h-auto max-h-[65vh] w-auto max-w-full rounded-lg object-contain"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-800 pt-4">
            {verifyUrl ? (
              <a
                href={verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 hover:text-emerald-200"
              >
                <ShieldCheck
                  className="size-3.5"
                  aria-hidden="true"
                />
                {content.verifyLabel}{" "}
                <span className="sr-only">
                  for {title} ({content.opensInNewTabLabel})
                </span>
              </a>
            ) : null}
            <DialogClose asChild>
              <button
                type="button"
                className="glass-card ml-auto rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-300 transition-all hover:text-white"
              >
                {content.previewDialog.closeButtonLabel}
              </button>
            </DialogClose>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
