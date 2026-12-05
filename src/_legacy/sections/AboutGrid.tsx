"use client";

import Image from "next/image";
import { useRef } from "react";
import { GridLines } from "@/components/bits";
import Text from "@/components/Text";
import { ensureSmoother, gsap, MENU_OPEN, ONCE, prefersReducedMotion, PRIME, SplitText, useGSAP } from "@/lib/gsap";
import { EMAIL, HOME, SHORT, SOCIALS } from "@/lib/me";
import { label } from "@/lib/type";

/*
 * About, on white, laid on a five-column grid that is drawn on the page (a hairline at each column's edge,
 * inside the margins). The information steps down and across the columns the way a reader's eye goes:
 *
 *        1            2              3      4            5
 *   the slate     Hey, I'm Nagaruthwik, founder of ...........     (the bio spans 2 to 4, leading 1.12)
 *                 who I am       the portrait (2 columns)
 *                                                       the founder, two indented paragraphs
 *   services (2 columns)         notes                  get in touch
 *
 * Each block starts exactly on its column's line and keeps the column's own padding clear on its right.
 * The lines draw themselves down as the section arrives; headings rise letter by letter; paragraphs rise
 * line by line through Text; the portrait is uncovered from the bottom; each row's hairline draws before
 * its words come up. Everything moves on the One Prime navbar's curve and time.
 */

const H40 = "text-[clamp(1.75rem,2.78vw,2.5rem)] font-medium leading-[1.02] tracking-[-0.045em]";
const H19 = "text-[16px] font-medium leading-[1.15] tracking-[-0.03em] md:text-[22px] xl:text-[19px]";
const BODY = "text-[12px] leading-[1.12] tracking-[-0.01em] text-graphite md:text-[14px] xl:text-[12px]";
const Micro = "text-[9px] leading-[1.01] tracking-[-0.01em] text-graphite md:text-[14px] xl:text-[12px]";

const LIST_HEAD = "font-serif text-[1.25rem] leading-none tracking-[-0.015em] md:text-[1.75rem] xl:text-[clamp(1.25rem,1.53vw,1.375rem)]";
const ROW = "text-[14px] tracking-[-0.02em] -space-y-1 md:text-[16px] xl:text-[15px]";
/** a cell keeps its column's padding clear on the right, so text never touches the next line */
const CELL = "pr-[var(--col-pad)]";

const SERVICES = [
  { name: "Interface design", note: "Web · Product" },
  { name: "Creative front-end", note: "Next.js · React" },
  { name: "Motion & interaction", note: "GSAP" },
  { name: "WebGL & shaders", note: "three.js · GLSL" },
  { name: "Brand identity", note: "Mark · Type · Voice" },
  { name: "Full-stack builds", note: "CRMs · Stores" },
];

const NOTES = [
  { k: "Based", v: `${HOME.city}, India` },
  { k: "Working", v: "Remote, worldwide" },
  { k: "Studio", v: "One Prime, est. 2024" },
  { k: "With", v: "Vinith, co-founder" },
  { k: "Curve", v: "0.87, 0, 0.13, 1" },
];

export default function AboutGrid() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ensureSmoother();
      if (prefersReducedMotion()) return;

      // the grid draws itself down as the section arrives
      gsap.from(el.querySelectorAll("[data-grid-line]"), {
        scaleY: 0,
        duration: MENU_OPEN * 1.6,
        stagger: 0.08,
        ease: PRIME,
        scrollTrigger: { trigger: el, start: "top 80%", ...ONCE },
      });

      // headings: letter by letter out of their masks
      el.querySelectorAll<HTMLElement>("[data-rise]").forEach((h) => {
        const split = SplitText.create(h, { type: "words,chars", mask: "chars" });
        gsap.from(split.chars, {
          yPercent: 110,
          duration: MENU_OPEN,
          stagger: 0.016,
          ease: PRIME,
          scrollTrigger: { trigger: h, start: "top 88%", ...ONCE },
        });
      });

      // small things: fade up
      el.querySelectorAll<HTMLElement>("[data-fade]").forEach((n) =>
        gsap.from(n, { y: 12, autoAlpha: 0, duration: MENU_OPEN, ease: PRIME, scrollTrigger: { trigger: n, start: "top 92%", ...ONCE } }),
      );

      // the portrait: uncovered from the bottom, then drifting a little with the scroll
      const frame = el.querySelector<HTMLElement>("[data-frame]")!;
      const pic = el.querySelector<HTMLElement>("[data-pic]")!;
      gsap.fromTo(
        frame,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: MENU_OPEN * 1.3, ease: PRIME, scrollTrigger: { trigger: frame, start: "top 85%", ...ONCE } },
      );
      gsap.fromTo(pic, { scale: 1.25 }, { scale: 1, duration: MENU_OPEN * 1.8, ease: PRIME, scrollTrigger: { trigger: frame, start: "top 85%", ...ONCE } });
      gsap.fromTo(pic, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });

      // rows: the hairline draws, then the words come up
      el.querySelectorAll<HTMLElement>("[data-rows]").forEach((list) => {
        const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-row]"));
        const lines = rows.map((r) => r.querySelector<HTMLElement>("[data-line]")!);
        const words = rows.map((r) => r.querySelector<HTMLElement>("[data-words]")!);
        gsap.set(lines, { scaleX: 0, transformOrigin: "0% 50%" });
        gsap.set(words, { yPercent: 110 });
        gsap
          .timeline({ scrollTrigger: { trigger: list, start: "top 88%", ...ONCE } })
          .to(lines, { scaleX: 1, duration: MENU_OPEN, stagger: 0.07, ease: PRIME }, 0)
          .to(words, { yPercent: 0, duration: MENU_OPEN, stagger: 0.07, ease: PRIME }, 0.25);
      });
    },
    { scope: root },
  );

  const rows = (items: { key: string; left: React.ReactNode; right: React.ReactNode; href?: string }[], pad = "py-1.5") => (
    <ul data-rows className="mt-6">
      {items.map((r) => (
        <li key={r.key} data-row className="relative overflow-hidden">
          <span data-line aria-hidden className="absolute inset-x-0 top-0 h-px bg-ink/15" />
          {r.href ? (
            <a data-words href={r.href} className={`group flex items-baseline justify-between gap-4 ${pad}`}>
              {r.left}
              {r.right}
            </a>
          ) : (
            <div data-words className={`group flex items-baseline justify-between gap-4 ${pad}`}>
              {r.left}
              {r.right}
            </div>
          )}
        </li>
      ))}
      <li aria-hidden className="h-px bg-ink/15" />
    </ul>
  );

  return (
    <section ref={root} id="about" className="relative bg-paper px-[var(--m)] pb-[4vh] pt-[2vh] xl:pt-[4vh] md:pt-[2vh] text-ink">



      {/* ---- who I am, the portrait across 3 and 4, the founder stepping down in 5 ---- */}
      <div className="relative mt-[2vh] grid grid-cols-5 items-start gap-y-12 md:gap-y-16">

        <div className={`${CELL} col-span-2 col-start-1 xl:col-span-1 xl:col-start-2`}>
          <p data-fade className="mt-1">
            The introduction
          </p>
          <h3 data-fade className={H19}>
            Enter the hero
          </h3>
          <Text>
            <p className={`${Micro} indent-[2em] mt-4`}>
              Nagaruthwik on paper, {SHORT} to most people. I work where the interface meets the code, so what you
              approve on the call is exactly what goes live.
            </p>
          </Text>
          <a
            data-fade
            href="#work"
            className="mt-6 inline-block text-[12px] tracking-[-0.01em] underline decoration-1 underline-offset-[3px] transition-[text-underline-offset] duration-500 ease-prime hover:underline-offset-[6px]"
          >
            See the work
          </a>
        </div>

        <figure className={`${CELL} col-span-3 col-start-3 xl:col-span-1 xl:col-start-3`}>
          <div data-frame data-cursor="Hello" className="relative aspect-[4/5] overflow-hidden bg-chalk">
            <div data-pic className="absolute inset-[-4%] will-change-transform">
              <Image
                src="/images/ruthwik-4k.webp"
                quality={90}
                alt={`${SHORT}, in black and white, holding a camera`}
                fill
                sizes="(min-width: 768px) 38vw, 92vw"
                className="object-cover object-[50%_45%] grayscale"
              />
            </div>
          </div>
          <figcaption data-fade className={`text-[10px] mt-3 flex justify-between gap-2 text-stone md:text-[12px] xl:text-[11px]`}>
            <span>Close-up</span>
            <span>Probably thinking about easing</span>
          </figcaption>
        </figure>
        <div className="text-center col-span-5 col-start-1 px-[calc(var(--col-pad)*1)] md:px-[calc(var(--col-pad)*3)] xl:col-span-3 xl:col-start-2 xl:px-[calc(var(--col-pad)*5.75)]">
          <Text>
            <h2 className={`${H19} text-center  !leading-[1.2]`}>
              Hey, I’m Nagaruthwik, founder of One Prime Studio, based in {HOME.city}, Telangana.{" "}
              <span className="text-ink/70">
                I’m a Computer Science graduate from Malla Reddy University who found a passion for design along the way.
              </span>
            </h2>
          </Text>

          <Text>
            <h2 className={`${H19} text-center  text-ink/70 mt-[16px] !leading-[1.2]`}>
              I create websites and digital products that look great and work well. I improve existing products, solve problems, and make every page clear, useful, and easy to use.
            </h2>
          </Text>
        </div>

        <div className={`${CELL} col-span-2 col-start-1 md:block hidden xl:col-span-1 xl:col-start-3`}>
          <h3 data-fade className={LIST_HEAD}>
            Services
          </h3>
          {rows(
            SERVICES.map((s, i) => ({
              key: s.name,
              left: (
                <span className={`${ROW} flex items-baseline gap-3 transition-transform duration-700 ease-prime group-hover:translate-x-1`}>
                  <span className={`${label} text-stone`}>0{i + 1}</span>
                  {s.name}
                </span>
              ),
              right: <span className={`${label} text-right text-stone`}></span>,
            })),
            "py-1",
          )}
        </div>


        <div className={`${CELL} col-span-5 col-start-1 xl:col-span-1 xl:col-start-5`}>
          <p data-fade className={`${label} text-stone`}>
            His kingdom
          </p>
          <h3 data-rise className={`${H19} mt-3`}>
            Founder, One Prime.
          </h3>
          <div className="mt-4 space-y-4">
            <Text>
              <p className={`${BODY} indent-[3em]`}>
                One Prime Studio is a design and development studio in Hyderabad that I started in 2024 with Vinith.
                He keeps the data honest underneath; I look after everything you can see and touch.
              </p>
            </Text>
            <Text>
              <p className={`${BODY} indent-[3em]`}>
                Since then: hospital management software, a salon&rsquo;s website, CRM and app, and an online store for
                a Pochampally silk house. Different worlds, one rule: if it doesn&rsquo;t feel good to use, it
                isn&rsquo;t finished.
              </p>
            </Text>
          </div>
        </div>

        <div className={`${CELL} col-span-4 col-start-2 xl:col-span-1 xl:col-start-3`}>
          <h3 data-fade className={LIST_HEAD}>
            Services
          </h3>
          {rows(
            SERVICES.map((s, i) => ({
              key: s.name,
              left: (
                <span className={`${ROW} flex items-baseline gap-3 transition-transform duration-700 ease-prime group-hover:translate-x-1`}>
                  <span className={`${label} text-stone`}>0{i + 1}</span>
                  {s.name}
                </span>
              ),
              right: <span className={`${label} text-right text-stone`}></span>,
            })),
            "py-1",
          )}
        </div>
      </div>


    </section>
  );
}
