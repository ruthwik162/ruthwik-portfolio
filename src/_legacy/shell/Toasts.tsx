"use client";

import { useEffect, useRef } from "react";
import { PRIME, gsap } from "@/lib/gsap";
import { onToast } from "@/lib/signals";

/** One small ink pill at the bottom of the screen, for whatever the page wants to say in passing. */
export default function Toasts() {
  const pill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = pill.current;
    if (!el) return;
    const text = el.querySelector("span")!;
    let hide: gsap.core.Tween | null = null;
    return onToast((msg) => {
      hide?.kill();
      text.textContent = msg;
      gsap.fromTo(el, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: PRIME, overwrite: true });
      hide = gsap.to(el, { y: 16, autoAlpha: 0, duration: 0.6, ease: PRIME, delay: 3.6 });
    });
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[95] flex justify-center px-[var(--gutter)]">
      <div
        ref={pill}
        role="status"
        aria-live="polite"
        className="invisible flex items-center gap-2 bg-ink px-4 py-2 text-[12px] tracking-[-0.01em] text-paper opacity-0 ring-1 ring-paper/15 shadow-[0_8px_30px_rgb(0_0_0/0.18)] md:text-[13px]"
      >
        <span aria-hidden className="text-signal">✦</span>
        <span />
      </div>
    </div>
  );
}
