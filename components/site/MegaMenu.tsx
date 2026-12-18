"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { activeSection, HEADER_NAV, type NavLink } from "@/lib/nav";

// Short delays so a pointer passing over the bar doesn't flash panels, and crossing the gap into a panel doesn't close it.
const OPEN_DELAY = 80;
// While a panel is open, passing over a neighbouring item on the way down into the panel mustn't swap it.
const SWITCH_DELAY = 150;
const CLOSE_DELAY = 200;

/**
 * Desktop navigation: opens on mouse hover (and by click, Enter or Space), one panel at a time. Leaving the menu,
 * Escape, outside clicks and panel links close it. Touch taps fall back to click.
 */
export function MegaMenu() {
  const pathname = usePathname();
  const active = activeSection(pathname);
  const [open, setOpen] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openedByHover = useRef(false);

  const schedule = (next: string | null, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      openedByHover.current = next !== null;
      setOpen(next);
    }, delay);
  };
  const hoverOpen = (e: React.PointerEvent, id: string) => {
    if (e.pointerType === "mouse") schedule(id, open === id ? 0 : open ? SWITCH_DELAY : OPEN_DELAY);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") schedule(null, CLOSE_DELAY);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      const inPanel = target.closest("[data-mega-panel]");
      if (!inPanel || target.closest("[data-mega-panel] a")) {
        if (!target.closest("[data-mega]")) setOpen(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      buttons.current[open]?.focus();
      setOpen(null);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <nav ref={navRef} aria-label="Main" className="hidden border-t border-line lg:block">
      <ul className="mx-auto flex max-w-site items-stretch gap-9 px-8">
        {HEADER_NAV.map((item) => {
          const cur = item.id === active;
          if (item.links.length === 0) {
            return (
              <li key={item.id} className="flex">
                <Link
                  href={item.href}
                  onPointerEnter={hoverClose}
                  onFocus={() => setOpen(null)}
                  aria-current={cur ? "page" : undefined}
                  className={`relative flex items-center py-3.5 text-[13.5px] font-medium ${cur ? "text-green-700" : "text-ink/80 hover:text-green-700"}`}
                >
                  {item.label}
                  {cur && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-[3px] rounded-t bg-gold-500" />}
                </Link>
              </li>
            );
          }
          const isOpen = open === item.id;
          const panelId = `mega-${item.id}`;
          return (
            <li key={item.id} className="static" onPointerEnter={(e) => hoverOpen(e, item.id)} onPointerLeave={hoverClose}>
              <button
                ref={(el) => {
                  buttons.current[item.id] = el;
                }}
                type="button"
                data-mega
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-current={cur ? "page" : undefined}
                onClick={() => {
                  clearTimeout(timer.current);
                  // A click on a panel the pointer has just opened keeps it open instead of toggling it shut.
                  const keep = isOpen && openedByHover.current;
                  openedByHover.current = false;
                  setOpen(isOpen && !keep ? null : item.id);
                }}
                className={`relative flex items-center gap-1 py-3.5 text-[13.5px] font-medium ${
                  cur ? "text-green-700" : "text-ink/80 hover:text-green-700"
                }`}
              >
                {item.label}
                <Icon name="chevron" className={`h-3.5 w-3.5 opacity-60 transition ${isOpen ? "rotate-180" : ""}`} />
                {cur && <span className="absolute inset-x-0 -bottom-px h-[3px] rounded-t bg-gold-500" />}
              </button>
              <div
                data-mega-panel
                id={panelId}
                hidden={!isOpen}
                className="absolute left-0 right-0 top-full z-40 border-t-2 border-gold-500 bg-white shadow-lift"
              >
                <div className="mx-auto grid max-w-site grid-cols-12 gap-8 px-8 py-8">
                  <div className="col-span-4 border-r border-line pr-8">
                    <p className="eyebrow">{item.label}</p>
                    <p className="mt-3 font-serif text-2xl leading-snug text-green-700">{item.blurb}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-2 rounded-md bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-card hover:bg-green-800"
                      >
                        Go to {item.label}
                        <Icon name="arrow" className="h-4 w-4" />
                      </Link>
                      {item.button && (
                        <Link
                          href={item.button[1]}
                          className="inline-flex items-center gap-2 rounded-md border border-green-700/30 bg-white px-4 py-2.5 text-sm font-semibold text-green-800 hover:border-green-700 hover:bg-mint-50"
                        >
                          <Icon name="results" className="h-4 w-4" />
                          {item.button[0]}
                        </Link>
                      )}
                    </div>
                  </div>
                  {item.groups ? (
                    <div className="col-span-8 grid grid-cols-2 gap-x-6">
                      {item.groups.map((g, i) => (
                        <div key={g.label}>
                          <p id={`${panelId}-group-${i}`} className="px-3 text-xs font-semibold uppercase tracking-eyebrow text-gold-600">
                            {g.label}
                          </p>
                          <ul aria-labelledby={`${panelId}-group-${i}`} className="mt-2 grid gap-y-1">
                            {g.links.map(([label, href, children]) => (
                              <PanelLink key={label} label={label} href={href} links={children} />
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="col-span-8 grid grid-cols-2 content-start gap-x-6 gap-y-1">
                      {item.links.map(([label, href]) => (
                        <PanelLink key={label} label={label} href={href} />
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function PanelLink({ label, href, links }: { label: string; href: string; links?: NavLink[] }) {
  return (
    <li>
      <Link href={href} className="group flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm text-ink hover:bg-mint-50 hover:text-green-700">
        {label}
        <Icon name="arrow" className="h-4 w-4 -translate-x-1 text-gold-500 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
      </Link>
      {links && (
        <ul aria-label={label} className="mb-1 ml-3 grid gap-y-0.5 border-l border-line pl-2">
          {links.map(([childLabel, childHref]) => (
            <li key={childLabel}>
              <Link href={childHref} className="block rounded-md px-3 py-1.5 text-sm text-muted hover:bg-mint-50 hover:text-green-700">
                {childLabel}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
