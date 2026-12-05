"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PROFILE_DATA } from "@/content/profile";
import AboutDrawer from "./AboutDrawer";
import NoiseOverlay from "./NoiseOverlay";
import PinnedStage from "./PinnedStage";
import Preloader from "./Preloader";
import Hero from "./Hero";
import ApproachSection from "./ApproachSection";
import CapabilitiesSection from "./CapabilitiesSection";
import HandbillFooter from "./HandbillFooter";
import ProjectsSection from "./ProjectsSection";
import { ArrowIcon } from "./ArrowIcon";
import { GRID_CONTAINER, GRID_TRACKS } from "@/lib/grid";

export default function HeroPortfolio() {
  const [aboutDrawerOpen, setAboutDrawerOpen] = useState(false);
  const [istTime, setIstTime] = useState("--:--:--");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    });
    const tick = () => setIstTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent text-black font-vanga select-text antialiased selection:bg-[#d92626] selection:text-white">
      {/* Studio Grid Preloader with Staggered Bouncy Dot Sequence */}
      <Preloader />

      {/* Global Pinned Three.js Blurred Portrait & SVG Icon Shader Stage */}
      <PinnedStage />

      {/* Subtle 35mm film grain */}
      <NoiseOverlay intensity={0.012} fps={24} />

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* 1. HERO SECTION (12-COL DESKTOP / 8-COL MOBILE)                  */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <Hero onOpenAbout={() => setAboutDrawerOpen(true)} />

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* 1.5 APPROACH & PHILOSOPHY SECTION (UNDER HERO)                   */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <ApproachSection />

      <CapabilitiesSection />

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* 2. ABOUT & PRACTICE SECTION                                      */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <section
        id="about"
        className="relative z-20 bg-transparent pt-16 md:pt-24 pb-16 md:pb-24 border-t border-black/10"
      >
        <div className={GRID_CONTAINER}>
          {/* Section Marker Bar */}
          <div className={`${GRID_TRACKS} items-baseline pb-8 md:pb-12`}>
            <div className="col-span-4 md:col-span-3 flex items-center gap-2 text-[14px] md:text-[16px] font-medium tracking-[-0.03em]">
              <span className="inline-block w-[0.60em] h-[0.60em] rounded-full bg-black shrink-0" />
              <span>about · 01</span>
            </div>
            <div className="col-span-4 md:col-start-10 md:col-span-3 text-right text-[10px] md:text-[14px] font-light tracking-[-0.02em] text-black/60 tabular-nums">
              Hyderabad · {istTime} IST
            </div>
          </div>

          {/* Main About 12-Col / 8-Col Composition */}
          <div className={`${GRID_TRACKS} gap-y-10 items-start`}>
            {/* Left Cutout Column (Cols 1-3 desktop, Cols 1-8 mobile) */}
            <div className="col-span-8 md:col-start-1 md:col-span-3 flex flex-col items-start">
              <div className="relative w-full max-w-[260px] aspect-[3/4] overflow-hidden bg-transparent">
                <Image
                  src="/images/figma/imgRectangle8.png"
                  alt="Nagaruthwik working with laptop"
                  fill
                  sizes="(min-width: 768px) 24vw, 65vw"
                  className="object-contain object-bottom mix-blend-multiply"
                />
              </div>
              <div className="pt-3 text-[14px] md:text-[16px] font-medium leading-[1.08] tracking-[-0.03em] text-black">
                Independent since 2025
              </div>
              <div className="text-[10px] md:text-[14px] font-light leading-[1.1] tracking-[-0.02em] text-black/60">
                6+ brands shipped from sketch to live
              </div>
            </div>

            {/* Center Manifesto Column (Cols 4-9 desktop, Cols 1-8 mobile) */}
            <div className="col-span-8 md:col-start-4 md:col-span-6 flex flex-col gap-6">
              <h2 className="text-[36px] md:text-[48px] font-semibold leading-[0.92] tracking-[-0.05em] text-black">
                Same person in Figma. Same person in the terminal.
              </h2>

              <p className="text-[16px] md:text-[24px] font-medium leading-[1.08] tracking-[-0.04em] text-black">
                Design isn’t just decoration. It should fit the space and win attention fast. I care about the three hundred milliseconds after a click, timing, transitions, and systems logic shipped with zero handoff drift.
              </p>

              <p className="text-[14px] md:text-[16px] font-light leading-[1.18] tracking-[-0.03em] text-black/75">
                From multi-branch salon CRMs and hospital ERPs to motion-first brand sites, everything is engineered to feel calm, tactile, and unmistakably built by one hand.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  data-drawer-trigger="about"
                  onClick={() => setAboutDrawerOpen(true)}
                  className="group inline-flex items-center gap-2.5 bg-black text-white px-5 py-3 hover:bg-[#d92626] transition-colors duration-300 cursor-pointer text-[14px] md:text-[16px] font-medium tracking-[-0.03em]"
                >
                  <span className="inline-block w-[0.60em] h-[0.60em] rounded-full bg-white shrink-0" />
                  <span>open founder dossier</span>
                  <ArrowIcon direction="up-right" />
                </button>
              </div>
            </div>

            {/* Right Metrics Column (Cols 10-12 desktop, Cols 1-8 mobile) */}
            <div className="col-span-8 md:col-start-10 md:col-span-3 grid grid-cols-2 md:grid-cols-1 gap-x-2 gap-y-5 md:gap-y-6 border-t md:border-t-0 md:border-l border-black/10 md:pl-5 pt-6 md:pt-0">
              {PROFILE_DATA.metrics.map((metric) => (
                <div key={metric.label} className="space-y-0.5">
                  <div className="text-[16px] md:text-[24px] font-semibold leading-none tracking-[-0.04em] text-black">
                    {metric.value}
                  </div>
                  <div className="text-[14px] md:text-[16px] font-medium leading-[1.1] tracking-[-0.03em] text-black">
                    {metric.label}
                  </div>
                  <div className="text-[10px] md:text-[14px] font-light leading-[1.1] tracking-[-0.02em] text-black/60">
                    {metric.note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* 4. SELECTED WORK / PROJECTS SECTION (APPROACH + CAPABILITIES)    */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <ProjectsSection />

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* 5. TRANSPARENT HANDBILL FOOTER                                   */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <HandbillFooter />

      {/* Founder About Slide-Over Drawer */}
      <AboutDrawer
        isOpen={aboutDrawerOpen}
        onClose={() => setAboutDrawerOpen(false)}
      />
    </div>
  );
}
