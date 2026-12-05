"use client";

import Image from "next/image";
import { useRef } from "react";
import { GridLines } from "@/components/bits";
import { glideTo, gsap, MENU_OPEN, prefersReducedMotion, PRIME, SplitText, useGSAP } from "@/lib/gsap";
import { CURRENTLY, HOME } from "@/lib/me";
import { onIntro } from "@/lib/signals";
import { label } from "@/lib/type";

/*
 * A test of the About grid's idea on the opening: the five drawn columns, and the information stepping
 * down them. (The catalogue hero is kept as it was in Head.tsx; Portfolio picks which one opens the page.)
 *
 *        1                 2              3                 4                5
 *   the slate                         who this is                          where, when
 *                                                                          currently
 *                                     the figure, standing
 *   Nagaruthwik (40px)                on the bottom edge   the index rows
 *   a serif line, 12px intro, the way in
 *
 * Arriving: the lines draw down, the figure is uncovered from the floor up, the name rises letter by
 * letter, the small type follows and the index rows draw their hairlines. All on the navbar's curve.
 */

const H40 = "text-[clamp(1.75rem,2.78vw,2.5rem)] font-medium leading-[1.02] tracking-[-0.045em]";
const CELL = "pr-[var(--col-pad)]";
const INDEX = [
  { name: "Interfaces", note: "Web · Product" },
  { name: "Motion", note: "GSAP" },
  { name: "WebGL", note: "three.js" },
  { name: "Full stack", note: "CRMs · Stores" },
];

export default function HeroGrid() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;
      const still = prefersReducedMotion();
      const grid = el.querySelectorAll<HTMLElement>("[data-grid-line]");
      const figure = el.querySelector<HTMLElement>("[data-figure]")!;
      const name = el.querySelector<HTMLElement>("[data-name]")!;
      const items = el.querySelectorAll<HTMLElement>("[data-item]");
      const rowLines = el.querySelectorAll<HTMLElement>("[data-line]");
      const rowWords = el.querySelectorAll<HTMLElement>("[data-words]");
      const chars = SplitText.create(name, { type: "chars", mask: "chars" }).chars;

      if (!still) {
        gsap.set(grid, { scaleY: 0 });
        gsap.set(figure, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.06, transformOrigin: "50% 100%" });
        gsap.set(chars, { yPercent: 110 });
        gsap.set(rowLines, { scaleX: 0, transformOrigin: "0% 50%" });
        gsap.set(rowWords, { yPercent: 110 });
      }
      const off = onIntro(
        contextSafe(() => {
          gsap.set([figure, name, ...items], { autoAlpha: 1 });
          if (still) return;
          gsap
            .timeline({ defaults: { ease: PRIME } })
            .to(grid, { scaleY: 1, duration: MENU_OPEN * 1.6, stagger: 0.08 }, 0)
            .to(figure, { clipPath: "inset(0% 0% 0% 0%)", duration: MENU_OPEN * 1.6 }, 0.2)
            .to(figure, { scale: 1, duration: MENU_OPEN * 2.2 }, 0.2)
            .to(chars, { yPercent: 0, duration: MENU_OPEN, stagger: 0.03 }, 0.6)
            .fromTo(items, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: MENU_OPEN, stagger: 0.05 }, 0.8)
            .to(rowLines, { scaleX: 1, duration: MENU_OPEN, stagger: 0.07 }, 1)
            .to(rowWords, { yPercent: 0, duration: MENU_OPEN, stagger: 0.07 }, 1.2);
        }) as () => void,
      );
      if (still) return off;

      // the figure drifts toward the pointer; leaving, it sinks a little
      const fx = gsap.quickTo(figure, "x", { duration: 1.4, ease: "power3.out" });
      const onMove = (e: PointerEvent) => fx(((e.clientX / window.innerWidth) * 2 - 1) * 12);
      window.addEventListener("pointermove", onMove, { passive: true });
      gsap.to(el.querySelector("[data-sink]"), {
        yPercent: 8,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
      return () => {
        off();
        window.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="relative h-svh min-h-[680px] overflow-hidden bg-paper px-[var(--m)] text-ink">
      <GridLines />

      {/* ---- the figure, standing on the bottom edge across the middle ---- */}
      <div data-sink className="absolute bottom-0 left-1/2 w-[min(84vw,calc(78svh*1599/2145))] -translate-x-1/2 md:w-[min(44vw,calc(78svh*1599/2145))]">
        <div data-figure data-intro className="will-change-transform">
          <Image
            src="/images/hero-figure-4k.webp"
            quality={90}
            alt="Nagaruthwik in a dark blazer and sunglasses, in black and white"
            width={1599}
            height={2145}
            priority
            sizes="(min-width: 768px) 44vw, 84vw"
            className="h-auto w-full select-none"
            draggable={false}
          />
        </div>
      </div>

      {/* ---- the slate row, under the nav ---- */}
      <div className={`${label} relative grid grid-cols-2 pt-[calc(var(--nav-h)+16px)] text-stone md:grid-cols-5`}>
        <p data-item data-intro className={CELL}>
          Opening shot · Scene 01
        </p>
        <p data-item data-intro className={`${CELL} hidden md:col-start-3 md:block`}>
          Creative developer · One Prime Studio
        </p>
        <p data-item data-intro className="justify-self-end text-right md:col-start-5 md:justify-self-start md:text-left">
          {HOME.city} · {HOME.coords}
        </p>
      </div>

      {/* ---- column 5, high: what I'm on ---- */}
      <div data-item data-intro className={`${CELL} absolute right-[var(--m)] top-[26%] hidden w-[calc((100%-2*var(--m))/5)] md:block`}>
        <p className={`${label} flex items-center gap-2 text-stone`}>
          <span aria-hidden className="live-dot h-[6px] w-[6px] rounded-full bg-signal" />
          Currently
        </p>
        <p className="mt-3 font-serif text-[clamp(1.25rem,1.67vw,1.5rem)] leading-[1.15] tracking-[-0.015em]">{CURRENTLY}</p>
      </div>

      {/* ---- the foot: the name and its lines in 1 and 2, the index in 4 ---- */}
      <div className="absolute inset-x-[var(--m)] bottom-[calc(var(--gutter)+8px)] grid items-end gap-y-10 md:grid-cols-5">
        <div className={`${CELL} md:col-span-2`}>
          <h1 data-name data-intro className={H40}>
            Nagaruthwik
          </h1>
          <p data-item data-intro className="mt-4 max-w-[26ch] font-serif text-[clamp(1.25rem,1.67vw,1.5rem)] leading-[1.15] tracking-[-0.015em] text-stone">
            Designer by eye, engineer by habit.
          </p>
          <p data-item data-intro className="mt-5 max-w-[36ch] text-[12px] leading-[1.6] tracking-[-0.01em] text-graphite">
            I design interfaces and write the code for them, so what you approve is what ships.
          </p>
          <a
            data-item
            data-intro
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              const t = document.getElementById("work");
              if (t) glideTo(t);
            }}
            className="mt-6 inline-block text-[12px] tracking-[-0.01em] underline decoration-1 underline-offset-[3px] transition-[text-underline-offset] duration-500 ease-prime hover:underline-offset-[6px]"
          >
            View the work
          </a>
        </div>

        <ul className={`${CELL} hidden md:col-start-4 md:block`}>
          {INDEX.map((r, i) => (
            <li key={r.name} className="relative overflow-hidden">
              <span data-line aria-hidden className="absolute inset-x-0 top-0 h-px bg-ink/15" />
              <div data-words className="group flex items-baseline justify-between gap-3 py-2">
                <span className="flex items-baseline gap-3 text-[14px] tracking-[-0.02em] transition-transform duration-700 ease-prime group-hover:translate-x-1">
                  <span className={`${label} text-stone`}>0{i + 1}</span>
                  {r.name}
                </span>
                <span className={`${label} text-stone`}>{r.note}</span>
              </div>
            </li>
          ))}
          <li aria-hidden className="h-px bg-ink/15" />
        </ul>

        <p data-item data-intro className={`${label} hidden text-right text-stone md:col-start-5 md:block`}>
          Reel 01 · 2026 · Roll ↓
        </p>
      </div>
    </section>
  );
}
