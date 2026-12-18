"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function ProjectCarousel({
  children,
  count,
}: {
  children: ReactNode;
  count: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const destination = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const row = track.current;
    if (!row) return;
    function sync() {
      if (!row) return;
      const max = row.scrollWidth - row.clientWidth;
      // Scroll offsets can be fractional while layout widths are rounded.
      const left = row.scrollLeft;
      const target = destination.current;
      if (target !== null) {
        const slide = row.children[target];
        if (
          slide instanceof HTMLElement &&
          Math.abs(left - slide.offsetLeft) > 1
        )
          return;
        destination.current = null;
      }
      setProgress(left <= 1 ? 0 : max - left <= 1 ? 1 : left / max);
    }
    function reset() {
      destination.current = null;
      sync();
    }
    const observer = new ResizeObserver(reset);
    observer.observe(row);
    row.addEventListener("scroll", sync);
    for (const event of ["wheel", "pointerdown", "keydown"])
      row.addEventListener(event, reset);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", sync);
      for (const event of ["wheel", "pointerdown", "keydown"])
        row.removeEventListener(event, reset);
    };
  }, []);

  function move(direction: number, keyboard: boolean) {
    const row = track.current;
    if (!row) return;
    // Advance from the requested slide even while a previous smooth scroll is running.
    const current = destination.current ?? Math.round(progress * (count - 1));
    const next = Math.max(0, Math.min(count - 1, current + direction));
    const slide = row.children[next];
    if (!(slide instanceof HTMLElement)) return;
    // Move focus before disabling the boundary button. Tab then enters the case study.
    if (keyboard && (next === 0 || next === count - 1)) {
      const title = slide.querySelector<HTMLElement>(".project-title");
      if (title) {
        title.focus({ preventScroll: true });
        const bounds = title.getBoundingClientRect();
        const top =
          (document.querySelector("header")?.getBoundingClientRect().bottom ??
            0) + 12;
        if (bounds.top < top || bounds.bottom > innerHeight) {
          window.scrollBy({ top: bounds.top - top, behavior: "instant" });
        }
      }
    }
    destination.current = next;
    setProgress(next / (count - 1));
    row.scrollTo({ left: slide.offsetLeft });
  }

  return (
    <div className="mt-5">
      <div
        ref={track}
        role="region"
        aria-label="Featured projects"
        tabIndex={0}
        className="relative flex gap-5 overflow-x-auto snap-x snap-mandatory motion-safe:scroll-smooth rounded-3xl [scrollbar-width:none] focus-visible:outline-indigo-400 [&>article]:min-w-0 [&>article]:flex-none [&>article]:w-full [&>article]:snap-start"
      >
        {children}
      </div>
      {count > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <div
            className="mr-3 h-0.5 flex-1 rounded-full bg-[var(--line)]"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{
                width: `${100 / count}%`,
                transform: `translateX(${progress * (count - 1) * 100}%)`,
              }}
            />
          </div>
          {[-1, 1].map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction < 0 ? "Previous project" : "Next project"}
              disabled={direction < 0 ? progress <= 0.001 : progress >= 0.999}
              onClick={(event) => move(direction, event.detail === 0)}
              className="grid size-11 place-items-center rounded-full border border-[var(--line)] bg-[var(--panel)] enabled:hover:border-[var(--accent)] enabled:hover:text-[var(--accent)] disabled:cursor-default disabled:opacity-40"
            >
              {direction < 0 ? (
                <ArrowLeft size={20} />
              ) : (
                <ArrowRight size={20} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
