"use client";

import { useState } from "react";
import Image from "next/image";
import { PROJECTS_DATA, type ProjectItem } from "@/content/projects";
import { PROFILE_DATA } from "@/content/profile";
import CaseModal from "./CaseModal";

export default function SuryaAdityaPortfolio() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("hello@nagaruthwik.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="min-h-screen bg-white text-black font-plakat select-text antialiased">
      
      {/* ────────────────────────────────────────────────────────── */}
      {/* 1. TOP METALLIC / CHROME MONOGRAM EMBLEM */}
      {/* ────────────────────────────────────────────────────────── */}
      <header className="pt-12 sm:pt-16 pb-8 md:pb-12 flex justify-center">
        <div
          className="relative group cursor-pointer"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          title="Back to top"
        >
          {/* Geometric 3D Chrome NR Logo */}
          <svg
            className="w-20 sm:w-24 md:w-28 h-auto drop-shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-transform duration-300 group-hover:scale-105"
            viewBox="0 0 160 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="chromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1a1a1a" />
                <stop offset="25%" stopColor="#8a8a8a" />
                <stop offset="45%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#111111" />
                <stop offset="75%" stopColor="#cccccc" />
                <stop offset="100%" stopColor="#222222" />
              </linearGradient>
              <linearGradient id="bevelGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#000000" />
                <stop offset="50%" stopColor="#777777" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>

            {/* Letter N */}
            <path
              d="M 15 15 L 42 15 L 42 34 L 56 15 L 75 15 L 75 65 L 48 65 L 48 46 L 34 65 L 15 65 Z"
              fill="url(#chromeGrad)"
              stroke="url(#bevelGrad)"
              strokeWidth="2.5"
            />

            {/* Letter R */}
            <path
              d="M 85 15 L 124 15 C 138 15 145 22 145 34 C 145 44 138 49 126 51 L 145 65 L 118 65 L 105 53 L 105 65 L 85 65 Z M 105 31 L 118 31 C 124 31 127 33 127 36 C 127 39 124 41 118 41 L 105 41 Z"
              fill="url(#chromeGrad)"
              stroke="url(#bevelGrad)"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </header>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 2. THE SIGNATURE INTRO HERO: TEXT FLANKING CENTER PORTRAIT */}
      {/* ────────────────────────────────────────────────────────── */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 pt-4 pb-14 md:pb-20">
        
        {/* Desktop / Tablet: Integrated 3-Column Composition */}
        <div className="hidden md:grid grid-cols-12 gap-x-6 items-center">
          
          {/* Left Flanking Text (Cols 1–5) */}
          <div className="col-span-5 text-right font-bold text-[clamp(20px,2.4vw,33px)] leading-[1.08] tracking-[-0.03em] uppercase">
            <div>NAGARUTHWIK IS</div>
            <div>BORN IN HYDERABAD, INDIA,</div>
          </div>

          {/* Center Vertical Portrait (Cols 6–7) */}
          <div className="col-span-2 flex justify-center">
            <div className="relative w-[180px] lg:w-[210px] aspect-[3/4] overflow-hidden bg-black grayscale contrast-125 border border-black/10 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.18)]">
              <Image
                src="/images/figma/imgRectangle1.png"
                alt="Nagaruthwik Portrait"
                fill
                priority
                sizes="210px"
                className="object-cover object-top"
              />
            </div>
          </div>

          {/* Right Flanking Text (Cols 8–12) */}
          <div className="col-span-5 text-left font-bold text-[clamp(20px,2.4vw,33px)] leading-[1.08] tracking-[-0.03em] uppercase">
            <div>A CREATIVE DEVELOPER</div>
            <div>WHO HAS BEEN WORKING</div>
          </div>

          {/* Full-Width Bottom Line (Spanning across all 12 columns directly below) */}
          <div className="col-span-12 text-center pt-5 lg:pt-6 font-bold text-[clamp(19px,2.4vw,33px)] leading-[1.08] tracking-[-0.03em] uppercase">
            INDEPENDENTLY IN CREATIVE DEVELOPMENT &amp; FULL-STACK SYSTEMS SINCE 2023.
          </div>
        </div>

        {/* Mobile Composition */}
        <div className="md:hidden flex flex-col items-center text-center space-y-5">
          <div className="relative w-[170px] aspect-[3/4] overflow-hidden bg-black grayscale contrast-125 border border-black/10 shadow-lg">
            <Image
              src="/images/figma/imgRectangle1.png"
              alt="Nagaruthwik Portrait"
              fill
              priority
              sizes="170px"
              className="object-cover object-top"
            />
          </div>
          <h1 className="font-bold text-[22px] sm:text-[26px] leading-[1.12] tracking-[-0.03em] uppercase">
            NAGARUTHWIK IS A CREATIVE DEVELOPER BORN IN HYDERABAD, INDIA, WHO HAS BEEN WORKING INDEPENDENTLY IN CREATIVE DEVELOPMENT &amp; FULL-STACK SYSTEMS SINCE 2023.
          </h1>
        </div>

      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 3. ABOUT SECTION (EXACT 2-COLUMN SURYA ADITYA COMPOSITION) */}
      {/* ────────────────────────────────────────────────────────── */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-10 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-bold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              ABOUT:
            </span>
          </div>

          {/* Right Column Body Text Blocks */}
          <div className="md:col-span-9 space-y-6 sm:space-y-7 font-bold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            
            <p>
              HE TURNS DESIGNS INTO WORKING WEBSITES, EXPLORING HOW MOTION AND VISCERAL PHYSICS SHAPE THE DIGITAL EXPERIENCE. HE REFINES THE TIMING, TRANSITIONS, AND INTERACTIONS IN CODE, WITH ATTENTION TO HOW THE SITE FEELS AND PERFORMS.
            </p>

            <p>
              HE WORKS WITH FOUNDERS, DIRECTORS, AND ENTERPRISE TEAMS AROUND THE WORLD. HIS WORK COVERS MISSION-CRITICAL HOSPITAL ERP SYSTEMS, LUXURY SALON AND ACADEMY CRMS, SPATIAL ARCHITECTURAL EXHIBITIONS, AND HIGH-CONCURRENCY HEADLESS E-COMMERCE.
            </p>

            <p>
              NAGARUTHWIK IS COMMITTED TO A SINGLE-OPERATOR STANDARD: SAME PERSON IN FIGMA, SAME PERSON IN THE TERMINAL. NO HANDOFF LOSS, NO BROKEN PROMISES, AND NO UNFINISHED CODEBASES.
            </p>

            <p>
              RUTHWIK IS OPEN TO WORKING WITH BRANDS, STUDIOS, ARTISTS, AND PEOPLE WITH AN IDEA TO EXPLORE. IT CAN START WITH A CLEAR DIRECTION, A ROUGH SKETCH, OR A DIRECT QUESTION. IF YOU HAVE SOMETHING IN MIND, GET IN TOUCH:
            </p>

            <div className="pt-1">
              <button
                onClick={handleCopyEmail}
                className="inline-block border-b-2 border-black pb-0.5 hover:opacity-60 transition-opacity cursor-pointer font-bold text-[16px] sm:text-[18px] md:text-[20px]"
              >
                {copied ? "✓ COPIED HELLO@NAGARUTHWIK.COM" : "HELLO@NAGARUTHWIK.COM"}
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 4. MONUMENTAL MONOCHROME PHOTOGRAPHIC BREAKER */}
      {/* ────────────────────────────────────────────────────────── */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-8 md:py-14">
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-[21/11] bg-black overflow-hidden grayscale contrast-125 border border-black/15 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)]">
          <Image
            src="/images/figma/imgRectangle1.png"
            alt="M. Nagaruthwik — Cinematic Monochrome Silhouette"
            fill
            sizes="(min-width: 1280px) 1240px, 100vw"
            className="object-cover object-[center_35%]"
          />
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 5. SELECTED WORKS (EDITORIAL RECOGNITIONS DIRECTORY) */}
      {/* ────────────────────────────────────────────────────────── */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-10 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-bold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              SELECTED WORKS:
            </span>
          </div>

          {/* Right Column Project List */}
          <div className="md:col-span-9 divide-y divide-black/10 font-bold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            
            {PROJECTS_DATA.map((proj) => (
              <div
                key={proj.id}
                onClick={() => setSelectedProject(proj)}
                className="py-4 md:py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 group cursor-pointer hover:opacity-65 transition-opacity"
              >
                <div>
                  <span className="font-normal text-gray-500 mr-3">[{proj.number}]</span>
                  <span className="underline-offset-4 group-hover:underline">{proj.title}</span>
                  <span className="hidden sm:inline font-normal text-gray-500 ml-2.5">— {proj.subtitle}</span>
                </div>
                <div className="font-normal text-gray-500 sm:text-right shrink-0 text-[13px] sm:text-[15px]">
                  {proj.category} · {proj.year}
                </div>
              </div>
            ))}

          </div>

        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 6. RECOGNITIONS & METRICS (EXACT SURYA ADITYA STYLE) */}
      {/* ────────────────────────────────────────────────────────── */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-10 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-bold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              RECOGNITIONS:
            </span>
          </div>

          {/* Right Column Metrics Stack */}
          <div className="md:col-span-9 space-y-1.5 font-bold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            <div>14× PRODUCTION PLATFORMS DEPLOYED GLOBALLY</div>
            <div>60 FPS HARDWARE-ACCELERATED GSAP MOTION ARCHITECTURE</div>
            <div>0% HANDOFF LOSS (FIGMA ARCHITECT TO TERMINAL OPERATOR)</div>
            <div>100% CLIENT RETENTION &amp; SHIP-AND-STAY PROTOCOL</div>
            <div>FEATURED IN MODERN CREATIVE DIRECTORIES &amp; AWWWARDS NOMINEES</div>
            <div className="pt-2 text-gray-700 font-normal">
              &ldquo;SOLLU CHEPPADANIKI KADHU, SOLLUTION IVVADANIKI VACHA BRO&rdquo;
            </div>
          </div>

        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 7. CONTACT & SOCIALS SECTION (EXACT SURYA ADITYA FOOTER) */}
      {/* ────────────────────────────────────────────────────────── */}
      <footer className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 pt-10 pb-20 md:pb-32">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start border-t border-black/10 pt-10">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-bold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              CONTACT:
            </span>
          </div>

          {/* Right Column Links & Email */}
          <div className="md:col-span-9 space-y-3 font-bold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            
            <div className="flex flex-wrap gap-x-2 items-center">
              <a
                href={PROFILE_DATA.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:opacity-60 transition-opacity"
              >
                INSTAGRAM
              </a>
              <span className="text-gray-400">/</span>
              <a
                href={PROFILE_DATA.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:opacity-60 transition-opacity"
              >
                LINKEDIN
              </a>
              <span className="text-gray-400">/</span>
              <a
                href={PROFILE_DATA.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:opacity-60 transition-opacity"
              >
                GITHUB
              </a>
              <span className="text-gray-400">/</span>
              <a
                href={PROFILE_DATA.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:opacity-60 transition-opacity"
              >
                TWITTER
              </a>
            </div>

            <div>
              <button
                onClick={handleCopyEmail}
                className="underline underline-offset-4 hover:opacity-60 transition-opacity cursor-pointer font-bold"
              >
                {copied ? "✓ COPIED HELLO@NAGARUTHWIK.COM" : "HELLO@NAGARUTHWIK.COM"}
              </button>
            </div>

            <div className="pt-6 font-normal text-[12px] md:text-[13px] text-gray-400 tracking-normal">
              © 2026 M. NAGARUTHWIK · HYDERABAD, INDIA · ALL RIGHTS RESERVED.
            </div>

          </div>

        </div>
      </footer>

      {/* Interactive Case Study Modal for Project Details */}
      <CaseModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

    </div>
  );
}
