"use client";

import Text from "@/components/Text";
import { useRef } from "react";
import { Duo, Index, Micro, Rule } from "@/components/bits";
import { ONCE, PRIME, ensureSmoother, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { STEPS } from "@/lib/me";
import { body, hook, pad, title } from "@/lib/type";

/*
 * ( 03 ) How I work. Wide screens pin the section and the scroll walks the four steps left to right: a
 * hairline draws under them with a "×" riding its end, each step comes up in full ink as the line
 * reaches its "+", and the next one waits faintly. Phones get the steps one under another.
 */
export default function Process() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ensureSmoother();
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
      const parts = items.map((li) => Array.from(li.children) as HTMLElement[]);
      const line = el.querySelector<HTMLElement>("[data-steps-line]");
      const tip = el.querySelector<HTMLElement>("[data-steps-tip]");
      const crosses = Array.from(el.querySelectorAll<HTMLElement>("[data-steps-cross]"));
      if (prefersReducedMotion()) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const n = items.length;
        gsap.set(parts.flat(), { autoAlpha: 0, y: 24 });
        gsap.set(crosses, { scale: 0, autoAlpha: 0 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (n * 0.7 + 0.3))}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: n }, 0);
        tl.fromTo(tip, { xPercent: 0 }, { xPercent: 100, duration: n }, 0);
        parts.forEach((p, j) => {
          tl.to(crosses[j], { scale: 1, autoAlpha: 1, duration: 0.15, ease: "back.out(2)" }, j);
          if (j > 0) tl.to(p, { autoAlpha: 0.18, y: 12, duration: 0.4, stagger: 0.05, ease: PRIME }, j - 0.6);
          tl.to(p, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.06, ease: PRIME }, j);
        });
        tl.to({}, { duration: 0.3 });
      });
      mm.add("(max-width: 767px)", () => {
        items.forEach((li) =>
          gsap.from(li, { y: 24, autoAlpha: 0, duration: 1, ease: PRIME, scrollTrigger: { trigger: li, start: "top 90%", ...ONCE } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" className="px-[var(--gutter)] pb-[20vh] md:flex md:h-svh md:flex-col md:pb-0">
      <Rule />
      <div className="mt-8 grid gap-y-6 md:grid-cols-12 md:gap-x-6">
        <Index n="06" className="self-end md:col-span-2">
          The plan
        </Index>
        <div className="md:col-span-9 md:col-start-3">
          <Duo serif="How" sans="I work." indent="0.6em" />
          <Text>
            <p className={`${body} mt-5 max-w-[30ch]`}>
              Four steps. The third one takes the longest, on purpose.
            </p>
          </Text>
        </div>
      </div>

      <div className="mt-[10vh] md:ml-[calc((100%-11*1.5rem)/12*2+2*1.5rem)] md:mt-[12vh]">
        <ol className="grid gap-y-12 sm:grid-cols-2 md:grid-cols-4 md:gap-x-6">
          {STEPS.map((s, i) => (
            <li key={s.name} data-step className="border-t border-ink/12 pt-5 md:border-0 md:pt-0">
              <p className={`${hook} text-stone`}>Step {pad(i + 1)}</p>
              <p className={`${title} mt-4 md:mt-6`}>{s.name}</p>
              <p className={`${body} mt-4 max-w-[30ch]`}>{s.text}</p>
            </li>
          ))}
        </ol>

        {/* the hairline the steps stand on: a "+" at each step's start, a "×" riding its drawn end */}
        <div aria-hidden className="relative -ml-2 mt-10 hidden overflow-x-clip pl-2 md:block">
          <div className="relative mr-2 h-4">
            <span className="absolute inset-x-0 top-1/2 h-px bg-ink/10" />
            <span data-steps-line className="absolute inset-x-0 top-1/2 h-px origin-left bg-ink" />
            <div className="absolute inset-0 grid grid-cols-4 gap-x-6">
              {STEPS.map((s) => (
                <span key={s.name} className="relative">
                  <span data-steps-cross className="absolute left-0 top-1/2 -ml-[6px] -mt-[6px] block h-3 w-3">
                    <svg viewBox="0 0 12 12" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={1.2}>
                      <path d="M6 0v12M0 6h12" />
                    </svg>
                  </span>
                </span>
              ))}
            </div>
            <div data-steps-tip className="absolute inset-0 motion-reduce:hidden">
              <span className="absolute left-0 top-1/2 -ml-[5px] -mt-[5px] block h-2.5 w-2.5">
                <svg viewBox="0 0 10 10" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={1.2}>
                  <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>

      <Micro className="mt-[8vh] md:mb-[8vh] md:ml-[calc((100%-11*1.5rem)/12*2+2*1.5rem)] md:mt-auto">
        Same person on the call and in the code.
      </Micro>
    </section>
  );
}
