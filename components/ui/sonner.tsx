"use client";

import type { CSSProperties } from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * shadcn/ui Sonner wrapper, themed to the reference glass toast.
 * The site is intentionally dark-only, so next-themes is not required.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-emerald-400" />,
        info: <InfoIcon className="size-4 text-amber-400" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-400" />,
        error: <OctagonXIcon className="size-4 text-red-400" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "rgba(13, 19, 34, 0.92)",
          "--normal-text": "#e0e7ff",
          "--normal-border": "rgba(139, 92, 246, 0.5)",
          "--border-radius": "0.75rem",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "!gap-3 !px-4 !py-3 !text-xs !font-medium !shadow-2xl !backdrop-blur-xl",
          description: "!text-gray-300",
          actionButton: "!bg-brand-accent !text-white",
          cancelButton: "!bg-white/5 !text-gray-300",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
