import { BrandIcon } from "@/components/shared/BrandIcon";
import { BrandMark } from "@/components/shared/BrandMark";
import { profile } from "@/data/profile";
import { getPublicSocialLinks } from "@/lib/social-links";

/**
 * Footer from reference.html lines 1398-1414.
 * Social links come from verified profile data in `data/profile.ts`; any
 * missing or malformed entry is hidden rather than rendered as a dead link.
 */
export function SiteFooter() {
  const socials = getPublicSocialLinks(profile.socials);

  return (
    <footer className="border-t border-gray-900 py-8 text-xs text-gray-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-2 text-center">
          <BrandMark size="sm" />
          <span className="font-bold text-gray-200">{profile.name}</span>
          <span className="text-gray-400">| {profile.role}</span>
        </div>
        <p className="text-center">© 2026 {profile.name}. All rights reserved.</p>
        {socials.length > 0 ? (
          <div className="flex items-center gap-4 text-gray-400">
            {socials.map((social) => (
              <a
                key={social.icon}
                href={social.href}
                target={social.target}
                rel={social.rel}
                className="transition-colors hover:text-white"
                aria-label={social.label}
              >
                <BrandIcon name={social.icon} className="size-4" />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </footer>
  );
}
