"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useGSAP, gsap, MASK_EASE } from "@/lib/gsap";
import { ScrollCue } from "./HeroMicro";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const MASK_FROM = "inset(25% 25% 25% 25% round 16px)";
const MASK_TO = "inset(0% 0% 0% 0% round 0px)";

function readPhase() {
  if (typeof document === "undefined") return { portrait: false, text: false };
  const pre = document.getElementById("preloader");
  const f = document.documentElement.dataset.preload;
  if (!pre || f === "done" || f === "clearing") return { portrait: true, text: true };
  if (f === "landed") return { portrait: true, text: false };
  return { portrait: false, text: false };
}

export default function PortfolioHero() {
  const rootRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const driftRef = useRef<HTMLDivElement>(null);
  const settleRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLHeadingElement>(null);
  const leftLabelRef = useRef<HTMLDivElement>(null);
  const rightLabelRef = useRef<HTMLDivElement>(null);
  const founderLabelRef = useRef<HTMLDivElement>(null);
  const bioRef = useRef<HTMLParagraphElement>(null);

  const [portraitGo, setPortraitGo] = useState(() => readPhase().portrait);
  const [textGo, setTextGo] = useState(() => readPhase().text);

  const scrollToNext = () => {
    const el = document.getElementById("editorial-spread") || document.getElementById("philosophy") || document.getElementById("works");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const p = readPhase();
    setPortraitGo(p.portrait);
    setTextGo(p.text);
    if (p.text) return;

    const onLand = () => setPortraitGo(true);
    const onClear = () => {
      setPortraitGo(true);
      setTextGo(true);
    };
    window.addEventListener("preloader:land", onLand, { once: true });
    window.addEventListener("preloader:clear", onClear, { once: true });
    return () => {
      window.removeEventListener("preloader:land", onLand);
      window.removeEventListener("preloader:clear", onClear);
    };
  }, []);

  // Parallax subtle drift on scroll
  useGSAP(
    () => {
      const card = cardRef.current;
      const drift = driftRef.current;
      if (!card || !drift) return;

      gsap.fromTo(
        drift,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    },
    { scope: rootRef }
  );

  // Preloader settle & intro animation
  useGSAP(
    () => {
      if (!portraitGo) return;
      const mask = maskRef.current;
      const settle = settleRef.current;
      if (!mask || !settle) return;

      const phase = document.documentElement.dataset.preload ?? "";
      const fromPreloader =
        ["landed", "clearing", "done"].includes(phase) ||
        document.documentElement.dataset.preloaded === "1";

      if (fromPreloader) {
        gsap.set(mask, { clipPath: MASK_TO });
        gsap.to(settle, { scale: 1, duration: 2.2, ease: "expo.out" });
      } else {
        gsap
          .timeline()
          .fromTo(
            mask,
            { clipPath: MASK_FROM },
            { clipPath: MASK_TO, duration: 1.4, ease: MASK_EASE },
            0
          )
          .from(settle, { scale: 1.12, duration: 1.6, ease: "expo.out" }, 0);
      }

      // Animate text elements gracefully
      if (textGo) {
        const tl = gsap.timeline({ delay: 0.2 });
        if (scriptRef.current) {
          tl.fromTo(
            scriptRef.current,
            { opacity: 0, y: 25 },
            {
              opacity: 1,
              y: 0,
              duration: 1.3,
              ease: "expo.out",
              clearProps: "transform,opacity",
            },
            0
          );
        }
        if (leftLabelRef.current) {
          tl.fromTo(
            leftLabelRef.current,
            { opacity: 0, x: -20 },
            { opacity: 1, x: 0, duration: 1.0, ease: "power3.out" },
            0.15
          );
        }
        if (rightLabelRef.current) {
          tl.fromTo(
            rightLabelRef.current,
            { opacity: 0, x: 20 },
            { opacity: 1, x: 0, duration: 1.0, ease: "power3.out" },
            0.15
          );
        }
        if (founderLabelRef.current) {
          tl.fromTo(
            founderLabelRef.current,
            { opacity: 0, y: 15 },
            { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" },
            0.25
          );
        }
        if (bioRef.current) {
          tl.fromTo(
            bioRef.current,
            { opacity: 0, y: 15 },
            { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" },
            0.3
          );
        }
      }
    },
    { scope: rootRef, dependencies: [portraitGo, textGo] }
  );

  return (
    <section
      id="top"
      ref={rootRef}
      className="relative min-h-[100svh] w-full bg-white flex flex-col justify-between overflow-hidden pt-[calc(var(--nav-h,72px)+16px)] pb-6 md:pb-10 px-4 sm:px-8 md:px-14 lg:px-20 select-none"
    >
      {/* Main Centered Stage with solid opaque white background so mix-blend-mode: difference calculates black against white */}
      <div className="relative my-auto w-full bg-white flex items-center justify-center py-6 md:py-12">
        
        {/* Left Text: "design with brain" */}
        <div
          ref={leftLabelRef}
          className="hidden md:block absolute left-4 lg:left-10 xl:left-16 top-[62%] -translate-y-1/2 z-10 pointer-events-none"
        >
          <span className="text-[13px] lg:text-[15px] xl:text-[16px] text-[#111116] tracking-tight font-normal lowercase select-text">
            design with brain
          </span>
        </div>

        {/* Center Portrait Container */}
        <div className="flex flex-col items-center">
          <div
            ref={cardRef}
            data-hero-portrait
            className="relative w-[270px] sm:w-[320px] md:w-[380px] lg:w-[430px] xl:w-[460px] aspect-[3/4] overflow-hidden bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.06)]"
          >
            <div ref={maskRef} className="relative w-full h-full overflow-hidden">
              <div
                ref={driftRef}
                data-hero-drift
                className="absolute inset-x-0 -top-[5%] w-full h-[110%] will-change-transform"
              >
                <div ref={settleRef} className="relative w-full h-full">
                  <Image
                    src={PORTFOLIO_DATA.profile.portrait}
                    alt={PORTFOLIO_DATA.profile.name}
                    fill
                    priority
                    loading="eager"
                    sizes="(min-width: 1024px) 460px, (min-width: 768px) 380px, 290px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Center Bottom Text: "One Prime Founder" */}
          <div
            ref={founderLabelRef}
            className="mt-3.5 md:mt-4 text-center"
          >
            <span className="text-[14px] md:text-[15px] lg:text-[16px] font-medium text-[#111116] tracking-tight">
              One Prime Founder
            </span>
          </div>
        </div>

        {/* Script Typography: "Nagaruthwik" across the portrait and white background */}
        {/* Placed at stage level over solid bg-white so difference inverts to pure black outside and pure white over dark suit */}
        <div
          style={{ mixBlendMode: "difference" }}
          className="absolute inset-x-0 top-[52%] md:top-[53%] -translate-y-1/2 flex items-center justify-center pointer-events-none z-20"
        >
          <h1
            ref={scriptRef}
            data-hero-name
            style={{ color: "#ffffff", mixBlendMode: "difference" }}
            className="font-peristiwa text-[clamp(68px,14vw,190px)] leading-none tracking-[-0.01em] whitespace-nowrap select-none"
          >
            Nagaruthwik
          </h1>
        </div>

        {/* Right Mid Text: "animate with motions" */}
        <div
          ref={rightLabelRef}
          className="hidden md:block absolute right-4 lg:right-10 xl:right-16 top-[62%] -translate-y-1/2 z-10 pointer-events-none"
        >
          <span className="text-[13px] lg:text-[15px] xl:text-[16px] text-[#111116] tracking-tight font-normal lowercase select-text">
            animate with motions
          </span>
        </div>

      </div>

      {/* Mobile Flanking Labels (visible only on small screens) */}
      <div className="flex md:hidden items-center justify-between px-2 pt-2 pb-4 text-[12px] text-[#111116] tracking-tight">
        <span>design with brain</span>
        <span>animate with motions</span>
      </div>

      {/* Bottom Footer Row of the Hero Section */}
      <div className="w-full max-w-[1720px] mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-4 pt-4">
        
        {/* Bottom Left: Subtle Scroll Cue */}
        <div className="text-[11px] uppercase tracking-wider text-gray-500">
          <button
            type="button"
            onClick={scrollToNext}
            className="inline-flex items-center gap-2 hover:text-[#111116] transition-colors cursor-pointer"
          >
            <ScrollCue />
            <span>Scroll to explore archive</span>
          </button>
        </div>

        {/* Bottom Right: Compact Bio Paragraph */}
        <div className="max-w-[300px] md:max-w-[340px] text-left md:text-right">
          <p
            ref={bioRef}
            className="text-[11.5px] md:text-[12.5px] font-medium text-[#111116] leading-[1.25] tracking-tight text-balance"
          >
            Ruthwik To Most People. I Work Where The Interface Meets The Code, So What You Approve On The Call Is Exactly What Goes Live.
          </p>
        </div>

      </div>
    </section>
  );
}
