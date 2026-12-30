import type { AutomationTone } from "@/types/automation";

export type ToneClasses = {
  /** Accent text that keeps AA contrast on dark panels. */
  text: string;
  /** Soft tinted border for active cards. */
  border: string;
  /** Soft tinted surface. */
  surface: string;
  /** Compact label/chip classes. */
  chip: string;
  /** Gradient used for the progress bar and primary accents. */
  gradient: string;
  /** Gradient for the processing orb. */
  orb: string;
  /** Ambient glow behind the orb. */
  glow: string;
  /** Radial background tint for the core stage. */
  stageTint: string;
  /** Hex stroke/fill for the decorative SVG connections. */
  hex: string;
  /** Active ring used on timeline/input panels. */
  ring: string;
  /** Icon tile classes. */
  iconTile: string;
};

/**
 * Restrained accent map spanning the portfolio's indigo / cyan / emerald /
 * amber / violet palette. All strings are static so Tailwind emits them.
 */
export const toneClasses: Record<AutomationTone, ToneClasses> = {
  indigo: {
    text: "text-indigo-300",
    border: "border-indigo-400/60",
    surface: "bg-indigo-500/10",
    chip: "border-indigo-400/35 bg-indigo-500/10 text-indigo-200",
    gradient: "from-indigo-500 via-violet-500 to-indigo-400",
    orb: "from-indigo-500 via-violet-500 to-indigo-700",
    glow: "bg-indigo-500/30",
    stageTint: "from-indigo-500/10",
    hex: "#818cf8",
    ring: "ring-indigo-400/30",
    iconTile: "bg-indigo-500/15 text-indigo-300",
  },
  cyan: {
    text: "text-cyan-300",
    border: "border-cyan-400/60",
    surface: "bg-cyan-500/10",
    chip: "border-cyan-400/35 bg-cyan-500/10 text-cyan-200",
    gradient: "from-cyan-500 via-sky-500 to-indigo-400",
    orb: "from-cyan-500 via-sky-500 to-indigo-600",
    glow: "bg-cyan-500/30",
    stageTint: "from-cyan-500/10",
    hex: "#67e8f9",
    ring: "ring-cyan-400/30",
    iconTile: "bg-cyan-500/15 text-cyan-300",
  },
  emerald: {
    text: "text-emerald-300",
    border: "border-emerald-400/60",
    surface: "bg-emerald-500/10",
    chip: "border-emerald-400/35 bg-emerald-500/10 text-emerald-200",
    gradient: "from-emerald-500 via-teal-500 to-cyan-400",
    orb: "from-emerald-500 via-teal-500 to-cyan-600",
    glow: "bg-emerald-500/30",
    stageTint: "from-emerald-500/10",
    hex: "#6ee7b7",
    ring: "ring-emerald-400/30",
    iconTile: "bg-emerald-500/15 text-emerald-300",
  },
  amber: {
    text: "text-amber-300",
    border: "border-amber-400/60",
    surface: "bg-amber-500/10",
    chip: "border-amber-400/35 bg-amber-500/10 text-amber-200",
    gradient: "from-amber-500 via-orange-500 to-amber-400",
    orb: "from-amber-500 via-orange-500 to-amber-700",
    glow: "bg-amber-500/30",
    stageTint: "from-amber-500/10",
    hex: "#fcd34d",
    ring: "ring-amber-400/30",
    iconTile: "bg-amber-500/15 text-amber-300",
  },
  violet: {
    text: "text-violet-300",
    border: "border-violet-400/60",
    surface: "bg-violet-500/10",
    chip: "border-violet-400/35 bg-violet-500/10 text-violet-200",
    gradient: "from-violet-500 via-fuchsia-500 to-indigo-400",
    orb: "from-violet-500 via-fuchsia-500 to-indigo-700",
    glow: "bg-violet-500/30",
    stageTint: "from-violet-500/10",
    hex: "#c4b5fd",
    ring: "ring-violet-400/30",
    iconTile: "bg-violet-500/15 text-violet-300",
  },
  red: {
    text: "text-red-300",
    border: "border-red-400/60",
    surface: "bg-red-500/10",
    chip: "border-red-400/35 bg-red-500/10 text-red-200",
    gradient: "from-red-500 via-rose-500 to-orange-400",
    orb: "from-red-500 via-rose-500 to-red-800",
    glow: "bg-red-500/30",
    stageTint: "from-red-500/10",
    hex: "#fca5a5",
    ring: "ring-red-400/30",
    iconTile: "bg-red-500/15 text-red-300",
  },
};

export const statusToneClasses = {
  idle: "border-slate-600/60 bg-slate-500/10 text-slate-300",
  running: "border-indigo-400/50 bg-indigo-500/15 text-indigo-200",
  complete: "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
} as const;

export const panelBaseClasses =
  "relative flex h-full min-w-0 flex-col rounded-2xl border border-white/[0.07] bg-[#070b16]/85 p-4 transition-colors duration-300";

export const primaryButtonClasses =
  "gradient-btn inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-55";

export const secondaryButtonClasses =
  "glass-card inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-gray-200 hover:text-white disabled:cursor-not-allowed disabled:opacity-45";

export const compactButtonClasses =
  "inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-gray-200 transition-colors hover:border-indigo-400/50 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400";
