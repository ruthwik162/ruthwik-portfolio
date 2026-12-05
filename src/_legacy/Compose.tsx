"use client";

import { useRef } from "react";
import { gooIn } from "@/lib/goo";
import { ONCE, PRIME, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/*
 * Poster type, after the editorial references: an italic serif lead-in tucked over heavy grotesk lines,
 * one word knocked out of an ink box, and one line caught in a design tool's selection frame (square
 * handles at the corners, a pointer at the bottom right, a little layer tag on top).
 *
 * As it scrolls in: the lead-in and the heavy lines firm up out of goo; the box sweeps across from the left
 * and its word comes up inside it; then the frame settles round its line, the handles pop on one by one,
 * and the pointer glides in and clicks. Hover the box and it inverts; hover the frame and it is dragged
 * out a few pixels, the way you'd resize a text box.
 */

export type ComposeLine =
  | { kind: "italic"; text: string }
  | { kind: "heavy"; text: string }
  | { kind: "box"; text: string }
  | { kind: "select"; text: string; tag?: string };

const HANDLES = ["-left-[4px] -top-[4px]", "-right-[4px] -top-[4px]", "-bottom-[4px] -left-[4px]", "-bottom-[4px] -right-[4px]"];

/** the pointer at the frame's corner: an arrow in ink with a paper edge */
function Pointer({ edge }: { edge: string }) {
  return (
    <svg data-pointer aria-hidden viewBox="0 0 24 24" className="absolute left-full top-full ml-[1px] mt-[1px] h-[max(0.3em,22px)] w-[max(0.3em,22px)]">
      <path d="M3 2l16.5 9.2-7.3 1.6-3.4 7.2L3 2z" fill="currentColor" stroke={edge} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

// the colours, for paper (ink on paper) or ink (paper on ink) grounds
const TONES = {
  paper: {
    fill: "bg-ink group-hover/box:bg-paper group-hover/box:ring-ink",
    word: "text-paper group-hover/box:text-ink",
    border: "border-ink",
    handle: "border-ink bg-paper",
    tag: "bg-ink text-paper",
    edge: "var(--color-paper)",
  },
  ink: {
    fill: "bg-paper group-hover/box:bg-ink group-hover/box:ring-paper",
    word: "text-ink group-hover/box:text-paper",
    border: "border-paper",
    handle: "border-paper bg-ink",
    tag: "bg-paper text-ink",
    edge: "var(--color-ink)",
  },
};

export default function Compose({
  lines,
  className = "",
  align = "left",
  tone = "paper",
}: {
  lines: ComposeLine[];
  /** the ground it sits on */
  tone?: keyof typeof TONES;
  /** the heavy lines' size, as a text-[…] class; everything else is in em of it */
  className?: string;
  align?: "left" | "center";
}) {
  const root = useRef<HTMLDivElement>(null);
  const c = TONES[tone];

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const goo = Array.from(el.querySelectorAll<HTMLElement>("[data-c-goo]"));
      const boxes = Array.from(el.querySelectorAll<HTMLElement>("[data-c-box]"));
      const frames = Array.from(el.querySelectorAll<HTMLElement>("[data-c-select]"));
      gsap.set(goo, { autoAlpha: 0 });

      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 80%", ...ONCE } });
      const cleanups: (() => void)[] = [];
      goo.forEach((line, i) => tl.add(gooIn(line, { duration: 1.2 }), i * 0.12));

      boxes.forEach((box) => {
        const fill = box.querySelector("[data-fill]");
        const word = box.querySelector("[data-word]");
        gsap.set(fill, { scaleX: 0 });
        gsap.set(word, { yPercent: 110 });
        const at = goo.length * 0.12;
        tl.to(fill, { scaleX: 1, duration: 0.9, ease: PRIME }, at).to(word, { yPercent: 0, duration: 0.8, ease: PRIME }, at + 0.45);
      });

      frames.forEach((frame, k) => {
        const border = frame.querySelector("[data-border]");
        const handles = frame.querySelectorAll("[data-handle]");
        const pointer = frame.querySelector("[data-pointer]");
        const tagEl = frame.querySelector("[data-tag]");
        const text = frame.querySelector("[data-word]");
        gsap.set(text, { autoAlpha: 0 });
        gsap.set(border, { autoAlpha: 0, scale: 1.08 });
        gsap.set(handles, { scale: 0 });
        gsap.set(pointer, { autoAlpha: 0, x: "1.2em", y: "0.8em" });
        gsap.set(tagEl, { autoAlpha: 0, y: 6 });
        const at = goo.length * 0.12 + 0.6 + k * 0.3;
        tl.add(gooIn(text as HTMLElement, { duration: 1.1 }), at)
          .to(border, { autoAlpha: 1, scale: 1, duration: 0.8, ease: PRIME }, at + 0.35)
          .to(handles, { scale: 1, duration: 0.45, stagger: 0.08, ease: "back.out(2.4)" }, at + 0.7)
          .to(tagEl, { autoAlpha: 1, y: 0, duration: 0.5, ease: PRIME }, at + 0.9)
          .to(pointer, { autoAlpha: 1, x: 0, y: 0, duration: 0.9, ease: PRIME }, at + 0.8)
          // the click
          .to(pointer, { scale: 0.82, duration: 0.12, ease: "power2.in" }, at + 1.7)
          .to(pointer, { scale: 1, duration: 0.35, ease: "back.out(3)" }, at + 1.82);

        // hover: the frame is dragged out a little, like resizing a text box
        const grow = (on: boolean) =>
          gsap.to(border, { scale: on ? 1.035 : 1, duration: 0.6, ease: PRIME, overwrite: "auto" });
        const enter = () => grow(true);
        const leave = () => grow(false);
        frame.addEventListener("pointerenter", enter);
        frame.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          frame.removeEventListener("pointerenter", enter);
          frame.removeEventListener("pointerleave", leave);
        });
      });
      return () => cleanups.forEach((fn) => fn());
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className={`font-medium leading-[0.88] tracking-[-0.055em] ${align === "center" ? "text-center" : ""} ${className}`}
    >
      {lines.map((line, i) => {
        if (line.kind === "italic")
          return (
            <p
              key={i}
              data-c-goo
              className="relative z-10 mb-[0.04em] font-serif text-[0.56em] font-normal italic leading-[1] tracking-[-0.02em]"
            >
              {line.text}
            </p>
          );
        if (line.kind === "heavy")
          return (
            <p key={i} data-c-goo className="block">
              {line.text}
            </p>
          );
        if (line.kind === "box")
          return (
            <p key={i} className="my-[0.06em]">
              <span
                data-c-box
                data-cursor="Invert"
                className="group/box relative inline-block overflow-hidden px-[0.1em] pb-[0.04em] pt-[0.06em]"
              >
                <span
                  data-fill
                  aria-hidden
                  className={`absolute inset-0 origin-left transition-colors duration-700 ease-prime group-hover/box:ring-[0.04em] group-hover/box:ring-inset ${c.fill}`}
                />
                <span data-word className={`relative block transition-colors duration-700 ease-prime ${c.word}`}>
                  {line.text}
                </span>
              </span>
            </p>
          );
        return (
          // with a layer tag over it, the line keeps the tag's height clear of the line above
          <p key={i} className={line.tag ? "mt-[max(0.14em,28px)]" : "mt-[0.14em]"}>
            <span data-c-select data-cursor="Resize" className="relative inline-block px-[0.1em] pb-[0.08em]">
              <span data-border aria-hidden className={`absolute inset-0 border ${c.border}`}>
                {HANDLES.map((h) => (
                  <span key={h} data-handle className={`absolute h-[7px] w-[7px] border ${c.handle} ${h}`} />
                ))}
                {line.tag && (
                  <span
                    data-tag
                    className={`absolute -top-[20px] left-[-1px] whitespace-nowrap px-1.5 py-[3px] text-[10px] font-normal uppercase leading-none tracking-[-0.005em] ${c.tag}`}
                  >
                    {line.tag}
                  </span>
                )}
                <Pointer edge={c.edge} />
              </span>
              <span data-word className="relative block">
                {line.text}
              </span>
            </span>
          </p>
        );
      })}
    </div>
  );
}
