"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

import { copyTextToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

type CopyButtonProps = {
  text: string;
  /** Accessible name, e.g. "Copy code snippet". */
  label: string;
  successMessage: string;
  errorMessage?: string;
  className?: string;
};

/**
 * Copy control used by the About code window. Uses the Clipboard API with a
 * selection fallback and only reports success when a copy actually succeeded.
 */
export function CopyButton({
  text,
  label,
  successMessage,
  errorMessage = "Couldn't copy automatically. Please select and copy manually.",
  className,
}: CopyButtonProps) {
  async function handleCopy() {
    const copied = await copyTextToClipboard(text);
    if (copied) {
      toast.success(successMessage);
    } else {
      toast.error(errorMessage);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "rounded-md p-1 text-xs text-gray-400 transition-colors hover:text-white",
        className,
      )}
      aria-label={label}
      title={label}
    >
      <Copy className="size-3.5" aria-hidden="true" />
    </button>
  );
}
