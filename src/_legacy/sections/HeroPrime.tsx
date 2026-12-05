"use client";

import { useEffect, useRef, useState } from "react";
import { PillLink } from "@/components/Pill";
import PrimeCloud, { FIGURE } from "@/components/PrimeCloud";
import Text from "@/components/Text";
import { gooIn } from "@/lib/goo";
import { ensureSmoother, glideTo, gsap, MENU_OPEN, prefersReducedMotion, PRIME, SplitText, useGSAP } from "@/lib/gsap";
import { HOME } from "@/lib/me";
import { onIntro } from "@/lib/signals";

/*
 * The opening, with room to breathe: one object in the middle and very little around it. The section is
 * see-through: the object is the page-wide point cloud (PrimeCloud) held behind it, and only the cloud
 * stays while the hero's type scrolls away like any other section.
 *
 *   top      two quiet pills in the corners under the nav: who at the left (with a ping), Hyderabad's time
 *            ticking at the right
 *   middle   the object in navy points (PrimeCloud: the vase of flowers, or the bloom), to drag, part and
 *            ripple; at its left the tagline, "Created prime.", for the studio; at its right its caption
 *   foot     the description and the two ways in, then the headline across the width in sentence case,
 *            "I design," at the left and "then I build." at the right
 *
 * Arriving (once the preloader is gone): a dust over the screen gathers into the object; then
 * the headline halves firm up out of goo one after the other, and once sharp each letter becomes a window for
 * the hover's reel; the pills open from their middles, the small type rises line by line through Text.
 * Leaving: the type scrolls away and the object stays where it is until About slides over it. All on the
 * navbar's curve.
 */

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";

/** a pill that isn't a control, the height of the nav's */
const pill =
  "inline-flex h-[var(--pill-h)] items-center gap-2 whitespace-nowrap rounded-full bg-paper/80 px-3.5 text-[13px] font-medium leading-none tracking-[-0.01em] text-ink ring-1 ring-inset ring-ink/15 backdrop-blur-sm md:text-[14px]";
/** the shared control pill at the same size */
const big = "h-[var(--pill-h)] px-3.5! py-0! leading-none! md:text-[14px]!";
/** the small type beside the object */
const small = "text-[12px] leading-[1.35] tracking-[-0.01em] md:text-[13px]";

const arrow = (
  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={1.5}>
    <path d="M2.5 9.5l7-7M4 2.5h5.5V8" />
  </svg>
);

/** Hyderabad's time, ticking; a placeholder on the server, so hydration matches */
function HydTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: HOME.zone });
    const tick = () => setTime(fmt.format(new Date()));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  return <span className="tabular-nums">{time ?? "--:--:--"}</span>;
}

/** a glyph of the same case as the letter it passes through */
const randomGlyph = (like: string) => {
  const set = like === like.toUpperCase() ? UPPER : LOWER;
  return set[Math.floor(Math.random() * set.length)];
};

/** fills a letter's box with a reel of glyphs, top to bottom; returns the reel */
function reel(char: HTMLElement, glyphs: string[]) {
  const r = document.createElement("span");
  r.className = "hero-reel";
  for (const g of glyphs) {
    const s = document.createElement("span");
    s.textContent = g;
    r.append(s);
  }
  char.replaceChildren(r);
  return r;
}

export default function HeroPrime() {
  const root = useRef<HTMLElement>(null);
  const cloud = useRef({ intro: 0 });

  useGSAP(
    (_, contextSafe) => {
      const hero = root.current;
      if (!hero || !contextSafe) return;
      ensureSmoother();
      const still = prefersReducedMotion();
      const title = hero.querySelector<HTMLElement>("[data-hero-title]")!;

      // a letter switches when the cursor crosses it, once the intro has landed
      const busy = new WeakSet<Element>();
      let ready = false;
      const onOver = contextSafe((e: PointerEvent) => {
        const char = (e.target as Element | null)?.closest?.<HTMLElement>(".hero-char");
        if (!ready || !char || busy.has(char)) return;
        const own = char.dataset.char ?? "";
        if (!own.trim() || !/[a-z]/i.test(own)) return;
        busy.add(char);
        const r = reel(char, [own, randomGlyph(own), randomGlyph(own), own]);
        gsap.fromTo(
          r,
          { yPercent: 0 },
          {
            yPercent: -75,
            duration: 0.75,
            ease: PRIME,
            onComplete: () => {
              char.textContent = own;
              busy.delete(char);
            },
          },
        );
      }) as (e: PointerEvent) => void;
      title.addEventListener("pointerover", onOver);

      let alive = true;
      const splits: SplitText[] = [];
      const off = onIntro(
        contextSafe(() => {
          gsap.set(hero.querySelectorAll("[data-intro]"), { visibility: "visible" });
          if (still) {
            cloud.current.intro = 1;
            return;
          }

          // the dust gathers into the object; the type follows once it has mostly formed. The clock
          // runs evenly: each point eases on its own flight (in the shader), so the parts arrive in turn; it
          // waits a beat for the preloader's last squares to clear, so the dust is seen before it gathers
          gsap.to(cloud.current, { intro: 1, duration: 3.6, delay: 0.5, ease: "none" });

          // the headline firms up out of goo, half by half; once sharp, each letter gets its box for the reel
          title.querySelectorAll<HTMLElement>("[data-line]").forEach((line, i) => {
            const onSharp = () => {
              if (!alive) return;
              const split = SplitText.create(line, { type: "words, chars", charsClass: "hero-char", aria: "none" });
              splits.push(split);
              const size = parseFloat(getComputedStyle(line).fontSize);
              const chars = split.chars as HTMLElement[];
              const widths = chars.map((c) => c.getBoundingClientRect().width / size);
              chars.forEach((c, k) => {
                c.dataset.char = c.textContent ?? "";
                c.style.width = `${widths[k]}em`;
              });
            };
            gsap.timeline({ onComplete: onSharp }).add(gooIn(line, { delay: 1.9 + i * 0.2, duration: 1.6 }));
          });

          // the pills open from their middles
          gsap.fromTo(
            hero.querySelectorAll("[data-hero-pill]"),
            { clipPath: "inset(0% 50% 0% 50% round 999px)", autoAlpha: 0 },
            { clipPath: "inset(0% 0% 0% 0% round 999px)", autoAlpha: 1, duration: MENU_OPEN, ease: PRIME, stagger: 0.08, delay: 1.7, clearProps: "clipPath" },
          );
          gsap.delayedCall(4.3, () => (ready = true));
        }) as () => void,
      );

      return () => {
        alive = false;
        off();
        title.removeEventListener("pointerover", onOver);
        splits.forEach((s) => s.revert());
      };
    },
    { scope: root },
  );

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const t = document.getElementById(id);
    if (t) glideTo(t);
  };

  return (
    <section ref={root} id="top" data-cloud-drag className="relative z-0 h-[100svh] min-h-[640px] w-full touch-pan-y overflow-hidden text-ink">
      {/* where the object stands: the cloud measures this frame (drag it, come close to part it, click to ripple it) */}
      <div
        data-cloud-frame
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[calc(var(--nav-h)+44px)] h-[40svh] md:top-[calc(var(--nav-h)+24px)] md:h-auto md:bottom-[30svh] lg:bottom-[26svh]"
      />
      <PrimeCloud state={cloud} />

      {/* ---- the corners under the nav: who at the left, the time at the right ---- */}
      <div data-intro className="pointer-events-none invisible absolute inset-x-0 top-[calc(var(--nav-h)+12px)] flex items-start justify-between gap-3 px-[var(--gutter)]">
        <span data-hero-pill className={pill}>
          <span aria-hidden className="relative grid h-2 w-2 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-ink/40 motion-reduce:animate-none" />
            <span className="h-1.5 w-1.5 rounded-full bg-ink" />
          </span>
          Founder, One Prime Studio
        </span>
        <span data-hero-pill className={pill}>
          <span className="hidden text-stone sm:inline">{HOME.city}</span>
          <HydTime />
          <span className="text-stone">IST</span>
        </span>
      </div>

      {/* ---- either side of the object: the tagline at the left, the caption at the right ---- */}
      <div
        data-hero-copy
        className="pointer-events-none absolute inset-x-0 hidden items-start justify-between gap-6 px-[var(--gutter)] md:top-[calc(var(--nav-h)+24px+(100svh-var(--nav-h)-24px-30svh)/2)] md:flex md:-translate-y-1/2 lg:top-[calc(var(--nav-h)+24px+(100svh-var(--nav-h)-24px-26svh)/2)]"
      >
        <Text animateOnScroll={false} delay={2.6} duration={1} stagger={0.08}>
          <div data-copy-wrapper data-intro className={`invisible max-w-[22ch] ${small}`}>
            <p className="font-medium text-ink">Created prime.</p>
            <p className="text-stone">Everything I make leaves One Prime Studio at its best.</p>
          </div>
        </Text>
        <Text animateOnScroll={false} delay={2.75} duration={1} stagger={0.08}>
          <div data-copy-wrapper data-intro className={`invisible max-w-[24ch] text-right ${small}`}>
            <p className="font-medium text-ink">{FIGURE.title}</p>
            <p className="text-stone">{FIGURE.long}</p>
          </div>
        </Text>
      </div>

      {/* ---- the foot: the description and the ways in, then the headline across the width ---- */}
      <div data-hero-copy className="pointer-events-none absolute inset-x-0 bottom-0 px-[var(--gutter)] pb-[max(24px,4.5svh)]">
        {/* phones: the tagline and the caption, in the flow, above the description */}
        <div data-intro className={`invisible mb-6 flex items-start justify-between gap-6 md:hidden ${small}`}>
          <div className="max-w-[20ch]">
            <p className="font-medium text-ink">Created prime.</p>
            <p className="text-stone">Everything I make leaves One Prime Studio at its best.</p>
          </div>
          <div className="max-w-[16ch] text-right">
            <p className="font-medium text-ink">{FIGURE.title}</p>
            <p className="text-stone">{FIGURE.short}</p>
          </div>
        </div>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <Text justify animateOnScroll={false} delay={2.9} duration={1.1} stagger={0.07}>
            <p data-intro className="group invisible max-w-[38ch] text-[12.5px] leading-[1.3] tracking-[-0.01em] text-graphite md:text-[14px]">
              A creative developer built on one belief:{" "}
              <span className="pointer-events-auto bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat text-ink transition-[background-size] duration-700 ease-prime group-hover:bg-[length:100%_1px]">
                what you approve is what ships.
              </span>{" "}
              I take ideas from a rough sketch to a site that feels expensive, and stay until it does.
            </p>
          </Text>

          <div data-intro className="pointer-events-auto invisible flex shrink-0 flex-wrap gap-2">
            <span data-hero-pill>
              <PillLink href="#contact" active icon={arrow} className={big}>
                Start a project
              </PillLink>
            </span>
            <span data-hero-pill onClick={go("work")}>
              <PillLink href="#work" className={`${big} bg-paper/80 backdrop-blur-sm`}>
                See the work
              </PillLink>
            </span>
          </div>
        </div>

        <h1
          data-intro
          data-hero-title
          aria-label="I design, then I build."
          className="pointer-events-auto invisible mt-[5svh] flex flex-col font-sans text-[clamp(3rem,13vw,5rem)] font-medium leading-[0.92] tracking-[-0.055em] md:flex-row md:items-end md:justify-between md:text-[clamp(4rem,7.4vw,8.25rem)]"
        >
          <span data-line aria-hidden className="block">
            I design,
          </span>
          <span data-line aria-hidden className="block self-end">
            then I build.
          </span>
        </h1>
      </div>
    </section>
  );
}
