"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP, gsap, MASK_EASE } from "@/lib/gsap";

export default function EditorialSpread() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal-block]").forEach((block) => {
          gsap.from(block, {
            y: 40,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: block,
              start: "top 85%",
              once: true,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal-image]").forEach((img) => {
          gsap.fromTo(
            img,
            { clipPath: "inset(12% 12% 12% 12%)", scale: 1.05 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1,
              duration: 1.4,
              ease: MASK_EASE,
              scrollTrigger: {
                trigger: img,
                start: "top 85%",
                once: true,
              },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <section
      id="editorial-spread"
      ref={rootRef}
      className="relative bg-white text-[#111116] font-delight px-6 sm:px-10 md:px-16 lg:px-24 pt-24 md:pt-36 pb-28 md:pb-44 border-t border-black/10 select-none overflow-hidden"
    >
      <div className="mx-auto max-w-[1600px]">

        {/* ────────────────────────────────────────────────────────── */}
        {/* 1. RUNNING FOLIO HEADER (SWISS GRAPHIC DESIGN AESTHETIC) */}
        {/* ────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-x-4 items-baseline pb-6 border-b border-black/10 text-[11px] md:text-[12px] tracking-[0.16em] uppercase font-semibold text-[#660b2d]">
          <div className="col-span-1 md:col-span-4 flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-[#660b2d]" />
            <span>DOSSIER // THE BUILDER&apos;S MANIFESTO</span>
          </div>

          <div className="hidden md:block md:col-span-4 text-center tracking-[0.2em] font-medium text-[#111116]/60">
            THREE DISCIPLINES · ONE OPERATOR
          </div>

          <div className="col-span-1 md:col-span-4 text-right">
            <span>2026 EDITION · HYDERABAD</span>
          </div>
        </div>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 2. CHAPTER 01: THE CREATIVE ALTER-EGO (SPIDER-MAN CODER) */}
        {/* ────────────────────────────────────────────────────────── */}
        <div
          data-reveal-block
          className="py-20 md:py-32 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
        >
          {/* Left Narrative Block */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-[11px] md:text-[12px] tracking-[0.18em] uppercase font-semibold text-[#660b2d]">
                <span>(01) THE CREATIVE ALTER-EGO</span>
                <span className="w-8 h-[1px] bg-[#660b2d]/40" />
                <span className="text-[#111116]/60 font-medium">BEYOND THE PIXELS</span>
              </div>

              {/* Bold Burgundy Headline */}
              <h2 className="text-[clamp(36px,5.5vw,72px)] leading-[0.94] tracking-[-0.035em] font-semibold text-[#660b2d]">
                Meet the
                <br />
                Designer
                <br />
                &amp; Developer.
              </h2>
            </div>

            {/* Editorial Quote */}
            <div className="pl-5 border-l-2 border-[#660b2d] py-1 max-w-[560px]">
              <blockquote className="text-[17px] md:text-[21px] leading-[1.35] tracking-tight font-medium text-[#111116] text-balance">
                &ldquo;Design isn&apos;t just decoration. It should fit the space that you felt presented and win attention fast.&rdquo;
              </blockquote>
            </div>

            {/* Paragraph with Generous Spacing */}
            <div className="max-w-[540px] text-[13.5px] md:text-[15px] leading-relaxed text-[#111116]/80 font-normal space-y-3">
              <p>
                I don&apos;t separate interface design from code execution. The mask represents late-night concentration without distraction—the dual identity of a designer obsessing over typography and spacing in Figma, and a systems builder compiling high-performance code in the terminal.
              </p>
              <div className="pt-2 flex flex-wrap gap-2 text-[10.5px] md:text-[11.5px] uppercase tracking-wider font-semibold text-[#660b2d]">
                <span className="px-2.5 py-1 bg-[#fafaf9] border border-black/10 rounded-[2px]">Independent Creative</span>
                <span className="px-2.5 py-1 bg-[#fafaf9] border border-black/10 rounded-[2px]">3D Motion Design</span>
                <span className="px-2.5 py-1 bg-[#fafaf9] border border-black/10 rounded-[2px]">Terminal Execution</span>
              </div>
            </div>
          </div>

          {/* Right Photographic Frame: Spider-Man Mask Coder */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="w-full max-w-[420px] lg:max-w-none">
              <div
                data-reveal-image
                className="relative aspect-[4/5] bg-[#0d0d11] rounded-[2px] overflow-hidden border border-black/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.12)]"
              >
                <Image
                  src="/images/persona-spiderman.jpg"
                  alt="M. Nagaruthwik — Creative Alter-Ego"
                  fill
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[10.5px] tracking-[0.14em] uppercase font-semibold text-[#111116]/60">
                <span>PLATE N° 01</span>
                <span>THE ALTER-EGO · ASUS VIVOBOOK</span>
              </div>
            </div>
          </div>
        </div>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 3. CHAPTER 02: THE SYSTEMS ARCHITECT (SEATED FOCUS) */}
        {/* ────────────────────────────────────────────────────────── */}
        <div
          data-reveal-block
          className="py-20 md:py-32 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
        >
          {/* Left Photographic Frame: Seated Thinking Coder */}
          <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col items-center lg:items-start">
            <div className="w-full max-w-[420px] lg:max-w-none">
              <div
                data-reveal-image
                className="relative aspect-[4/5] bg-[#0d0d11] rounded-[2px] overflow-hidden border border-black/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.12)]"
              >
                <Image
                  src="/images/persona-thinking.jpg"
                  alt="M. Nagaruthwik — The Systems Architect"
                  fill
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[10.5px] tracking-[0.14em] uppercase font-semibold text-[#111116]/60">
                <span>PLATE N° 02</span>
                <span>STRATEGIC ARCHITECTURE · HYDERABAD</span>
              </div>
            </div>
          </div>

          {/* Right Narrative Block */}
          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-[11px] md:text-[12px] tracking-[0.18em] uppercase font-semibold text-[#660b2d]">
                <span>(02) THE SYSTEMS MIND</span>
                <span className="w-8 h-[1px] bg-[#660b2d]/40" />
                <span className="text-[#111116]/60 font-medium">DESIGN WITH BRAIN</span>
              </div>

              {/* Bold Headline */}
              <h2 className="text-[clamp(34px,5vw,64px)] leading-[0.96] tracking-[-0.035em] font-semibold text-[#111116]">
                Architecture isn&apos;t
                <br />
                <span className="text-[#660b2d]">what it looks like.</span>
                <br />
                It&apos;s how it works.
              </h2>
            </div>

            {/* Paragraph & Capabilities Stack */}
            <div className="max-w-[560px] text-[13.5px] md:text-[15px] leading-relaxed text-[#111116]/80 font-normal space-y-4">
              <p>
                Most digital products break down because the designer didn&apos;t understand the data model, or the engineer neglected the 300ms transition curve. I work where the interface is a direct mathematical expression of the database.
              </p>
              
              {/* Detailed Specialization Tags */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-black/10 text-[11px] md:text-[12px] uppercase font-semibold tracking-wider text-[#111116]">
                <div className="p-3 bg-[#fafaf9] border border-black/5 rounded-[2px]">
                  <span className="text-[#660b2d] block text-[9.5px]">01</span>
                  WEB PRODUCTS
                </div>
                <div className="p-3 bg-[#fafaf9] border border-black/5 rounded-[2px]">
                  <span className="text-[#660b2d] block text-[9.5px]">02</span>
                  ENTERPRISE CRM
                </div>
                <div className="p-3 bg-[#fafaf9] border border-black/5 rounded-[2px]">
                  <span className="text-[#660b2d] block text-[9.5px]">03</span>
                  CUSTOM SAAS
                </div>
                <div className="p-3 bg-[#fafaf9] border border-black/5 rounded-[2px]">
                  <span className="text-[#660b2d] block text-[9.5px]">04</span>
                  E-COMMERCE
                </div>
                <div className="p-3 bg-[#fafaf9] border border-black/5 rounded-[2px]">
                  <span className="text-[#660b2d] block text-[9.5px]">05</span>
                  OBSESSED MOTION
                </div>
                <div className="p-3 bg-[#fafaf9] border border-black/5 rounded-[2px]">
                  <span className="text-[#660b2d] block text-[9.5px]">06</span>
                  BRAND SYSTEMS
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 4. CHAPTER 03: THE COVENANT (SOLLU KADHU, SOLUTION) */}
        {/* ────────────────────────────────────────────────────────── */}
        <div
          data-reveal-block
          className="pt-20 md:pt-32"
        >
          {/* Header Tag */}
          <div className="flex items-center gap-3 text-[11px] md:text-[12px] tracking-[0.18em] uppercase font-semibold text-[#660b2d] mb-6">
            <span>(03) THE BUILDER&apos;S COVENANT</span>
            <span className="w-8 h-[1px] bg-[#660b2d]/40" />
            <span className="text-[#111116]/60 font-medium">SHIP &amp; STAY</span>
          </div>

          {/* Monumental Desi Punchline Headline */}
          <h2 className="text-[clamp(32px,5.2vw,70px)] leading-[1.0] tracking-[-0.035em] font-semibold text-[#111116] max-w-[1100px]">
            Sollu Cheppadaniki Kadhu.
            <br />
            <span className="text-[#660b2d]">Sollution Ivvadaniki Vacha Bro.</span>
          </h2>

          {/* 12-Column Balanced Layout */}
          <div className="mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            
            {/* Left Narrative & Signature */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[14px] md:text-[16px] leading-relaxed text-[#111116]/85 font-normal">
                I am fundamentally opposed to the transactional freelancer model where projects are closed abruptly, leaving founders with orphan code and broken workflows. It goes live, I watch real people use it, and I fix whatever they trip on.
              </p>
              <p className="text-[13px] md:text-[14.5px] leading-relaxed text-[#111116]/70 font-normal">
                What you approve on our call is exactly what ships to production. No excuses, no third-party handoffs, no drift.
              </p>

              {/* Founder Signature & Metadata */}
              <div className="pt-6 border-t border-black/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="font-semibold text-[11px] tracking-widest uppercase text-[#660b2d]">
                    ONE PRIME FOUNDER
                  </div>
                  <div className="font-peristiwa text-[28px] md:text-[34px] leading-none text-[#660b2d] mt-1 select-none">
                    nagaruthwik
                  </div>
                </div>

                <div className="text-left sm:text-right text-[11px] uppercase tracking-wider text-[#111116]/60 font-medium">
                  <div>HYDERABAD · WARANGAL</div>
                  <div className="text-[#660b2d] font-semibold">AVAILABLE WORLDWIDE</div>
                </div>
              </div>
            </div>

            {/* Right Dual Photographic Assets (Standing Builder + Surreal Portal) */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6">
              
              {/* Asset A: Standing Builder */}
              <div className="flex flex-col">
                <div
                  data-reveal-image
                  className="relative aspect-[3/4] bg-[#0d0d11] rounded-[2px] overflow-hidden border border-black/10 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.1)]"
                >
                  <Image
                    src="/images/persona-standing.jpg"
                    alt="M. Nagaruthwik — Live Delivery"
                    fill
                    sizes="(min-width: 1024px) 25vw, 45vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="mt-2 text-[10px] tracking-widest uppercase font-semibold text-[#111116]/60">
                  FIG. 03A — LIVE DELIVERY
                </div>
              </div>

              {/* Asset B: The Surreal Portal to Meadow */}
              <div className="flex flex-col">
                <div
                  data-reveal-image
                  className="relative aspect-[3/4] bg-white rounded-[2px] overflow-hidden border border-black/10 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.1)]"
                >
                  <Image
                    src="/images/asset-portal.jpg"
                    alt="The Door to Infinite Canvas"
                    fill
                    sizes="(min-width: 1024px) 25vw, 45vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="mt-2 text-[10px] tracking-widest uppercase font-semibold text-[#111116]/60">
                  FIG. 03B — INFINITE CANVAS
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
