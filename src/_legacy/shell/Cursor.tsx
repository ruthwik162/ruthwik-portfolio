"use client";

import { useEffect, useRef } from "react";
import { PRIME, gsap, prefersReducedMotion } from "@/lib/gsap";

/*
 * A small dot in difference blend (navy on white, white on navy, inverted over a photograph) that follows
 * the pointer on springs. Over anything marked data-cursor="Label" it grows into a pill carrying that word:
 * View, Drag, Open, Copy.
 *
 * The blend lives on the dot's fixed layer itself. A blended dot inside a fixed parent with a z-index only
 * blends with that parent's empty box (the parent is its own stacking context), so a white dot on a white
 * page stayed white; that is why the cursor was hard to see. The pill has a layer of its own, not blended,
 * so its colours stay true. Touch screens and reduced motion keep the native cursor.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dot.current;
    const t = tag.current;
    if (!d || !t) return;
    if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;
    document.documentElement.classList.add("has-cursor");
    const text = t.querySelector("span")!;
    gsap.set(t, { scale: 0.4 });

    const dx = gsap.quickTo(d, "x", { duration: 0.18, ease: "power3.out" });
    const dy = gsap.quickTo(d, "y", { duration: 0.18, ease: "power3.out" });
    const tx = gsap.quickTo(t, "x", { duration: 0.42, ease: "power3.out" });
    const ty = gsap.quickTo(t, "y", { duration: 0.42, ease: "power3.out" });
    let label = "";
    let shown = false;
    const at = { x: -1, y: -1 };

    // the label is whatever data-cursor the pointer is over; read again on scroll, since the page can
    // move under a still pointer
    const relabel = (target: Element | null) => {
      const hit = target?.closest?.<HTMLElement>("[data-cursor]");
      const next = hit?.dataset.cursor ?? "";
      if (next === label) return;
      label = next;
      if (next) {
        text.textContent = next;
        gsap.to(t, { scale: 1, autoAlpha: 1, duration: 0.45, ease: PRIME, overwrite: true });
        gsap.to(d, { scale: 0, duration: 0.3, ease: PRIME, overwrite: "auto" });
      } else {
        gsap.to(t, { scale: 0.4, autoAlpha: 0, duration: 0.35, ease: PRIME, overwrite: true });
        gsap.to(d, { scale: 1, duration: 0.35, ease: PRIME, overwrite: "auto" });
      }
    };
    const underPointer = () => (shown ? document.elementFromPoint(at.x, at.y) : null);

    const onMove = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        gsap.set([d, t], { x: e.clientX, y: e.clientY });
        gsap.to(d, { autoAlpha: 1, duration: 0.3 });
      }
      at.x = e.clientX;
      at.y = e.clientY;
      dx(e.clientX);
      dy(e.clientY);
      tx(e.clientX);
      ty(e.clientY);
      relabel(e.target as Element | null);
    };
    const onScroll = () => relabel(underPointer());
    const onDown = () => gsap.to(d, { scale: 0.6, duration: 0.2, ease: PRIME });
    const onUp = () => {
      gsap.to(d, { scale: label ? 0 : 1, duration: 0.3, ease: PRIME });
      // a click can change the label (a switch); read it again once React has re-rendered
      requestAnimationFrame(() => {
        label = "";
        relabel(underPointer());
      });
    };
    const onLeave = () => {
      shown = false;
      gsap.to([d, t], { autoAlpha: 0, duration: 0.2 });
      label = "";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      {/* the dot: its own fixed layer, blended with the page as a whole */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] mix-blend-difference">
        <div
          ref={dot}
          className="invisible absolute left-0 top-0 -ml-[5px] -mt-[5px] h-[10px] w-[10px] rounded-full bg-white opacity-0"
        />
      </div>
      {/* the label pill: true colours */}
      <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[91]">
        <div
          ref={tag}
          className="invisible absolute -translate-x-1/2 -translate-y-1/2 bg-ink px-2.5 py-[6px] text-[10px] uppercase leading-none tracking-[-0.005em] text-paper opacity-0"
        >
          <span />
        </div>
      </div>
    </>
  );
}
