"use client";

import { useState } from "react";
import Image from "next/image";
import PortfolioHero from "./PortfolioHero";
import DreamcorePosterSpread from "./DreamcorePosterSpread";
import EditorialSpread from "./EditorialSpread";
import { PROJECTS_DATA, type ProjectItem } from "@/content/projects";
import { PROFILE_DATA } from "@/content/profile";
import CaseModal from "./CaseModal";

export default function VangaEditorialPortfolio() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("hello@nagaruthwik.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="min-h-screen bg-white text-black font-vanga select-text antialiased">
      
      {/* ────────────────────────────────────────────────────────── */}
      {/* 1. SIGNATURE HERO: SUNGLASSES PORTRAIT + SCRIPT "NAGARUTHWIK" */}
      {/* ────────────────────────────────────────────────────────── */}
      <PortfolioHero />

      {/* ────────────────────────────────────────────────────────── */}
      {/* 2. THE EDITORIAL POSTER SPREAD ("MEET THE DESIGNER & DEVELOPER") */}
      {/* ────────────────────────────────────────────────────────── */}
      <DreamcorePosterSpread />

      {/* ────────────────────────────────────────────────────────── */}
      {/* 3. IN-DEPTH EDITORIAL DOSSIER: THE THREE PERSONAS */}
      {/* ────────────────────────────────────────────────────────── */}
      <EditorialSpread />

      {/* ────────────────────────────────────────────────────────── */}
      {/* 4. ABOUT SECTION (EXACT 2-COLUMN SURYA ADITYA COMPOSITION) */}
      {/* ────────────────────────────────────────────────────────── */}
      <section id="about" className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-12 md:py-20 border-t border-black/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-vanga font-semibold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              ABOUT:
            </span>
          </div>

          {/* Right Column Body Text Blocks */}
          <div className="md:col-span-9 space-y-6 sm:space-y-7 font-vanga font-semibold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            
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
                className="inline-block border-b-2 border-black pb-0.5 hover:opacity-60 transition-opacity cursor-pointer font-semibold text-[16px] sm:text-[18px] md:text-[20px]"
              >
                HELLO@NAGARUTHWIK.COM
              </button>
              {copied && (
                <span className="ml-3 text-[12px] uppercase font-semibold text-gray-500">
                  (COPIED TO CLIPBOARD)
                </span>
              )}
            </div>

          </div>

        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 5. MONUMENTAL MONOCHROME PHOTOGRAPHIC BREAKER */}
      {/* ────────────────────────────────────────────────────────── */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-8 md:py-14">
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-[21/11] bg-black overflow-hidden grayscale contrast-125 border border-black/15 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)]">
          <Image
            src="/images/nagaruthwik.png"
            alt="M. Nagaruthwik — Cinematic Monochrome Silhouette"
            fill
            sizes="(min-width: 1280px) 1240px, 100vw"
            className="object-cover object-[center_35%]"
          />
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 6. SELECTED WORKS (EDITORIAL RECOGNITIONS DIRECTORY) */}
      {/* ────────────────────────────────────────────────────────── */}
      <section id="works" className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-12 md:py-20 border-t border-black/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-vanga font-semibold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              SELECTED WORKS:
            </span>
          </div>

          {/* Right Column Project List */}
          <div className="md:col-span-9 divide-y divide-black/10 font-vanga font-semibold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            
            {PROJECTS_DATA.map((proj) => (
              <div
                key={proj.id}
                onClick={() => setSelectedProject(proj)}
                className="py-4 md:py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 group cursor-pointer hover:opacity-65 transition-opacity"
              >
                <div>
                  <span className="font-medium text-gray-500 mr-3">[{proj.number}]</span>
                  <span className="underline-offset-4 group-hover:underline">{proj.title}</span>
                  <span className="hidden sm:inline font-medium text-gray-500 ml-2.5">— {proj.subtitle}</span>
                </div>
                <div className="font-medium text-gray-500 sm:text-right shrink-0 text-[13px] sm:text-[15px]">
                  {proj.category} · {proj.year}
                </div>
              </div>
            ))}

          </div>

        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 7. RECOGNITIONS & METRICS (EXACT SURYA ADITYA STYLE) */}
      {/* ────────────────────────────────────────────────────────── */}
      <section id="recognitions" className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 py-12 md:py-20 border-t border-black/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-vanga font-semibold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              RECOGNITIONS:
            </span>
          </div>

          {/* Right Column Metrics Stack */}
          <div className="md:col-span-9 space-y-1.5 font-vanga font-semibold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            <div>14× PRODUCTION PLATFORMS DEPLOYED GLOBALLY</div>
            <div>60 FPS HARDWARE-ACCELERATED GSAP MOTION ARCHITECTURE</div>
            <div>0% HANDOFF LOSS (FIGMA ARCHITECT TO TERMINAL OPERATOR)</div>
            <div>100% CLIENT RETENTION &amp; SHIP-AND-STAY PROTOCOL</div>
            <div>FEATURED IN MODERN CREATIVE DIRECTORIES &amp; AWWWARDS NOMINEES</div>
            <div className="pt-3 text-[#660b2d] font-semibold text-[16px] sm:text-[18px]">
              &ldquo;SOLLU CHEPPADANIKI KADHU, SOLLUTION IVVADANIKI VACHA BRO&rdquo;
            </div>
          </div>

        </div>
      </section>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 8. CONTACT & SOCIALS SECTION (EXACT SURYA ADITYA FOOTER) */}
      {/* ────────────────────────────────────────────────────────── */}
      <footer id="contact" className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-12 pt-12 pb-20 md:pb-32 border-t border-black/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-y-4 md:gap-x-8 items-start">
          
          {/* Left Column Label */}
          <div className="md:col-span-3">
            <span className="font-vanga font-semibold text-[13px] md:text-[14px] uppercase tracking-tight text-black">
              CONTACT:
            </span>
          </div>

          {/* Right Column Links & Email */}
          <div className="md:col-span-9 space-y-3 font-vanga font-semibold text-[15px] sm:text-[17px] md:text-[18.5px] leading-[1.3] md:leading-[1.28] tracking-[-0.025em] uppercase text-black">
            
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
                className="underline underline-offset-4 hover:opacity-60 transition-opacity cursor-pointer font-semibold text-[#660b2d]"
              >
                HELLO@NAGARUTHWIK.COM
              </button>
            </div>

            <div className="pt-6 font-medium text-[12px] md:text-[13px] text-gray-400 tracking-normal">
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
