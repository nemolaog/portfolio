"use client";
import Link from "next/link";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { nav } from "@/data/site";
export function Header() {
  const { resolvedTheme, setTheme } = useTheme();
  const [active, setActive] = useState("Home"),
    [open, toggle] = useState(false);
  useEffect(() => {
    function update() {
      const current = nav
        .filter(
          (n) =>
            (document.getElementById(n.toLowerCase())?.getBoundingClientRect()
              .top ?? Infinity) < 160,
        )
        .pop();
      setActive(
        window.innerHeight + scrollY >= document.body.scrollHeight - 3
          ? "Contact"
          : current || location.pathname.split("/")[1] || "Home",
      );
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="wrap flex items-center justify-between h-19">
        <Link
          href="/#home"
          aria-label="MN. Mohan Ni home"
          className="logo"
          onClick={() => toggle(false)}
        >
          MN<span>.</span>
        </Link>
        <nav className={open ? "open" : ""}>
          {nav.map((n) => (
            <Link
              key={n}
              aria-current={
                active.toLowerCase() === n.toLowerCase()
                  ? "location"
                  : undefined
              }
              href={"/#" + n.toLowerCase()}
              onClick={() => toggle(false)}
            >
              {n}
            </Link>
          ))}
        </nav>
        <div className="flex gap-3">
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
            aria-expanded={open}
            aria-label="Navigation menu"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
