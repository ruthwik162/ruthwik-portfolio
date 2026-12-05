"use client";

import Image from "next/image";
import { useRef } from "react";
import { PRIME, SplitText, glideTo, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { CURRENTLY, HOME } from "@/lib/me";
import { onIntro } from "@/lib/signals";
import { display, hook, label } from "@/lib/type";

/*
 * The opening, after the catalogue hero reference: one figure on a flat studio grey, the name set large in
 * bold across his lower third with a small superscript at its corner, two centred lines and one underlined
 * link. The name and its lines are drawn in difference blend, so they read dark on the grey and light where
 * they cross the jacket.
 *
 * Around the figure, the founder drawer's small type, but never mirrored: each line sits at its own height,
 * left and right, so the eye zig-zags down the screen. Two of them are callouts, a hairline running from the
 * words toward the figure, like notes on a spec drawing.
 *
 * Arriving: the figure is uncovered from the floor up while it settles from a little larger; the letters of
 * the name rise out of their masks from the middle outwards; then the small lines arrive and the callouts
 * draw, their end dots landing last. While here: the figure, the name and the small type drift at three
 * depths with the pointer, and the letters nearest the pointer stretch up a touch. Leaving: the letters
 * spread apart from the middle, the figure sinks back, and the small type lifts away line by line.
 */

const NAME = "Nagaruthwik";
const INDEX = ["Interfaces", "Motion", "WebGL", "Full stack"];

export default function Head() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;
      const still = prefersReducedMotion();
      const figure = el.querySelector<HTMLElement>("[data-figure]")!;
      const sink = el.querySelector<HTMLElement>("[data-sink]")!;
      const title = el.querySelector<HTMLElement>("[data-title]")!;
      const nameBlock = el.querySelector<HTMLElement>("[data-name]")!;
      const side = el.querySelector<HTMLElement>("[data-side]")!;
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-head-item]"));
      const lines = el.querySelectorAll<HTMLElement>("[data-callout]");
      const dots = el.querySelectorAll<HTMLElement>("[data-callout-dot]");
      const split = SplitText.create(title, { type: "chars", mask: "chars" });
      const chars = split.chars as HTMLElement[];
      // each letter's mask: the arrival rises the letter inside it, but the stretch and the spread move the
      // mask itself, so neither is ever clipped by it
      const masks = split.masks as HTMLElement[];
      gsap.set(masks, { transformOrigin: "50% 100%" });

      if (!still) {
        gsap.set(chars, { yPercent: 110 });
        gsap.set(figure, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.06, transformOrigin: "50% 100%" });
        gsap.set(lines, { scaleX: 0 });
        gsap.set(dots, { scale: 0 });
      }

      let ready = false;
      const off = onIntro(
        contextSafe(() => {
          gsap.set([title, figure], { autoAlpha: 1 });
          if (still) {
            gsap.set(items, { autoAlpha: 1 });
            return;
          }
          gsap
            .timeline({ onComplete: () => void (ready = true) })
            .to(figure, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: PRIME }, 0)
            .to(figure, { scale: 1, duration: 2.2, ease: PRIME }, 0)
            .to(chars, { yPercent: 0, duration: 1.2, stagger: { each: 0.04, from: "center" }, ease: PRIME }, 0.3)
            .fromTo(items, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.05, ease: PRIME }, 0.7)
            .to(lines, { scaleX: 1, duration: 1.1, stagger: 0.15, ease: PRIME }, 1.1)
            .to(dots, { scale: 1, duration: 0.5, stagger: 0.15, ease: "back.out(3)" }, 1.9);
        }) as () => void,
      );
      if (still) return off;

      // here: three depths with the pointer, and the letters nearest it stretch up a touch
      const fx = gsap.quickTo(figure, "x", { duration: 1.4, ease: "power3.out" });
      const nx = gsap.quickTo(nameBlock, "x", { duration: 1.4, ease: "power3.out" });
      const sx = gsap.quickTo(side, "x", { duration: 1.6, ease: "power3.out" });
      const sy = gsap.quickTo(side, "y", { duration: 1.6, ease: "power3.out" });
      const stretch = masks.map((m) => gsap.quickTo(m, "scaleY", { duration: 0.6, ease: "power3.out" }));
      const onMove = (e: PointerEvent) => {
        const nxv = (e.clientX / window.innerWidth) * 2 - 1;
        const nyv = (e.clientY / window.innerHeight) * 2 - 1;
        fx(nxv * 14);
        nx(nxv * -8);
        sx(nxv * -5);
        sy(nyv * -4);
        if (!ready || window.scrollY > window.innerHeight * 0.3) return;
        masks.forEach((m, i) => {
          const r = m.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          stretch[i](1 + 0.1 * Math.exp(-(d * d) / (2 * 120 * 120)));
        });
      };
      const onLeave = () => stretch.forEach((s) => s(1));
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);

      // leaving: the letters spread from the middle, the figure sinks back, the small type lifts away
      const mid = (masks.length - 1) / 2;
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
        .to(masks, { xPercent: (i: number) => (i - mid) * 18, ease: "none" }, 0)
        .to(nameBlock, { yPercent: -40, ease: "none" }, 0)
        // the figure's wrapper sinks, so the scroll never fights the figure's own arrival
        .to(sink, { yPercent: 8, scale: 0.97, ease: "none" }, 0)
        // the lines lift on y alone and fade as one: their own opacity belongs to the arrival
        .to(side.children, { y: -50, ease: "none", stagger: 0.03 }, 0)
        .to(side, { opacity: 0, ease: "none", duration: 0.6 }, 0);

      return () => {
        off();
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root },
  );

  const item = "absolute";
  const dot = "absolute -top-[3px] h-[7px] w-[7px] rounded-full border border-ink bg-paper";
  return (
    <section ref={root} id="top" className="relative h-svh min-h-[640px] overflow-hidden bg-paper text-ink">
      {/* the figure, standing on the bottom edge (the wrapper takes the scroll, the figure its arrival) */}
      <div data-sink className="absolute bottom-0 left-1/2 w-[min(78vw,calc(76svh*1599/2145))] -translate-x-1/2 origin-bottom md:w-[min(62vw,calc(76svh*1599/2145))]">
        <div data-figure data-intro className="will-change-transform">
          <Image
            src="/images/hero-figure-4k.webp"
            quality={90}
            alt="Nagaruthwik in a dark blazer and sunglasses, in black and white"
            width={1599}
            height={2145}
            priority
            sizes="(min-width: 768px) 40vw, 78vw"
            className="h-auto w-full select-none"
            draggable={false}
          />
        </div>
      </div>

      {/* ---- the small type around him, each line at its own height ---- */}
      <div data-side className="pointer-events-none absolute inset-x-[var(--gutter)] bottom-0 top-[var(--nav-h)]">
        {/* top left: what this is */}
        <p data-head-item data-intro className={`${hook} ${item} left-0 top-[6%] flex items-center gap-1.5`}>
          <span className="border border-ink px-1.5 py-[2px] leading-none">Creative developer</span>
          <span>· One Prime Studio</span>
        </p>

        {/* top right: what I'm on */}
        <p data-head-item data-intro className={`${label} ${item} right-0 top-[6%] hidden max-w-[34ch] items-start gap-2 text-right md:flex`}>
          <span aria-hidden className="live-dot mt-[5px] h-[6px] w-[6px] shrink-0 rounded-full bg-signal" />
          <span>
            <span className="text-stone">Currently </span>
            {CURRENTLY}
          </span>
        </p>

        {/* left, high: a callout toward his head */}
        <div data-head-item data-intro className={`${item} left-0 top-[34%] hidden w-[calc(50%-4.5vw)] items-center gap-3 md:flex`}>
          <p className={`${hook} max-w-[22ch] shrink-0`}>Draws the interface, then builds it, front to back.</p>
          <span data-callout aria-hidden className="relative h-px flex-1 origin-left bg-ink/40">
            <span data-callout-dot className={`${dot} -right-[3px]`} />
          </span>
        </div>

        {/* right, a little higher: where */}
        <div data-head-item data-intro className={`${item} right-0 top-[24%] hidden text-right md:block`}>
          <p className={hook}>Hyderabad, India</p>
          <p className={hook}>Working worldwide</p>
          <p className={`${label} mt-1.5 text-stone`}>{HOME.coords}</p>
        </div>

        {/* right, middle: a callout toward his hand, and a small index */}
        <div data-head-item data-intro className={`${item} right-0 top-[47%] hidden w-[calc(50%-min(9vw,120px))] items-start gap-3 md:flex`}>
          <span data-callout aria-hidden className="relative mt-[7px] h-px flex-1 origin-right bg-ink/40">
            <span data-callout-dot className={`${dot} -left-[3px]`} />
          </span>
          <ol className="pointer-events-auto shrink-0">
            <li className={`${label} mb-1.5 text-stone`}>Index</li>
            {INDEX.map((w, i) => (
              <li key={w} className={`${hook} group flex gap-3`}>
                <span className="w-4 text-stone transition-colors duration-500 group-hover:text-signal">0{i + 1}</span>
                <span className="transition-transform duration-500 ease-prime group-hover:translate-x-1">{w}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* left, lower: the drawer's closing line */}
        <p data-head-item data-intro className={`${hook} ${item} left-0 top-[52%] hidden max-w-[20ch] gap-2 md:flex`}>
          <span aria-hidden>✦</span>
          <span>Same hands. Both halves.</span>
        </p>

        {/* phones: one line under the top one */}
        <p data-head-item data-intro className={`${hook} ${item} left-0 top-[14%] max-w-[24ch] md:hidden`}>
          Draws the interface, then builds it, front to back.
        </p>
      </div>

      {/* the name and its lines, in difference blend over the figure */}
      <div
        data-name
        className="pointer-events-none absolute inset-x-0 bottom-[15svh] px-[var(--gutter)] text-center text-white mix-blend-difference md:bottom-[16svh]"
      >
        <div className="relative inline-block">
          <h1 data-title data-intro className={display}>
            {NAME}
          </h1>
          <span
            data-head-item
            data-intro
            className="absolute -right-1 top-[0.2em] translate-x-full text-[10px] font-medium leading-none tracking-[-0.01em] md:text-[12px]"
          >
            Est. 2024
          </span>
        </div>
        <p data-head-item data-intro className="mx-auto mt-5 max-w-[46ch] text-[12px] leading-[1.35] tracking-[-0.01em] md:mt-6 md:text-[13px]">
          Designer by eye, engineer by habit.
          <br />
          I design interfaces and write the code for them, so what you approve is what ships.
        </p>
        <a
          data-head-item
          data-intro
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            const target = document.getElementById("work");
            if (target) glideTo(target);
          }}
          className="pointer-events-auto mt-6 inline-block text-[12px] tracking-[-0.01em] underline decoration-1 underline-offset-[3px] transition-[text-underline-offset] duration-500 ease-prime hover:underline-offset-[6px] md:mt-7 md:text-[13px]"
        >
          View the work
        </a>
      </div>

      {/* the bottom corners */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-[var(--gutter)] text-white mix-blend-difference">
        <p data-head-item data-intro className={`${label} flex items-center gap-2`}>
          Opening shot · Roll <span aria-hidden className="blink">↓</span>
        </p>
        <p data-head-item data-intro className={`${label} text-right`}>
          Reel 01 · 2026
        </p>
      </div>
    </section>
  );
}
