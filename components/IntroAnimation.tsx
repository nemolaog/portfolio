"use client";
import { useLayoutEffect, useRef } from "react";
import { motion } from "motion/react";
export function IntroAnimation() {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (
      !el ||
      location.hash ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    try {
      if (sessionStorage.getItem("intro")) return;
    } catch {}
    el.showModal();
    const timer = setTimeout(() => el.close(), 2500);
    return () => {
      clearTimeout(timer);
      el.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="intro"
      aria-label="Welcome"
      onClose={() => {
        try {
          sessionStorage.setItem("intro", "1");
        } catch {}
      }}
    >
      <motion.div
        className="splash"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          Welcome to<strong>Mohan&apos;s Portfolio</strong>
        </div>
        <button onClick={() => ref.current?.close()}>Skip intro →</button>
      </motion.div>
    </dialog>
  );
}
