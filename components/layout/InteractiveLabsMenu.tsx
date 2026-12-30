"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChevronDown, Zap } from "lucide-react";

import { cn } from "@/lib/utils";
import type { NavMenuItem } from "@/types/portfolio";

import { navMenuIconMap } from "./nav-menu-icons";

type InteractiveLabsMenuProps = {
  label: string;
  items: readonly NavMenuItem[];
  /** Currently active section href from the scroll-spy. */
  activeHref: `#${string}`;
};

/**
 * Header dropdown that groups the three interactive lab destinations under a
 * single nav item. Supports desktop hover + click, keyboard navigation
 * (Arrow keys, Home/End, Escape, Tab out), mobile pointer taps, and outside
 * click dismissal without crowding the header.
 */
export function InteractiveLabsMenu({
  label,
  items,
  activeHref,
}: InteractiveLabsMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const pendingFocusRef = useRef<number | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverOpenedRef = useRef(false);

  const isActive = items.some((child) => child.href === activeHref);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  // Move focus into the menu when it was opened from the keyboard.
  useEffect(() => {
    if (!open) return;
    const pending = pendingFocusRef.current;
    if (pending === null) return;
    pendingFocusRef.current = null;
    itemRefs.current[pending]?.focus();
  }, [open]);

  // Dismiss when clicking/tapping outside the dropdown.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (rootRef.current?.contains(target)) return;
      hoverOpenedRef.current = false;
      setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [open]);

  function handleTriggerClick() {
    clearCloseTimer();
    pendingFocusRef.current = null;

    // When hover already opened the menu, the first click pins it open
    // instead of immediately toggling it closed.
    if (open && hoverOpenedRef.current) {
      hoverOpenedRef.current = false;
      return;
    }

    hoverOpenedRef.current = false;
    setOpen(!open);
  }

  function handlePointerEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    clearCloseTimer();
    if (!open) hoverOpenedRef.current = true;
    setOpen(true);
  }

  function handlePointerLeave(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      hoverOpenedRef.current = false;
      setOpen(false);
    }, 160);
  }

  function handleBlur(event: ReactFocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && rootRef.current?.contains(next)) return;
    hoverOpenedRef.current = false;
    setOpen(false);
  }

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      pendingFocusRef.current =
        event.key === "ArrowDown" ? 0 : items.length - 1;
      clearCloseTimer();
      setOpen(true);
    }
  }

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!open) return;

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      clearCloseTimer();
      hoverOpenedRef.current = false;
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (items.length === 0) return;

    const currentIndex = itemRefs.current.findIndex(
      (item) => item === document.activeElement,
    );

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
      itemRefs.current[next]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next =
        currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
      itemRefs.current[next]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      itemRefs.current[items.length - 1]?.focus();
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
      onKeyDown={handleMenuKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all",
          isActive
            ? "bg-[rgba(139,92,246,0.18)] text-white shadow-[inset_0_-2px_0_#8b5cf6]"
            : open
              ? "bg-emerald-500/10 text-emerald-300"
              : "text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300",
        )}
      >
        <Zap
          className="size-3 shrink-0 text-cyan-300"
          aria-hidden="true"
        />
        <span>{label}</span>
        <ChevronDown
          className={cn(
            "size-3 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={menuId}
          className="absolute top-full left-1/2 z-50 w-80 max-w-[calc(100vw-2rem)] -translate-x-1/2 pt-3"
        >
          <div className="glass-card origin-top animate-in rounded-2xl border border-white/10 bg-[#0b1020]/95 p-2 shadow-[0_28px_80px_-28px_rgba(2,6,23,0.95)] backdrop-blur-xl duration-150 fade-in-0 zoom-in-95 motion-reduce:animate-none">
            <p className="flex items-center justify-between px-2.5 pt-1 pb-2 font-mono text-[9px] tracking-[0.16em] text-gray-400 uppercase">
              <span>Explore interactive labs</span>
              <Zap className="size-2.5 text-cyan-300" aria-hidden="true" />
            </p>
            <ul className="space-y-0.5">
              {items.map((child, index) => {
                const ChildIcon = navMenuIconMap[child.icon];
                const childActive = activeHref === child.href;
                return (
                  <li key={child.href}>
                    <a
                      ref={(element) => {
                        itemRefs.current[index] = element;
                      }}
                      href={child.href}
                      onClick={() => {
                        hoverOpenedRef.current = false;
                        setOpen(false);
                      }}
                      aria-current={childActive ? "location" : undefined}
                      className={cn(
                        "group flex items-start gap-3 rounded-xl border px-2.5 py-2.5 transition-colors duration-200 focus-visible:border-white/15 focus-visible:bg-white/[0.06]",
                        childActive
                          ? "border-indigo-400/25 bg-indigo-500/[0.12]"
                          : "border-transparent hover:border-white/10 hover:bg-white/[0.05]",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                          childActive
                            ? "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
                            : "border-indigo-400/20 bg-indigo-500/10 text-indigo-300 group-hover:text-cyan-200",
                        )}
                      >
                        <ChildIcon
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block text-xs font-semibold transition-colors",
                            childActive
                              ? "text-white"
                              : "text-gray-100 group-hover:text-white",
                          )}
                        >
                          {child.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-gray-400 group-hover:text-gray-300">
                          {child.description}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
