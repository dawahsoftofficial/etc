"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";

const HOLD_MS = 2500;

/**
 * A scroll box that creeps down by itself, waits at the bottom, then starts again from the top.
 * It stops while the pointer is over it, while something inside has keyboard focus, while its tab is hidden,
 * and for visitors who prefer reduced motion. The pause button keeps it stopped (WCAG 2.2.2).
 */
export function AutoScroll({ className = "", label, speed = 22, children }: { className?: string; label: string; speed?: number; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const stopped = useRef(false);
  const [paused, setPaused] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    stopped.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => setOverflows(el.scrollHeight - el.clientHeight > 4);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();

    let raf = 0;
    let last = 0;
    let pos = el.scrollTop;
    let holdUntil = performance.now() + HOLD_MS;
    let atBottom = false;

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(t - last, 100) : 0;
      last = t;
      const max = el.scrollHeight - el.clientHeight;
      // hidden tab panels have no offsetParent
      if (stopped.current || hovered.current || focused.current || reduce.matches || el.offsetParent === null || max <= 4) {
        pos = el.scrollTop;
        return;
      }
      if (t < holdUntil) return;
      if (atBottom) {
        atBottom = false;
        pos = 0;
        el.scrollTop = 0;
        holdUntil = t + HOLD_MS;
        return;
      }
      // pick up from wherever the visitor left it
      if (Math.abs(el.scrollTop - pos) > 2) pos = el.scrollTop;
      pos = Math.min(max, pos + (speed * dt) / 1000);
      el.scrollTop = pos;
      if (pos >= max - 1) {
        atBottom = true;
        holdUntil = t + HOLD_MS;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [speed]);

  return (
    <div className="relative">
      <div
        ref={box}
        className={className}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
        onFocus={() => (focused.current = true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focused.current = false;
        }}
      >
        {children}
      </div>
      {overflows && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? `Resume scrolling ${label}` : `Pause scrolling ${label}`}
          title={paused ? "Resume scrolling" : "Pause scrolling"}
          className="absolute right-4 top-3 z-10 grid size-8 place-items-center rounded-full bg-white/95 text-green-800 shadow-sm ring-1 ring-line transition-colors hover:bg-mint-50 motion-reduce:hidden"
        >
          <Icon name={paused ? "play" : "pause"} className="size-4" />
        </button>
      )}
    </div>
  );
}
