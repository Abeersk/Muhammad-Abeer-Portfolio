import Image from "next/image";

import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClasses: Record<NonNullable<BrandMarkProps["size"]>, string> = {
  sm: "h-6 w-6",
  md: "h-12 w-16",
  lg: "h-14 w-14",
};

const imageSizes: Record<NonNullable<BrandMarkProps["size"]>, string> = {
  sm: "24px",
  md: "64px",
  lg: "56px",
};

/**
 * Brand mark using the MA logo artwork from `profile.brandLogo` (currently
 * rendered in the navbar and footer) without a surrounding box. Decorative by
 * default; the surrounding link or heading supplies the accessible name.
 */
export function BrandMark({ size = "md", className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center",
        sizeClasses[size],
        className,
      )}
    >
      <Image
        src={profile.brandLogo}
        alt=""
        fill
        sizes={imageSizes[size]}
        className="object-contain"
        style={
          profile.brandLogoScale
            ? { scale: String(profile.brandLogoScale) }
            : undefined
        }
      />
    </span>
  );
}
