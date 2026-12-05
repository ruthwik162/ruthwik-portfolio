"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP, gsap } from "@/lib/gsap";

export default function DreamcorePosterSpread() {
  const containerRef = useRef<HTMLElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const figuresRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Draw the circular arc line on scroll reveal
        if (arcRef.current) {
          const length = arcRef.current.getTotalLength();
          gsap.set(arcRef.current, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(arcRef.current, {
            strokeDashoffset: 0,
            duration: 2.2,
            ease: "power2.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 70%",
              once: true,
            },
          });
        }

        // Parallax drift on portal and figures
        if (portalRef.current) {
          gsap.fromTo(
            portalRef.current,
            { y: 30 },
            {
              y: -30,
              ease: "none",
              scrollTrigger: {
                trigger: containerRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
              },
            }
          );
        }

        // Slight differential parallax between figures to create depth
        gsap.utils.toArray<HTMLElement>("[data-figure]").forEach((fig, i) => {
          const speed = (i + 1) * 12;
          gsap.fromTo(
            fig,
            { y: speed },
            {
              y: -speed,
              ease: "none",
              scrollTrigger: {
                trigger: containerRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.5,
              },
            }
          );
        });

        // Stagger in textual editorial blocks
        gsap.utils.toArray<HTMLElement>("[data-poster-fade]").forEach((el) => {
          gsap.from(el, {
            y: 25,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <section
      id="poster-spread"
      ref={containerRef}
      className="relative bg-white text-[#111116] font-vanga select-text overflow-hidden pt-16 sm:pt-24 md:pt-32 pb-20 md:pb-36 px-5 sm:px-8 md:px-12 lg:px-16 border-t border-black/10"
    >
      <div className="max-w-[1520px] mx-auto">

        {/* ────────────────────────────────────────────────────────── */}
        {/* DESKTOP / TABLET MASTER POSTER STAGE (GRID COMPOSITION) */}
        {/* ────────────────────────────────────────────────────────── */}
        <div className="hidden lg:block relative min-h-[760px] xl:min-h-[820px] w-full">
          
          {/* 1. Thin Circular Arc Line in Background */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
            viewBox="0 0 1400 800"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              ref={arcRef}
              d="M 280 620 C 240 260, 520 80, 800 120 C 1040 150, 1160 380, 1080 640"
              stroke="#660b2d"
              strokeWidth="1.2"
              strokeOpacity="0.32"
            />
          </svg>

          {/* 2. Center Vertical Portal Strip (Sky + Flower Field + Open Door) */}
          <div
            ref={portalRef}
            className="absolute left-1/2 top-4 -translate-x-1/2 w-[240px] xl:w-[280px] h-[520px] xl:h-[580px] rounded-[2px] overflow-hidden shadow-[0_20px_50px_-15px_rgba(0,0,0,0.18)] z-0"
          >
            <Image
              src="/images/asset-portal.jpg"
              alt="Door in flower field under open sky"
              fill
              sizes="280px"
              priority
              className="object-cover object-top"
            />
            {/* Top/Bottom subtle vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-white/20 via-transparent to-black/10 pointer-events-none" />
          </div>

          {/* 3. The Three Alter-Ego Personas Cutouts Overlapping Portal */}
          <div
            ref={figuresRef}
            className="absolute inset-0 flex items-end justify-center pointer-events-none z-10 pb-4"
          >
            <div className="relative w-full max-w-[1020px] h-[560px] xl:h-[620px]">
              
              {/* Persona 1: Spider-Man Mask Coder (Left) */}
              <div
                data-figure
                className="absolute left-[2%] xl:left-[6%] bottom-10 w-[300px] xl:w-[340px] aspect-square z-10 filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.15)]"
              >
                <Image
                  src="/images/persona-spiderman-clean.png"
                  alt="Nagaruthwik Spider-Man Mask Coder"
                  fill
                  sizes="340px"
                  className="object-contain object-bottom"
                />
              </div>

              {/* Persona 2: Seated Deep Thinking Coder (Center) */}
              <div
                data-figure
                className="absolute left-1/2 -translate-x-[48%] bottom-6 w-[340px] xl:w-[380px] aspect-square z-20 filter drop-shadow-[0_16px_32px_rgba(0,0,0,0.2)]"
              >
                <Image
                  src="/images/persona-thinking-clean.png"
                  alt="Nagaruthwik Thinking Coder"
                  fill
                  sizes="380px"
                  className="object-contain object-bottom"
                />
              </div>

              {/* Persona 3: Standing Builder with Laptop (Right) */}
              <div
                data-figure
                className="absolute right-[2%] xl:right-[6%] bottom-12 w-[310px] xl:w-[350px] aspect-square z-15 filter drop-shadow-[0_14px_28px_rgba(0,0,0,0.18)]"
              >
                <Image
                  src="/images/persona-standing-clean.png"
                  alt="Nagaruthwik Standing Builder"
                  fill
                  sizes="350px"
                  className="object-contain object-bottom"
                />
              </div>

              {/* Bottom Soft White Gradient Mask so laptops blend into canvas */}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/80 to-transparent z-30" />
            </div>
          </div>

          {/* 4. Top-Left Poster Typography */}
          <div
            data-poster-fade
            className="absolute top-2 left-0 max-w-[420px] z-20 select-text"
          >
            <div className="text-[11px] xl:text-[12px] font-semibold tracking-[0.2em] uppercase text-[#111116]/60 mb-2">
              BEYOND THE PIXELS
            </div>

            <h2 className="text-[clamp(44px,4.4vw,68px)] font-vanga font-semibold leading-[0.92] tracking-[-0.04em] text-[#660b2d]">
              Meet the
              <br />
              Designer
              <br />
              &amp; Developer
            </h2>

            {/* Glowing Accent Tag */}
            <div className="mt-5 inline-flex items-center gap-2 px-3 py-1 bg-[#f5ff00] text-[#660b2d] font-semibold text-[10px] xl:text-[11px] tracking-wider uppercase border border-black/10 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#660b2d] animate-pulse" />
              <span>INDEPENDENT CREATIVE DESIGN &amp; DEVELOPMENT</span>
            </div>
          </div>

          {/* 5. Left-Middle Philosophy Quote */}
          <div
            data-poster-fade
            className="absolute top-[48%] left-0 max-w-[280px] xl:max-w-[320px] z-20 select-text"
          >
            <p className="text-[14px] xl:text-[15.5px] font-medium leading-[1.3] text-[#111116]/85 text-balance border-l border-[#660b2d] pl-3.5">
              I believe designing isn&apos;t actual design... It should be fitted to the actual space that you felt presented and get quick attention.
            </p>
          </div>

          {/* 6. Top-Right Poster Typography: Telugu Punchline & Services */}
          <div
            data-poster-fade
            className="absolute top-2 right-0 text-right max-w-[420px] z-20 select-text"
          >
            {/* The Famous Punchline */}
            <h3 className="font-vanga font-semibold text-[clamp(22px,2.2vw,36px)] leading-[1.08] tracking-[-0.03em] text-[#660b2d] uppercase">
              Sollu Cheppadaniki Kadhu
              <br />
              Sollution Ivvadaniki
              <br />
              Vacha Bro
            </h3>

            {/* Obsessed Detailing Services Stack */}
            <div className="mt-8 space-y-1.5 font-vanga font-semibold text-[13px] xl:text-[14.5px] uppercase tracking-wider text-[#111116]">
              <div className="hover:text-[#660b2d] transition-colors">OBSESSED DETAILING</div>
              <div className="hover:text-[#660b2d] transition-colors">WEB PRODUCTS</div>
              <div className="hover:text-[#660b2d] transition-colors">SAAS PLATFORMS</div>
              <div className="hover:text-[#660b2d] transition-colors">E-COMMERCE ENGINES</div>
              <div className="hover:text-[#660b2d] transition-colors">BRAND IDENTITY</div>
            </div>
          </div>

          {/* 7. Bottom Central Overlapping Identification & Signature */}
          <div
            data-poster-fade
            className="absolute bottom-0 inset-x-0 z-30 flex items-end justify-between select-text"
          >
            {/* Left Tag: Disciplines */}
            <div className="text-[11px] xl:text-[12px] font-semibold uppercase tracking-wider text-[#111116]/70 space-y-0.5">
              <div>DESIGNER</div>
              <div>DEVELOPER</div>
              <div>MOTION DESIGNS</div>
            </div>

            {/* Center Identifier over Laptops */}
            <div className="text-center">
              <div className="text-[12px] font-medium text-[#111116]/70">
                Hey Hi!! I&apos;m
              </div>
              <div className="font-vanga font-semibold text-[26px] xl:text-[32px] leading-tight text-[#660b2d] tracking-tight uppercase">
                Nagaruthwik
              </div>
              <div className="text-[12px] xl:text-[13px] font-medium text-[#111116]/80 mt-0.5">
                A creative designer and 3D motion developer
              </div>
              
              {/* Year & City Stamp */}
              <div className="mt-3 inline-flex items-center gap-4 text-[11px] font-semibold uppercase tracking-widest text-[#111116]/60 border-t border-black/10 pt-2">
                <span>2026</span>
                <span>·</span>
                <span>HYDERABAD, INDIA</span>
                <span>·</span>
                <span className="text-[#660b2d]">AVAILABLE FOR WORKS</span>
              </div>
            </div>

            {/* Right: Signature */}
            <div className="text-right">
              <div className="font-peristiwa text-[34px] xl:text-[42px] leading-none text-[#660b2d] select-none hover:scale-105 transition-transform duration-300">
                nagaruthwik
              </div>
              <div className="text-[10px] uppercase font-semibold tracking-widest text-[#111116]/50 mt-1">
                ONE PRIME FOUNDER
              </div>
            </div>
          </div>

        </div>

        {/* ────────────────────────────────────────────────────────── */}
        {/* MOBILE / TABLET RESPONSIVE POSTER SPREAD */}
        {/* ────────────────────────────────────────────────────────── */}
        <div className="lg:hidden space-y-12">
          
          {/* Header & Punchline */}
          <div className="space-y-4">
            <div className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#111116]/60">
              BEYOND THE PIXELS
            </div>
            <h2 className="text-[38px] sm:text-[46px] font-vanga font-semibold leading-[0.95] tracking-[-0.04em] text-[#660b2d]">
              Meet the
              <br />
              Designer
              <br />
              &amp; Developer
            </h2>

            <div className="pt-2 text-[20px] sm:text-[24px] font-vanga font-semibold leading-[1.1] text-[#660b2d] uppercase">
              Sollu Cheppadaniki Kadhu,
              <br />
              Sollution Ivvadaniki Vacha Bro
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f5ff00] text-[#660b2d] font-semibold text-[10px] tracking-wider uppercase border border-black/10">
              <span>INDEPENDENT CREATIVE DESIGN &amp; DEVELOPMENT</span>
            </div>
          </div>

          {/* Centerpiece Composite Figures with Portal */}
          <div className="relative w-full aspect-[4/5] sm:aspect-[16/11] max-w-[500px] mx-auto rounded-[2px] overflow-hidden bg-[#fbfbfa] border border-black/10 flex items-center justify-center p-3">
            {/* Background Portal */}
            <div className="absolute inset-y-0 w-[55%] rounded-[2px] overflow-hidden shadow-md">
              <Image
                src="/images/asset-portal.jpg"
                alt="Door in flower field"
                fill
                sizes="300px"
                className="object-cover object-top"
              />
            </div>

            {/* Overlapping Cutouts */}
            <div className="relative z-10 w-full h-full flex items-end justify-center">
              <div className="absolute left-[-5%] bottom-2 w-[48%] aspect-square">
                <Image
                  src="/images/persona-spiderman-clean.png"
                  alt="Spider-Man mask pose"
                  fill
                  sizes="200px"
                  className="object-contain object-bottom"
                />
              </div>
              <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[52%] aspect-square z-20">
                <Image
                  src="/images/persona-thinking-clean.png"
                  alt="Thinking pose"
                  fill
                  sizes="220px"
                  className="object-contain object-bottom"
                />
              </div>
              <div className="absolute right-[-5%] bottom-3 w-[46%] aspect-square z-10">
                <Image
                  src="/images/persona-standing-clean.png"
                  alt="Standing pose"
                  fill
                  sizes="200px"
                  className="object-contain object-bottom"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white via-white/80 to-transparent z-30" />
            </div>
          </div>

          {/* Identity & Capabilities */}
          <div className="space-y-6 pt-2">
            <div className="border-l-2 border-[#660b2d] pl-4">
              <p className="text-[14px] sm:text-[15px] font-medium leading-[1.35] text-[#111116]/85">
                I believe designing isn&apos;t actual design... It should be fitted to the actual space that you felt presented and get quick attention.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px] font-semibold uppercase tracking-wider text-[#111116]">
              <div className="p-2.5 bg-[#f8f8f8] border border-black/5">OBSESSED DETAILING</div>
              <div className="p-2.5 bg-[#f8f8f8] border border-black/5">WEB PRODUCTS</div>
              <div className="p-2.5 bg-[#f8f8f8] border border-black/5">SAAS PLATFORMS</div>
              <div className="p-2.5 bg-[#f8f8f8] border border-black/5">E-COMMERCE</div>
              <div className="p-2.5 bg-[#f8f8f8] border border-black/5 col-span-2">BRAND SYSTEMS</div>
            </div>

            <div className="pt-4 border-t border-black/10 flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase font-semibold text-[#111116]/60">2026 · HYDERABAD</div>
                <div className="font-peristiwa text-[30px] text-[#660b2d]">nagaruthwik</div>
              </div>
              <div className="text-right text-[11px] font-semibold text-[#660b2d] uppercase">
                AVAILABLE FOR WORKS
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
