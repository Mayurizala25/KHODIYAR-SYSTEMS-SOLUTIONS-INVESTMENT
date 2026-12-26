"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const TRIGGER_THRESHOLD = 72;
const MAX_PULL_DISTANCE = 108;

export function PullToRefresh() {
  const router = useRouter();
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const startYRef = useRef<number | null>(null);
  const pullingRef = useRef(false);
  const pullDistanceRef = useRef(0);
  const refreshingRef = useRef(false);

  const handleRefresh = useCallback(() => {
    refreshingRef.current = true;
    setRefreshing(true);
    setPullDistance(56);
    router.refresh();
    window.setTimeout(() => {
      refreshingRef.current = false;
      pullDistanceRef.current = 0;
      setRefreshing(false);
      setPullDistance(0);
    }, 700);
  }, [router]);

  useEffect(() => {
    const isMobileTouch =
      window.matchMedia("(max-width: 1023px)").matches &&
      (window.matchMedia("(pointer: coarse)").matches ||
        navigator.maxTouchPoints > 0);
    if (!isMobileTouch) return;

    const isScrollableAncestor = (target: EventTarget | null) => {
      let node = target instanceof HTMLElement ? target : null;
      while (node && node !== document.body) {
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        if (
          (overflowY === "auto" || overflowY === "scroll") &&
          node.scrollHeight > node.clientHeight &&
          node.scrollTop > 0
        ) {
          return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const isInteractiveOrFormTarget = (target: EventTarget | null) => {
      if (target instanceof HTMLElement) {
        if (target.closest("form, input, textarea, select, [contenteditable='true'], [role='dialog']")) {
          return true;
        }
      }
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.tagName === "SELECT" ||
          active.isContentEditable)
      ) {
        return true;
      }
      return false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (refreshingRef.current || e.touches.length !== 1) return;
      if (
        window.scrollY > 2 ||
        isScrollableAncestor(e.target) ||
        isInteractiveOrFormTarget(e.target)
      ) {
        return;
      }
      startYRef.current = e.touches[0].clientY;
      pullingRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startYRef.current === null || refreshingRef.current) return;
      if (window.scrollY > 2) {
        startYRef.current = null;
        if (pullingRef.current) {
          pullingRef.current = false;
          pullDistanceRef.current = 0;
          setPullDistance(0);
        }
        return;
      }

      const delta = e.touches[0].clientY - startYRef.current;
      if (delta > 8) {
        pullingRef.current = true;
        const damped = Math.min(MAX_PULL_DISTANCE, (delta - 8) * 0.48);
        pullDistanceRef.current = damped;
        setPullDistance(damped);
      } else if (pullingRef.current) {
        pullDistanceRef.current = 0;
        setPullDistance(0);
      }
    };

    const onTouchEnd = () => {
      if (startYRef.current === null) return;
      const dist = pullDistanceRef.current;
      startYRef.current = null;
      pullingRef.current = false;

      if (dist >= TRIGGER_THRESHOLD && !refreshingRef.current) {
        handleRefresh();
      } else {
        pullDistanceRef.current = 0;
        setPullDistance(0);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [handleRefresh]);

  if (pullDistance <= 0 && !refreshing) return null;

  const ready = pullDistance >= TRIGGER_THRESHOLD;
  const progress = Math.min(1, pullDistance / TRIGGER_THRESHOLD);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center lg:hidden print:hidden"
      style={{
        transform: `translateY(${Math.max(8, pullDistance - 18)}px)`,
        opacity: refreshing ? 1 : Math.min(1, progress * 1.15),
        transition:
          pullDistance === 0 || refreshing
            ? "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease"
            : "none",
      }}
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-brand-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-brand-charcoal shadow-md backdrop-blur">
        {refreshing ? (
          <>
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-brand-red" />
            <span>Refreshing...</span>
          </>
        ) : (
          <>
            <ArrowDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-150",
                ready ? "rotate-180 text-brand-red" : "text-brand-charcoal/65"
              )}
            />
            <span>{ready ? "Release to refresh" : "Pull to refresh"}</span>
          </>
        )}
      </div>
    </div>
  );
}
