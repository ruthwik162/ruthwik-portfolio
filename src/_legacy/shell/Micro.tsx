"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { EMAIL } from "@/lib/me";
import { onIntro, toast } from "@/lib/signals";

const IDLE_MS = 20_000;

/*
 * The small things that make it feel looked after: the tab's title when you leave, a nudge if you go
 * quiet, a note for whoever opens the console, and a word for reduced-motion and phone visitors. Each
 * says its piece once.
 */
export default function Micro() {
  useEffect(() => {
    const title = document.title;
    const onVisible = () => {
      document.title = document.hidden ? "Come back, the animation paused." : title;
    };
    document.addEventListener("visibilitychange", onVisible);

    console.log(
      `%cYou opened the console. Respect.%c\nEverything here was tuned by hand. Ask me how: ${EMAIL}`,
      "font: 500 14px sans-serif; padding: 4px 0;",
      "font: 12px monospace; color: #66657d;",
    );

    // a nudge after a long quiet spell, once per visit
    let idle = 0;
    let nudged = false;
    const arm = () => {
      window.clearTimeout(idle);
      if (nudged) return;
      idle = window.setTimeout(() => {
        nudged = true;
        toast("Still there? Try the quarter-speed switch further down.");
      }, IDLE_MS);
    };
    const events = ["pointermove", "keydown", "scroll", "touchstart"] as const;
    const offIntro = onIntro(() => {
      arm();
      events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
      window.setTimeout(() => {
        if (prefersReducedMotion()) toast("Motion is off for you. Everything still works, it just sits still.");
        else if (window.innerWidth < 768) toast("Best on a big screen. Still good on this one.");
      }, 1800);
    });

    return () => {
      offIntro();
      window.clearTimeout(idle);
      document.removeEventListener("visibilitychange", onVisible);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, []);

  return null;
}
