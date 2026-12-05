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
