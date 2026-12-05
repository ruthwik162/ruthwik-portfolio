"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Dots({ count = 2 }: { count?: 1 | 2 }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[0.1em] align-middle">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="inline-block w-[1rem] h-[1rem] rounded-full bg-current shrink-0" />
      ))}
    </span>
  );
}

const line = "flex items-center gap-[0.28em] whitespace-nowrap";

export default function ApproachSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useIso(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".approach-line", {
          y: 10,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.05,
          ease: "expo.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: sectionRef.current, start: "top 70%", once: true },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      className="relative z-20 min-h-[50svh] flex items-center justify-center overflow-hidden bg-transparent py-10 md:py-16 font-vanga text-black"
    >
      <div className="relative flex flex-col gap-[1.3em] uppercase select-red-500 text-[11px] sm:text-[13px] lg:text-[14px] font-semibold leading-[1.06] tracking-[-0.01em]">
        {/* Cluster 1 — headline statement */}
        <div className="col-start-3 col-span-4 md:col-start-6 mb-[5vw] uppercase tracking-[-0.095rem] lg:tracking-[-0.12rem] font-semibold md:col-span-4">

          <div className={`approach-line lg:text-[36px] text-[28px] leading-[0.95] md:leading-[0.80] ${line}`}>
            <Dots count={2} />
            <span>Owing your work</span>
          </div>
          <div className={`approach-line lg:text-[36px] text-[28px] leading-[0.80] ${line}`}>
            <span>is not braging</span>
            <Dots count={2} />
          </div>
        </div>

        {/* Cluster 2 — lead statement */}
        <div className="ml-[7.6em]">
          <div className="approach-line">I DESIGN WEBSITES, FROM A LANDING</div>
          <div className="approach-line">PAGE TO A MULTI-PAGE SITE</div>
          <div className="approach-line">ADAPTED TO EVERY SCREEN</div>
          <div className="approach-line">ONEPRIME 2027©</div>
        </div>

        {/* Cluster 3 — keywords */}
        <div className="ml-0">
          <div className={`approach-line text-[22px] leading-[0.85] ${line}`}>
            <span>CREATIVITY</span>
            <Dots count={1} />
          </div>
          <div className={`approach-line text-[22px] leading-[0.85] ${line}`}>

            <span>SYSTEMATIC</span>
          </div>
          <div className={`approach-line text-[22px] leading-[0.85] ${line}`}>
            <Dots count={2} />
            <span>QUALITY</span>
          </div>
        </div>

        {/* Cluster 4 — COURAGE */}
        <div className="ml-[5em]">
          <div className="approach-line lowercase text-black/45">COURAGE</div>
          <div className="approach-line font-normal">TO SHIP THE BOLD IDEA,</div>
          <div className="approach-line font-normal">BREAK THE TEMPLATE AND</div>
          <div className="approach-line font-normal">LET THE WORK SPEAK FIRST</div>
        </div>

        {/* Cluster 5 — PERCEPTION */}
        <div className="ml-[10em]">
          <div className="approach-line lowercase text-black/45">PERCEPTION</div>
          <div className="approach-line font-normal">SEEING THE PATH FROM FIRST</div>
          <div className="approach-line font-normal">SCREEN TO ENQUIRY, THEN</div>
          <div className="approach-line font-normal flex items-center gap-[0.28em]">
            <span>BUILDING EVERY DETAIL TO FIT</span>
            <Dots count={2} />
          </div>
        </div>

        {/* Cluster 6 — RELIABILITY */}
        <div className="ml-[3.5em]">
          <div className="approach-line lowercase text-black/45">RELIABILITY</div>
          <div className="approach-line font-normal">NEVER DISCONTINUING PROJECTS,</div>
          <div className="approach-line font-normal">NEVER BREAKING RULES OR TRUST,</div>
          <div className="approach-line font-normal">COMFORTABLE PERSON TO WORK WITH</div>
          <div className="approach-line font-normal flex items-center gap-[0.28em]">
            <span>FOR LOW-RISK BUSINESS GROWTH</span>
            <Dots count={2} />
          </div>
        </div>
      </div>
    </section>
  );
}