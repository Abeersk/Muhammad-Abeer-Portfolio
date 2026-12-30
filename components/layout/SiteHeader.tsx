"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, FileText, Menu, X } from "lucide-react";

import { ResumeTrigger } from "@/components/features/resume/ResumeTrigger";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { BrandIcon } from "@/components/shared/BrandIcon";
import { BrandMark } from "@/components/shared/BrandMark";
import { getNavigationHrefs, liveNavigation } from "@/data/navigation";
import { profile } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";
import { getPublicSocialLinks } from "@/lib/social-links";
import { cn } from "@/lib/utils";

import { InteractiveLabsMenu } from "./InteractiveLabsMenu";
import { MobileMenu } from "./MobileMenu";

const navHrefs = getNavigationHrefs();
const MOBILE_MENU_ID = "mobile-menu";

/**
 * Fixed glass header from reference.html lines 391-468.
 * Scroll-spy adds `aria-current="location"` and the reference active style.
 * The mobile disclosure closes on link click, Escape, and outside click, and
 * restores focus to its trigger when dismissed with Escape.
 */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const activeHref = useActiveSection(navHrefs);

  useEffect(() => {
    let frame: number | null = null;

    function update() {
      frame = null;
      setScrolled(window.scrollY > 12);
    }

    function schedule() {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  const githubLink = useMemo(
    () =>
      getPublicSocialLinks(profile.socials).find(
        (social) => social.icon === "github",
      ) ?? null,
    [],
  );

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      // Let an open modal/dialog (e.g. the résumé preview) own Escape first;
      // otherwise closing it would also dismiss and unmount this menu.
      if (event.defaultPrevented) return;
      if (
        event.target instanceof Element &&
        event.target.closest('[role="dialog"]')
      ) {
        return;
      }
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (headerRef.current?.contains(target)) return;
      setMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      id="navbar"
      data-scrolled={scrolled ? "true" : "false"}
      className={cn(
        "glass-nav fixed top-0 left-0 z-50 w-full",
        scrolled
          ? "glass-nav-scrolled backdrop-blur-[22px] backdrop-saturate-[1.4]"
          : "backdrop-blur-[16px]",
      )}
    >
      <ScrollProgress />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <a
            href="#hero"
            className="group flex items-center gap-3"
          >
            <BrandMark
              size="md"
              className="transition-transform group-hover:scale-105"
            />
            <div>
              <div className="text-lg font-bold tracking-tight text-white transition-colors group-hover:text-indigo-400">
                {profile.name}
              </div>
              <div className="flex items-center gap-1 font-mono text-[10px] text-indigo-400">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                Full-Stack Agentic AI Engineer
              </div>
            </div>
            <span className="sr-only"> Home</span>
          </a>

          <nav
            className="hidden items-center space-x-1 xl:flex"
            aria-label="Primary Navigation"
          >
            {liveNavigation.map((item) => {
              if (item.items) {
                return (
                  <InteractiveLabsMenu
                    key={item.href}
                    label={item.label}
                    items={item.items}
                    activeHref={activeHref}
                  />
                );
              }

              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "rounded-lg px-2.5 py-2 text-xs font-medium transition-all",
                    isActive
                      ? "bg-[rgba(139,92,246,0.18)] text-white shadow-[inset_0_-2px_0_#8b5cf6]"
                      : item.emphasis
                        ? "text-emerald-400 hover:bg-emerald-500/10"
                        : "text-gray-300 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            {githubLink ? (
              <a
                href={githubLink.href}
                target={githubLink.target}
                rel={githubLink.rel}
                className="glass-card rounded-xl p-2.5 text-sm text-gray-300 transition-all hover:text-white"
                aria-label="Open GitHub Profile"
              >
                <BrandIcon name="github" className="size-4" />
              </a>
            ) : null}
            <ResumeTrigger className="glass-card flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-gray-200 transition-all hover:text-white">
              <FileText className="size-3 text-indigo-400" aria-hidden="true" />
              <span>Resume</span>
            </ResumeTrigger>
            <a
              href="#contact"
              className="gradient-btn flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-all hover:opacity-95"
            >
              <span>Connect</span>
              <ArrowRight className="size-3" aria-hidden="true" />
            </a>
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <button
              ref={menuButtonRef}
              id="mobile-menu-btn"
              type="button"
              className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-gray-300 hover:text-white"
              aria-label="Toggle Navigation Menu"
              aria-expanded={menuOpen}
              aria-controls={MOBILE_MENU_ID}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <X className="size-[18px]" aria-hidden="true" />
              ) : (
                <Menu className="size-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {menuOpen ? (
        <MobileMenu id={MOBILE_MENU_ID} onNavigate={() => setMenuOpen(false)} />
      ) : null}
    </header>
  );
}
