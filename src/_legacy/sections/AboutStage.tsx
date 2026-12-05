"use client";

import Image from "next/image";
import { useRef } from "react";
import Text from "@/components/Text";
import { ensureSmoother, gsap, MENU_OPEN, ONCE, prefersReducedMotion, PRIME, SplitText, useGSAP } from "@/lib/gsap";
import { HOME, SHORT } from "@/lib/me";
import { label } from "@/lib/type";

/*
 * Act I, the introduction, as a stage on its own photograph. The whole section is the portrait, blurred,
 * dimmed, tinted into the navy and grained (the blur is baked into a small copy of the picture, so nothing is blurred while it scrolls; the grain is
 * a still SVG tile); the same portrait, sharp, stands in the middle. Two lines of type cross it while the
 * section is held: the top one from the left, behind the picture; the bottom one from the right, in front
 * of it, in difference blend.
 *
 * Little else: a heading and a short paragraph at either side, far apart, and four quiet corner labels.
 * The headings rise letter by letter out of their masks as they come into view; the paragraphs rise line
 * by line through Text, the studio's own reveal. Everything moves on the One Prime navbar's curve.
 */

/** the lines' size: 40px at 1440 */
const LINE = "whitespace-nowrap text-[clamp(1.75rem,2.78vw,2.5rem)] font-medium leading-none tracking-[-0.045em]";
const TOP = ["I care about the three hundred milliseconds after you click", "That's where a website feels expensive", "Or like a template"];
const BOTTOM = ["Designer by eye", "Engineer by habit", "Same hands, both halves", "Hyderabad, working anywhere"];
const HEADING = "whitespace-nowrap text-[clamp(1.75rem,2.78vw,2.5rem)] font-medium leading-[1.02] tracking-[-0.045em]";
const BODY = "text-[12px] leading-[1.6] tracking-[-0.01em] text-paper/70";
/** a still grain: fractal noise as an SVG tile */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

function Line({ words }: { words: string[] }) {
  return (
    <>
      {words.map((w) => (
        <span key={w} className="inline-flex items-center">
          {w}
          <span aria-hidden className="mx-[0.6em] text-[0.5em] opacity-50">
            ✦
          </span>
        </span>
      ))}
    </>
  );
}

export default function AboutStage() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ensureSmoother();
      if (prefersReducedMotion()) return;
      const top = el.querySelector<HTMLElement>("[data-line-top]")!;
      const bottom = el.querySelector<HTMLElement>("[data-line-bottom]")!;
      const photo = el.querySelector<HTMLElement>("[data-photo]")!;
      const img = el.querySelector<HTMLElement>("[data-photo-img]")!;
      const bg = el.querySelector<HTMLElement>("[data-bg]")!;
      const vw = () => window.innerWidth;

      // held while the lines cross and the picture opens
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 1.4)}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(top, { x: () => -top.offsetWidth }, { x: () => vw() * 0.2 }, 0)
        .fromTo(bottom, { x: () => vw() }, { x: () => vw() * 0.8 - bottom.offsetWidth }, 0)
        .fromTo(photo, { clipPath: "inset(26% 22% 26% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: PRIME }, 0)
        .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 0.75, ease: "power2.out" }, 0)
        .fromTo(bg, { scale: 1.18 }, { scale: 1.06, duration: 1 }, 0);

      // the headings rise letter by letter out of their masks as they come into view
      el.querySelectorAll<HTMLElement>("[data-rise]").forEach((h) => {
        const split = SplitText.create(h, { type: "words,chars", mask: "chars" });
        gsap.from(split.chars, {
          yPercent: 110,
          duration: MENU_OPEN,
          stagger: 0.02,
          ease: PRIME,
          scrollTrigger: { trigger: h, start: "top 90%", ...ONCE },
        });
      });
      // the small labels fade up
      el.querySelectorAll<HTMLElement>("[data-fade]").forEach((n) =>
        gsap.from(n, { y: 10, autoAlpha: 0, duration: MENU_OPEN, ease: PRIME, scrollTrigger: { trigger: n, start: "top 95%", ...ONCE } }),
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about"
      // the picture's height, shared by the picture and the band the lines run in
      style={{ ["--ph" as string]: "min(58svh, 96vw, 600px)" }}
      className="relative h-svh min-h-[680px] overflow-hidden bg-ink text-paper"
    >
      {/* ---- the ground: the portrait, blurred and dimmed, with a still grain over it ---- */}
      <div data-bg aria-hidden className="absolute inset-0 opacity-55 mix-blend-luminosity will-change-transform">
        <Image src="/images/about-ground.webp" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 opacity-[0.3] mix-blend-soft-light" style={{ backgroundImage: GRAIN }} />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(0_0_0/0.45)_100%)]" />

      {/* ---- the corners ---- */}
      <div className={`${label} absolute inset-x-[var(--gutter)] top-[calc(var(--nav-h)+10px)] flex justify-between text-paper/60`}>
        <p data-fade>Act I · Scene 02</p>
        <p data-fade>The introduction · Int. {HOME.city}</p>
      </div>
      <div className={`${label} absolute inset-x-[var(--gutter)] bottom-[calc(var(--gutter)+4px)] flex justify-between text-paper/60`}>
        <p data-fade>Close-up · The hero, probably thinking about easing</p>
        <p data-fade>Continue ↓</p>
      </div>

      {/* ---- the top line, behind the picture ---- */}
      <div className="absolute inset-x-0 top-1/2 h-[var(--ph)] -translate-y-1/2">
        <p data-line-top aria-hidden className={`${LINE} absolute left-0 top-[12%] text-paper will-change-transform`}>
          <Line words={TOP} />
        </p>
      </div>

      {/* ---- the picture, sharp, in the middle ---- */}
      <div
        data-photo
        className="absolute left-1/2 top-1/2 z-10 aspect-[4/5] h-[var(--ph)] -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-ink shadow-[0_40px_120px_rgb(0_0_0/0.45)] will-change-transform"
      >
        <div data-photo-img className="absolute inset-0 will-change-transform">
          <Image
            src="/images/ruthwik-4k.webp"
            quality={90}
            alt={`${SHORT}, in black and white, holding a camera`}
            fill
            sizes="(min-width: 768px) 36vw, 80vw"
            className="object-cover object-[50%_45%] grayscale contrast-[1.08]"
          />
        </div>
      </div>

      {/* ---- the bottom line, in front of it ---- */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[var(--ph)] -translate-y-1/2 mix-blend-difference">
        <p data-line-bottom aria-hidden className={`${LINE} absolute bottom-[12%] left-0 text-white will-change-transform`}>
          <Line words={BOTTOM} />
        </p>
      </div>

      {/* ---- one heading and one short paragraph at each end: either side of the picture on wide screens,
           above and below it on tablets and phones, where the screen is taller than it is wide ---- */}
      <div className="absolute left-[var(--gutter)] top-[calc(var(--nav-h)+44px)] z-20 w-[min(80vw,340px)] xl:top-[38%] xl:w-[min(24vw,340px)]">
        <p data-fade className={`${label} text-paper/50`}>
          Enter the hero
        </p>
        <h2 data-rise className={`${HEADING} mt-4`}>
          Hi, I&rsquo;m {SHORT}.
        </h2>
        <Text>
          <p className={`${BODY} mt-5 max-w-[30ch]`}>
            Nagaruthwik on paper. I design the interface, then I build it, front to back, so nothing is lost on the
            way.
          </p>
        </Text>
      </div>
      <div className="absolute bottom-[calc(var(--gutter)+40px)] right-[var(--gutter)] z-20 w-[min(80vw,340px)] text-right xl:bottom-[37%] xl:w-[min(24vw,340px)]">
        <p data-fade className={`${label} text-paper/50`}>
          His kingdom
        </p>
        <h2 data-rise className={`${HEADING} mt-4`}>
          Founder, One Prime.
        </h2>
        <Text>
          <p className={`${BODY} ml-auto mt-5 max-w-[30ch]`}>
            A design and development studio in Hyderabad, run with Vinith since 2024. He keeps the data honest, I keep
            the pixels honest.
          </p>
        </Text>
      </div>
    </section>
  );
}
