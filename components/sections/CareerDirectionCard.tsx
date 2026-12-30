"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Layers, Rocket, Search, Sparkles } from "lucide-react";

import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import type { AboutCareerDirection } from "@/types/portfolio";

const badgeIcons = [Search, Sparkles, Layers, Rocket] as const;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type RevealPhase = "initial" | "hidden" | "visible";

type CareerDirectionCardProps = {
  content: AboutCareerDirection;
  className?: string;
};

/**
 * Compact career-direction card shown in About's right column on desktop
 * (vertically centered against the story column) and stacked after the About
 * content on smaller screens. Frames Forward Deployed Engineering as an
 * intended direction rather than claimed employment.
 *
 * A soft cyan-purple hairline, refined technical grid, and a quiet compass
 * illustration (slow dashed-ring rotation + gentle needle sway) add polish
 * without a busy diagram, looping layout motion, or extra controls. The
 * compass stops animating for reduced-motion users and while off-screen.
 *
 * The card is server-rendered visible. It is only hidden once an observer
 * confirms it sits below the fold, so reduced-motion users, users without
 * IntersectionObserver, and no-JS visitors always see the content.
 */
export function CareerDirectionCard({
  content,
  className,
}: CareerDirectionCardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const [phase, setPhase] = useState<RevealPhase>("initial");

  useEffect(() => {
    if (reducedMotion) return;

    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          setPhase("visible");
          observer.unobserve(entry.target);
          return;
        }

        if (entry.boundingClientRect.top > window.innerHeight) {
          setPhase((previous) =>
            previous === "visible" ? previous : "hidden",
          );
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const hidden = phase === "hidden" && !reducedMotion;

  return (
    <motion.section
      ref={ref}
      aria-labelledby="career-direction-heading"
      initial={false}
      animate={hidden ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
      transition={
        hidden || reducedMotion
          ? { duration: 0 }
          : { duration: 0.55, ease: EASE }
      }
      className={cn(
        "group relative rounded-2xl bg-gradient-to-br from-cyan-400/55 via-indigo-400/20 to-purple-500/60 p-px shadow-[0_26px_70px_-42px_rgba(99,102,241,0.9)] transition-shadow duration-500 hover:shadow-[0_30px_80px_-38px_rgba(34,211,238,0.55)] motion-reduce:transition-none",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-[calc(1rem-1px)] bg-[#070c1a]/95 p-5 backdrop-blur-xl sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_at_50%_18%,black_6%,transparent_78%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 size-48 rounded-full bg-cyan-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-24 size-52 rounded-full bg-purple-500/10 blur-3xl"
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-indigo-300 uppercase">
              {content.eyebrow}
            </p>
            <h3
              id="career-direction-heading"
              className="mt-1.5 text-lg leading-tight font-bold tracking-tight text-white sm:text-xl"
            >
              {content.title}
            </h3>
          </div>

          <CompassIllustration active={!hidden} reducedMotion={reducedMotion} />
        </div>

        <p className="relative mt-3 text-[13px] leading-relaxed text-gray-300 sm:text-sm">
          {content.description}
        </p>

        <ul
          aria-label="Forward Deployed Engineering capabilities"
          className="relative mt-5 grid grid-cols-2 gap-2.5"
        >
          {content.badges.map((badge, index) => {
            const BadgeIcon = badgeIcons[index] ?? Sparkles;
            return (
              <li
                key={badge}
                className="flex min-w-0 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-[11px] leading-snug font-medium text-gray-200 transition-colors duration-300 hover:border-cyan-400/30 hover:bg-cyan-500/[0.08] hover:text-white motion-reduce:transition-none sm:text-xs"
              >
                <BadgeIcon
                  className="size-3.5 shrink-0 text-cyan-300 sm:size-4"
                  aria-hidden="true"
                />
                <span className="min-w-0">{badge}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.section>
  );
}

function CompassIllustration({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  const animate = active && !reducedMotion;

  return (
    <div
      aria-hidden="true"
      className="relative flex size-16 shrink-0 items-center justify-center rounded-full border border-white/[0.07] bg-[radial-gradient(circle_at_35%_30%,rgba(34,211,238,0.18),transparent_58%),rgba(8,14,30,0.72)] shadow-[inset_0_0_18px_rgba(99,102,241,0.18)] sm:size-[4.5rem]"
    >
      <svg
        viewBox="0 0 96 96"
        className="size-full"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient
            id="fde-compass-ring"
            x1="12"
            y1="12"
            x2="84"
            y2="84"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="55%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient
            id="fde-compass-needle"
            x1="48"
            y1="16"
            x2="48"
            y2="80"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="45%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
        </defs>

        <circle
          cx="48"
          cy="48"
          r="42"
          fill="none"
          stroke="url(#fde-compass-ring)"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <g
          stroke="url(#fde-compass-ring)"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeLinecap="round"
        >
          <line x1="48" y1="9" x2="48" y2="14" />
          <line x1="48" y1="82" x2="48" y2="87" />
          <line x1="9" y1="48" x2="14" y2="48" />
          <line x1="82" y1="48" x2="87" y2="48" />
        </g>

        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={animate ? { rotate: 360 } : { rotate: 0 }}
          transition={
            animate
              ? { duration: 60, ease: "linear", repeat: Infinity }
              : { duration: 0 }
          }
        >
          <circle
            cx="48"
            cy="48"
            r="35"
            fill="none"
            stroke="url(#fde-compass-ring)"
            strokeOpacity="0.55"
            strokeWidth="1.2"
            strokeDasharray="1.5 6.5"
            strokeLinecap="round"
          />
        </motion.g>

        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={animate ? { rotate: [-8, 8] } : { rotate: 0 }}
          transition={
            animate
              ? {
                  duration: 6.5,
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatType: "mirror",
                }
              : { duration: 0 }
          }
        >
          <path d="M48 17 L53 48 L48 44 L43 48 Z" fill="url(#fde-compass-needle)" />
          <path
            d="M48 79 L43 48 L48 52 L53 48 Z"
            fill="#818cf8"
            fillOpacity="0.38"
          />
          <circle cx="48" cy="48" r="2.6" fill="#e0f2fe" />
        </motion.g>
      </svg>
    </div>
  );
}
