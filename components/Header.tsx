"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useEffect, useRef } from "react";
import { nav } from "@/data/site";
export function Header() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [active, setActive] = useState("home");
  const [open, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = menu.current?.closest("header");
    if (!open || !header) return;
    menu.current?.querySelector("a")?.focus({ preventScroll: true });
    function dismissOutside(event: Event) {
      if (event.target instanceof Node && !header?.contains(event.target)) {
        toggle(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      toggle(false);
      trigger.current?.focus({ preventScroll: true });
    }
    function leaveHeader(event: FocusEvent) {
      if (
        !(event.relatedTarget instanceof Node) ||
        !header?.contains(event.relatedTarget)
      ) {
        toggle(false);
      }
    }
    header.addEventListener("focusout", leaveHeader);
    document.addEventListener("pointerdown", dismissOutside, true);
    document.addEventListener("keydown", escape);
    return () => {
      header.removeEventListener("focusout", leaveHeader);
      document.removeEventListener("pointerdown", dismissOutside, true);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const pending = useRef("");
  function selectSection(name: string) {
    pending.current = name.toLowerCase();
    setActive(pending.current);
    if (open) trigger.current?.focus({ preventScroll: true });
    toggle(false);
  }
  useEffect(() => {
    let timer: number;
    let frame: number;
    function readPosition() {
      if (pathname !== "/") {
        setActive(pathname.split("/")[1]);
        return;
      }
      const sections = nav
        .map((name) => document.getElementById(name.toLowerCase()))
        .filter((el) => el !== null);
      const bottom =
        innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
      const target = document.getElementById(location.hash.slice(1));
      if (bottom) {
        setActive(
          target && target.getBoundingClientRect().top >= 72
            ? target.id
            : "contact",
        );
      } else {
        setActive(
          sections.filter((el) => el.getBoundingClientRect().top < 160).pop()
            ?.id ?? "home",
        );
      }
    }
    function settle() {
      pending.current = "";
      readPosition();
    }
    function scroll() {
      if (!pending.current) return readPosition();
      clearTimeout(timer);
      timer = window.setTimeout(settle, 180);
    }
    function historyChange() {
      const hash = location.hash.slice(1);
      pending.current =
        pathname === "/" && document.getElementById(hash) ? hash : "";
      if (pending.current) setActive(pending.current);
      scroll();
    }
    function interrupt(event: Event) {
      if (
        event instanceof KeyboardEvent &&
        ![
          "PageDown",
          "PageUp",
          "Home",
          "End",
          "ArrowDown",
          "ArrowUp",
          " ",
        ].includes(event.key)
      )
        return;
      if (
        event.type === "pointerdown" &&
        event.target instanceof Element &&
        event.target.closest("header")
      )
        return;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      settle();
    }
    function restoreHistory() {
      historyChange();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // WebKit may restore an intermediate scroll offset after popstate.
        if (pending.current)
          document
            .getElementById(pending.current)
            ?.scrollIntoView({ behavior: "instant" });
      });
    }
    const events: Record<string, EventListener> = {
      scroll,
      resize: settle,
      popstate: restoreHistory,
      hashchange: historyChange,
      pageshow: historyChange,
      wheel: interrupt,
      pointerdown: interrupt,
      keydown: interrupt,
    };
    historyChange();
    for (const [key, fn] of Object.entries(events))
      window.addEventListener(key, fn);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      for (const [key, fn] of Object.entries(events))
        window.removeEventListener(key, fn);
    };
  }, [pathname]);
  return (
    <header>
      <div className="wrap flex items-center justify-between h-19">
        <Link
          href="/#home"
          aria-label="MN. Mohan Ni home"
          className="logo"
          onClick={(e) =>
            !e.ctrlKey && !e.metaKey && !e.shiftKey && selectSection("Home")
          }
        >
          MN<span>.</span>
        </Link>
        <div className="flex gap-3 md:order-last">
          <button
            className="switch"
            aria-label="Toggle color theme"
            onClick={() =>
              setTheme(resolvedTheme === "light" ? "dark" : "light")
            }
          >
            <Sun size={19} />
            <Moon size={19} />
          </button>
          <button
            className="md:hidden"
            ref={trigger}
            aria-controls="primary-navigation"
            aria-expanded={open}
            aria-label="Navigation menu"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="primary-navigation" ref={menu} className={open ? "open" : ""}>
          {nav.map((n) => (
            <a
              key={n}
              tabIndex={0}
              aria-current={
                active.toLowerCase() === n.toLowerCase()
                  ? "location"
                  : undefined
              }
              href={"/#" + n.toLowerCase()}
              onClick={(e) =>
                !e.ctrlKey && !e.metaKey && !e.shiftKey && selectSection(n)
              }
            >
              {n}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
