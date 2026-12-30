"use client";

import { useId, useState } from "react";
import { ChevronDown, FileText, Send, Zap } from "lucide-react";

import { ResumeTrigger } from "@/components/features/resume/ResumeTrigger";
import { liveNavigation } from "@/data/navigation";
import { cn } from "@/lib/utils";

import { navMenuIconMap } from "./nav-menu-icons";

type MobileMenuProps = {
  id: string;
  onNavigate: () => void;
};

/**
 * Mobile disclosure panel from reference.html lines 446-467.
 * Only live (available) navigation targets are rendered so there are no dead
 * anchors while later phases are pending. The Interactive Labs item expands
 * an inline tappable submenu with the same destinations as the desktop
 * dropdown.
 */
export function MobileMenu({ id, onNavigate }: MobileMenuProps) {
  const [labsOpen, setLabsOpen] = useState(false);
  const labsPanelId = useId();

  return (
    <div
      id={id}
      className="max-h-[calc(100vh-5rem)] overflow-y-auto border-b border-gray-800 bg-[#070a14]/95 backdrop-blur-2xl xl:hidden"
    >
      <div className="space-y-1.5 px-4 pt-2 pb-6 text-sm">
        {liveNavigation.map((item) => {
          if (item.items) {
            return (
              <div
                key={item.href}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02]"
              >
                <button
                  type="button"
                  aria-expanded={labsOpen}
                  aria-controls={labsPanelId}
                  onClick={() => setLabsOpen((previous) => !previous)}
                  className={cn(
                    "mobile-link flex w-full items-center justify-between rounded-lg px-4 py-2.5 text-left transition-colors",
                    item.emphasis
                      ? "text-emerald-400 hover:bg-emerald-500/10"
                      : "text-gray-300 hover:bg-white/5",
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <Zap
                      className="size-3.5 text-cyan-300"
                      aria-hidden="true"
                    />
                    {item.label}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 transition-transform duration-200 motion-reduce:transition-none",
                      labsOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {labsOpen ? (
                  <div
                    id={labsPanelId}
                    className="space-y-1 border-t border-white/[0.06] px-2 py-2"
                  >
                    {item.items.map((child) => {
                      const ChildIcon = navMenuIconMap[child.icon];
                      return (
                        <a
                          key={child.href}
                          href={child.href}
                          onClick={onNavigate}
                          className="group flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.05]"
                        >
                          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-indigo-400/20 bg-indigo-500/10 text-indigo-300 group-hover:text-cyan-200">
                            <ChildIcon
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-semibold text-gray-100">
                              {child.label}
                            </span>
                            <span className="mt-0.5 block text-[11px] leading-snug text-gray-400">
                              {child.description}
                            </span>
                          </span>
                        </a>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          }

          return (
            <a
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "mobile-link block rounded-lg px-4 py-2.5 transition-colors",
                item.emphasis
                  ? "text-emerald-400 hover:bg-emerald-500/10"
                  : "text-gray-300 hover:bg-white/5",
              )}
            >
              {item.label}
            </a>
          );
        })}
        <div className="grid grid-cols-2 gap-2 pt-3">
          <ResumeTrigger className="glass-card rounded-xl py-3 text-center text-xs font-semibold text-gray-200">
            <FileText
              className="mr-1 inline size-3 text-indigo-400"
              aria-hidden="true"
            />
            Preview Resume
          </ResumeTrigger>
          <a
            href="#contact"
            onClick={onNavigate}
            className="gradient-btn block rounded-xl py-3 text-center text-xs font-semibold text-white"
          >
            Let&apos;s Connect{" "}
            <Send className="ml-1 inline size-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
