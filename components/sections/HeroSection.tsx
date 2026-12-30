import Image from "next/image";
import { ArrowRight, FileText, Zap } from "lucide-react";

import { AgentCoreMap } from "@/components/features/agent-core/AgentCoreMap";
import { ResumeTrigger } from "@/components/features/resume/ResumeTrigger";
import { Container } from "@/components/layout/Container";
import { BrandIcon } from "@/components/shared/BrandIcon";
import { HeroBackdrop } from "@/components/shared/HeroBackdrop";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { TypingHeadline } from "@/components/shared/TypingHeadline";
import { heroContent } from "@/data/hero";
import { profile } from "@/data/profile";
import { getPublicSocialLinks } from "@/lib/social-links";
import { cn } from "@/lib/utils";
import type {
  HeroBadge,
  HeroContent,
  SocialIcon,
} from "@/types/portfolio";

const badgeToneClasses = {
  emerald: "border-emerald-500/30 bg-emerald-500/5 gap-3",
  indigo: "border-white/10",
  blue: "border-white/10",
  cyan: "border-white/10",
  purple: "border-white/10",
} as const;

const badgeIconClasses = {
  emerald: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  indigo: "bg-indigo-500/15 border-indigo-500/30 text-indigo-400",
  blue: "bg-blue-500/15 border-blue-500/30 text-blue-400",
  cyan: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400",
  purple: "bg-purple-500/15 border-purple-500/30 text-purple-400",
} as const;

/** Soft white icons by default; subtle brand-tinted hover halo per network. */
const socialHoverClasses: Record<SocialIcon, string> = {
  github:
    "hover:border-white/35 hover:text-white hover:shadow-[0_0_26px_-10px_rgba(255,255,255,0.55)]",
  linkedin:
    "hover:border-[#0a66c2]/70 hover:text-[#7cc0ff] hover:shadow-[0_0_26px_-10px_rgba(10,102,194,0.9)]",
  upwork:
    "hover:border-[#6fda44]/65 hover:text-[#94e86b] hover:shadow-[0_0_26px_-10px_rgba(111,218,68,0.85)]",
  x: "hover:border-white/35 hover:text-white hover:shadow-[0_0_26px_-10px_rgba(255,255,255,0.55)]",
  mail: "hover:border-cyan-400/50 hover:text-cyan-200 hover:shadow-[0_0_26px_-10px_rgba(34,211,238,0.75)]",
};

/**
 * Hero section from reference.html lines 471-725.
 * Server-rendered frame with interactive islands: backdrop motion, typed role,
 * resume dialog triggers, and the Agent Core Orchestration Map.
 */
export function HeroSection() {
  const portrait: HeroContent["portrait"] = heroContent.portrait;
  const badges: readonly HeroBadge[] = heroContent.badges;
  const socials = getPublicSocialLinks(profile.socials);

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-screen items-center justify-center overflow-hidden pt-32 pb-20"
    >
      <HeroBackdrop />

      <Container className="relative z-10 w-full">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 text-center lg:col-span-5 lg:text-left">
            <div className="glass-card inline-flex items-center gap-2 rounded-full border-indigo-500/30 px-3.5 py-1.5 font-mono text-xs text-indigo-300">
              <span className="size-2 animate-ping rounded-full bg-indigo-400" />
              {heroContent.availabilityLabel}
            </div>

            <h1
              id="hero-heading"
              className="text-4xl leading-[1.12] font-black tracking-tight text-white sm:text-5xl"
            >
              {heroContent.headingPrefix}{" "}
              <span className="gradient-text">
                {heroContent.headingHighlight}
              </span>{" "}
              {heroContent.headingSuffix}
            </h1>

            <TypingHeadline
              phrases={profile.typedPhrases}
              srLabel={`${profile.role}: ${profile.typedPhrases.join(", ")}`}
            />

            <p className="mx-auto max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base lg:mx-0">
              {heroContent.intro.lead}{" "}
              <strong className="text-white">{heroContent.intro.name}</strong>
              {heroContent.intro.middle}{" "}
              <strong className="text-indigo-300">
                {heroContent.intro.focus}
              </strong>
              .
            </p>

            <ul
              aria-label="Core areas of expertise"
              className="flex flex-wrap items-center justify-center gap-1.5 lg:justify-start"
            >
              {heroContent.techStack.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-cyan-400/15 bg-white/[0.035] px-2 py-0.5 font-mono text-[10px] tracking-wide text-cyan-100/90 sm:text-[11px]"
                >
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-col items-center gap-3 pt-2 lg:items-start">
              <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <a
                  href="#projects"
                  className="gradient-btn flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-white transition-all hover:scale-[1.02]"
                >
                  <span>Explore Case Studies</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </a>

                <ResumeTrigger className="glass-card flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-gray-200 transition-all hover:text-white">
                  <FileText
                    className="size-3 text-indigo-400"
                    aria-hidden="true"
                  />
                  <span>Preview Resume</span>
                </ResumeTrigger>
              </div>

              <a
                href="#automation-playground"
                className="group inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-500/[0.06] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-wide text-cyan-200 shadow-[0_0_28px_-12px_rgba(34,211,238,0.75)] transition-all hover:border-cyan-300/50 hover:bg-cyan-500/10 hover:text-cyan-100 hover:shadow-[0_0_34px_-10px_rgba(34,211,238,0.85)]"
              >
                <Zap
                  className="size-3.5 shrink-0 text-cyan-300 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  aria-hidden="true"
                />
                <span>Try Interactive Demo</span>
                <ArrowRight
                  className="size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </a>
            </div>

            {socials.length > 0 ? (
              <div className="flex items-center justify-center gap-3 pt-2 lg:justify-start">
                {socials.map((social) => {
                  const tooltipId = `hero-social-tooltip-${social.icon}`;

                  return (
                    <a
                      key={social.icon}
                      href={social.href}
                      target={social.target}
                      rel={social.rel}
                      aria-label={`${social.label} Profile`}
                      aria-describedby={tooltipId}
                      className={cn(
                        "glass-card group relative flex size-10 items-center justify-center rounded-xl text-gray-100 transition-all duration-300 hover:scale-105 focus-visible:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:focus-visible:scale-100",
                        socialHoverClasses[social.icon],
                      )}
                    >
                      <BrandIcon
                        name={social.icon}
                        className="size-[18px] transition-colors duration-300 motion-reduce:transition-none"
                      />
                      <span
                        id={tooltipId}
                        role="tooltip"
                        className="pointer-events-none absolute top-full left-1/2 z-20 mt-2 -translate-x-1/2 rounded-lg border border-white/10 bg-[#0b1224]/95 px-2 py-1 font-mono text-[10px] font-medium whitespace-nowrap text-gray-100 opacity-0 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      >
                        {social.label}
                      </span>
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="flex justify-center lg:col-span-4">
            <div className="hero-img-glow relative h-80 w-72 sm:h-96 sm:w-80">
              <div className="glass-card group relative size-full overflow-hidden rounded-2xl border border-indigo-500/40 p-2">
                {portrait.display === "image" ? (
                  <div className="relative size-full overflow-hidden rounded-xl bg-[#0b1020]">
                    <Image
                      src={portrait.image.src}
                      alt={portrait.image.alt}
                      fill
                      preload
                      sizes="(min-width: 640px) 320px, 288px"
                      className="object-cover object-center grayscale transition-all duration-700 group-hover:grayscale-0"
                    />
                  </div>
                ) : (
                  <div
                    role="img"
                    aria-label={`${portrait.name} — ${portrait.caption} (monogram placeholder until a real portrait is supplied)`}
                    className="relative flex size-full items-center justify-center overflow-hidden rounded-xl bg-[#0b1020] bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.38),transparent_55%),radial-gradient(circle_at_75%_78%,rgba(6,182,212,0.28),transparent_55%)]"
                  >
                    <Image
                      src={profile.brandLogo}
                      alt=""
                      fill
                      loading="eager"
                      sizes="(min-width: 640px) 320px, 288px"
                      className="object-contain p-4 drop-shadow-[0_0_28px_rgba(99,102,241,0.35)]"
                      style={
                        profile.brandLogoScale
                          ? { scale: String(profile.brandLogoScale) }
                          : undefined
                      }
                    />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 rounded-xl border border-white/10 p-3 text-center glass-card">
                  <p className="font-mono text-xs font-bold text-indigo-300">
                    {portrait.name}
                  </p>
                  <p className="text-[11px] text-gray-300">{portrait.caption}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3.5 lg:col-span-3">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={cn(
                  "glass-card flex items-center rounded-2xl p-3.5",
                  badge.pulse ? badgeToneClasses.emerald : "gap-3.5",
                )}
              >
                {badge.pulse ? (
                  <span className="relative flex size-3 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex size-3 rounded-full bg-emerald-500" />
                  </span>
                ) : (
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl border",
                      badgeIconClasses[badge.tone],
                    )}
                  >
                    {badge.icon ? (
                      <Icon name={badge.icon} className="size-4" />
                    ) : null}
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-white">{badge.title}</p>
                  <p
                    className={cn(
                      "text-[11px]",
                      badge.tone === "emerald"
                        ? "text-gray-300"
                        : "text-gray-400",
                    )}
                  >
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Reveal>
          <AgentCoreMap />
        </Reveal>
      </Container>
    </section>
  );
}
