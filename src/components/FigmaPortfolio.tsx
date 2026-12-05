"use client";

import { useState } from "react";
import Image from "next/image";
import { PROJECTS_DATA, type ProjectItem } from "@/content/projects";
import CaseModal from "./CaseModal";

export default function FigmaPortfolio() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("hello@nagaruthwik.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const projectCards = [
    {
      id: "netha-silks",
      title: "Netha silks & Co",
      year: "2025",
      image: "/images/work/clients/maera-dash.jpg",
      projectData: PROJECTS_DATA[4] || PROJECTS_DATA[0],
    },
    {
      id: "jeeva-hospital",
      title: "Jeeva hospital",
      fullTitle: "Jeeva multispeciality hospital",
      year: "2026",
      image: "/images/work/clients/maera-cal.jpg",
      projectData: PROJECTS_DATA[2] || PROJECTS_DATA[0],
    },
    {
      id: "okasa-interiors",
      title: "Okasa interiors",
      year: "2026",
      image: "/images/work/okasa-card.jpg",
      projectData: PROJECTS_DATA[1] || PROJECTS_DATA[0],
    },
    {
      id: "maera-makeover",
      title: "Maera Makeover",
      year: "2026",
      image: "/images/work/clients/maera-bill.jpg",
      projectData: PROJECTS_DATA[0],
    },
    {
      id: "one-prime-studio",
      title: "One Prime Studio",
      year: "2026",
      image: "/images/editorial-spread-combined.jpg",
      projectData: PROJECTS_DATA[3] || PROJECTS_DATA[0],
    },
  ];

  return (
    <div className="min-h-screen bg-white text-black font-vanga select-text antialiased">
      <div className="max-w-[1512px] mx-auto px-5 sm:px-8 md:px-12 lg:px-14 pt-8 pb-32">

        {/* ────────────────────────────────────────────────────────── */}
        {/* 1. TOP HEADER & NAVIGATION */}
        {/* ────────────────────────────────────────────────────────── */}
        <header className="relative flex flex-col md:flex-row justify-between items-start pt-3 pb-4 border-b border-black/5">
          
          {/* Left Title: Massive Display "nagaruthwik" */}
          <div className="min-w-0 pr-4">
            <h1 className="font-vanga font-bold text-[clamp(44px,8.5vw,155px)] leading-[0.9] tracking-[-0.05em] uppercase text-black select-none">
              nagaruthwik
            </h1>
            
            {/* Tagline right below the name */}
            <div className="pt-2 sm:pt-3">
              <span className="font-vanga font-semibold text-[16px] sm:text-[19px] md:text-[21px] tracking-[-0.03em] uppercase text-black">
                one prime founder
              </span>
            </div>
          </div>

          {/* Right Navigation Links: About / Work / Connect */}
          <nav className="mt-5 md:mt-2 flex md:flex-col items-start gap-5 md:gap-2 text-[17px] sm:text-[20px] md:text-[22px] font-vanga font-semibold tracking-[-0.04em] uppercase text-black shrink-0">
            <a href="#about" className="hover:opacity-50 transition-opacity">
              About
            </a>
            <a href="#projects" className="hover:opacity-50 transition-opacity">
              Work
            </a>
            <a href="#contact" className="hover:opacity-50 transition-opacity">
              Connect
            </a>
          </nav>
        </header>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 2. METADATA ROW & HERO COMPOSITION WITH SUNGLASSES PORTRAIT */}
        {/* ────────────────────────────────────────────────────────── */}
        <section className="relative pt-10 md:pt-16 pb-16 md:pb-24">
          
          {/* Metadata Block (Dedicated to Story Driven / Purposeful 2026-2027) */}
          <div className="grid grid-cols-2 md:grid-cols-12 gap-6 text-[17px] sm:text-[20px] md:text-[22px] font-vanga font-semibold tracking-[-0.04em] uppercase text-black pb-10 md:pb-14">
            <div className="md:col-start-7 md:col-span-3 space-y-0.5">
              <div>Dedicated To</div>
              <div className="text-gray-500 font-medium">Story Driven</div>
            </div>
            <div className="md:col-start-10 md:col-span-3 space-y-0.5">
              <div>Purposeful</div>
              <div className="text-gray-500 font-medium">2026-2027</div>
            </div>
          </div>

          {/* Asymmetric Hero Grid with Portrait */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Left Flanking Labels */}
            <div className="md:col-span-4 flex flex-col justify-between h-full space-y-8 md:space-y-20 pt-3">
              <div className="font-vanga font-medium text-[15px] sm:text-[16px] tracking-[-0.03em] uppercase text-black">
                Design With Brain
              </div>

              <div className="font-vanga font-medium text-[15px] sm:text-[16px] tracking-[-0.03em] uppercase text-black pl-6 sm:pl-12">
                Animate With Motions
              </div>
            </div>

            {/* Center-Right Portrait: Rectangle 1 (imgRectangle1.png) */}
            <div className="md:col-span-3 flex justify-center md:justify-start">
              <div className="relative w-[216px] h-[284px] bg-[#111116] overflow-hidden rounded-[2px] shadow-[0_15px_35px_-10px_rgba(0,0,0,0.18)]">
                <Image
                  src="/images/figma/imgRectangle1.png"
                  alt="Nagaruthwik Portrait"
                  fill
                  priority
                  sizes="216px"
                  className="object-cover object-top"
                />
              </div>
            </div>

            {/* Right Intro Narrative Block */}
            <div className="md:col-span-5 space-y-5 pt-1">
              <h2 className="font-vanga font-medium text-[22px] sm:text-[26px] md:text-[30px] leading-[1.12] tracking-[-0.04em] uppercase text-black">
                Hi Im ruthwik
                <br />
                a creative web designer and developer based in hyderabad
              </h2>

              <p className="font-vanga font-medium text-[17px] sm:text-[20px] md:text-[22px] leading-[1.18] tracking-[-0.04em] uppercase text-black/80">
                I Help For Brands Of Designing High Converting Websites And Software System.. Making The Business Never Let The Growth Down
              </p>
            </div>

          </div>
        </section>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 3. CENTER CUTOUT & MONUMENTAL WRAP STATEMENT */}
        {/* ────────────────────────────────────────────────────────── */}
        <section className="relative py-12 md:py-20 my-4 border-t border-black/5">
          
          {/* Integrated Wrap Layout: Laptop Cutout flanked by "I WAS" and "INDEPENDENTLY" */}
          <div className="max-w-[1240px] mx-auto text-center px-4">
            
            {/* Top Line with Cutout nested directly in the middle */}
            <div className="flex items-end justify-center gap-4 sm:gap-8 md:gap-12 pb-2">
              <span className="font-vanga font-semibold text-[clamp(28px,4.5vw,58px)] leading-none tracking-[-0.04em] uppercase text-black pb-4 sm:pb-8">
                I WAS
              </span>

              {/* Seated Thinking Cutout (imgRectangle8.png) */}
              <div className="relative w-[180px] sm:w-[220px] md:w-[260px] h-[240px] sm:h-[290px] md:h-[346px] filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.14)] shrink-0">
                <Image
                  src="/images/figma/imgRectangle8.png"
                  alt="Nagaruthwik Thinking with Laptop"
                  fill
                  sizes="260px"
                  className="object-contain object-bottom"
                />
              </div>

              <span className="font-vanga font-semibold text-[clamp(28px,4.5vw,58px)] leading-none tracking-[-0.04em] uppercase text-black pb-4 sm:pb-8">
                INDEPENDENTLY
              </span>
            </div>

            {/* Monumental Second and Third Lines */}
            <h2 className="font-vanga font-semibold text-[clamp(24px,3.8vw,52px)] leading-[1.08] tracking-[-0.04em] uppercase text-black mt-2">
              WORKING IN WEB DESIGNING &amp; DEVELOPING SYNC 2025... I HELPED FOR MORE THAN 6+ BRANDS THEY STANDING OUT REALLY WELL
            </h2>

          </div>

        </section>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 4. RIGHT-ALIGNED EDITORIAL NARRATIVE & "MORE ABOUT ME" */}
        {/* ────────────────────────────────────────────────────────── */}
        <section id="about" className="relative py-16 md:py-24 border-t border-black/10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            <div className="hidden md:block md:col-span-5" />

            {/* Right Column: Editorial Paragraphs */}
            <div className="md:col-span-7 space-y-10 sm:space-y-12">
              
              <p className="font-vanga font-medium text-[20px] sm:text-[26px] md:text-[30px] leading-[1.14] tracking-[-0.04em] uppercase text-black">
                He turns designs into working websites, exploring how motion and animation shape the experience. He refines the timing, transitions, and interactions in code, with attention to how the site feels and performs.
              </p>

              <p className="font-vanga font-medium text-[20px] sm:text-[26px] md:text-[30px] leading-[1.14] tracking-[-0.04em] uppercase text-black">
                I create experience through code and creative technology, exploring what a website can be and how it should feel.
              </p>

              <p className="font-vanga font-medium text-[20px] sm:text-[26px] md:text-[30px] leading-[1.14] tracking-[-0.04em] uppercase text-black">
                I was independently working in web designing &amp; developing sync 2025... I helped for more than 6+ brands they standing out really well.
              </p>

              {/* "MORE ABOUT ME" with SVG Underline */}
              <div className="pt-4 flex justify-end">
                <a
                  href="#contact"
                  className="inline-flex flex-col items-start group cursor-pointer"
                >
                  <span className="font-vanga font-semibold text-[22px] sm:text-[26px] md:text-[30px] tracking-[-0.04em] uppercase text-black group-hover:opacity-60 transition-opacity">
                    more about me
                  </span>
                  <div className="relative w-full h-[3px] mt-1">
                    <Image
                      src="/images/figma/imgLine12.svg"
                      alt=""
                      fill
                      className="object-contain object-left"
                    />
                  </div>
                </a>
              </div>

            </div>

          </div>
        </section>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 5. SERVICES SECTION */}
        {/* ────────────────────────────────────────────────────────── */}
        <section id="services" className="relative py-16 md:py-24 border-t border-black/10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Heading */}
            <div className="md:col-span-5">
              <h2 className="font-vanga font-bold text-[clamp(36px,5.5vw,64px)] leading-[0.95] tracking-[-0.045em] uppercase text-black">
                Services
              </h2>
              <div className="font-vanga font-medium text-[18px] sm:text-[24px] md:text-[30px] tracking-[-0.04em] uppercase text-gray-500 mt-1">
                I can provide
              </div>
            </div>

            {/* Right Column: Capabilities Stack */}
            <div className="md:col-span-7 space-y-7">
              
              <div className="font-vanga font-medium text-[17px] sm:text-[20px] md:text-[22px] leading-[1.15] tracking-[-0.04em] uppercase text-gray-600">
                I create experience through code and creative technology
              </div>

              <div className="space-y-2 sm:space-y-3 font-vanga font-semibold text-[22px] sm:text-[26px] md:text-[30px] leading-[1.18] tracking-[-0.04em] uppercase text-black">
                <div className="hover:pl-2 transition-all cursor-default">CUSTOM UI/UX</div>
                <div className="hover:pl-2 transition-all cursor-default">CUSTOM WEBSITES</div>
                <div className="hover:pl-2 transition-all cursor-default">ECOMMERCE &amp; SHOPIFY</div>
                <div className="hover:pl-2 transition-all cursor-default">CUSTOM CRM ARCHITECTURE</div>
                <div className="hover:pl-2 transition-all cursor-default">ENTERPRISE ERP SYSTEMS</div>
              </div>

            </div>

          </div>
        </section>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 6. PROJECTS SECTION (HORIZONTAL 5-CARD SHOWCASE) */}
        {/* ────────────────────────────────────────────────────────── */}
        <section id="projects" className="relative py-16 md:py-24 border-t border-black/10">
          
          <h2 className="font-vanga font-bold text-[clamp(36px,5.5vw,64px)] leading-[0.95] tracking-[-0.045em] uppercase text-black mb-8 md:mb-12">
            Projects
          </h2>

          {/* 5 Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
            {projectCards.map((card) => (
              <div
                key={card.id}
                onClick={() => setSelectedProject(card.projectData)}
                className="group cursor-pointer flex flex-col space-y-2.5"
              >
                {/* Card Thumbnail */}
                <div className="relative aspect-[250/350] bg-[#ebebeb] rounded-[2px] overflow-hidden border border-black/10 shadow-sm transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:shadow-md">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover object-center grayscale contrast-110 group-hover:grayscale-0 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                </div>

                {/* Card Title & Year */}
                <div className="flex items-baseline justify-between font-vanga font-semibold text-[13.5px] sm:text-[14.5px] tracking-[-0.03em] uppercase text-black gap-2">
                  <span className="truncate underline-offset-4 group-hover:underline" title={card.fullTitle || card.title}>
                    {card.title}
                  </span>
                  <span className="text-gray-400 font-medium shrink-0">
                    {card.year}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </section>

        {/* ────────────────────────────────────────────────────────── */}
        {/* 7. CONTACT / "LET ME SAY HEY" SECTION */}
        {/* ────────────────────────────────────────────────────────── */}
        <footer id="contact" className="relative pt-16 md:pt-24 pb-12 border-t border-black/10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Left Statement */}
            <div className="md:col-span-5 space-y-1">
              <div className="font-vanga font-semibold text-[20px] sm:text-[24px] tracking-[-0.04em] uppercase text-black">
                Let me
              </div>
              <div className="font-vanga font-bold text-[32px] sm:text-[40px] tracking-[-0.04em] uppercase text-black">
                Say
              </div>
              <div className="font-vanga font-bold text-[48px] sm:text-[58px] tracking-[-0.05em] uppercase text-black leading-none pb-4">
                Hey
              </div>

              <div className="pt-6 font-vanga font-semibold text-[17px] sm:text-[19px] tracking-[-0.04em] uppercase text-black">
                Nagaruthwik on paper
              </div>
              <p className="font-vanga font-medium text-[14px] sm:text-[15.5px] leading-[1.3] tracking-[-0.03em] text-gray-700 max-w-[320px] pt-1">
                Creative developer built on one belief: what you approve is what ships. I take ideas from a rough sketch to a site that feels expensive, and stay until it does.
              </p>
            </div>

            {/* Right Detailed Narrative & Direct Connect */}
            <div className="md:col-span-7 space-y-8">
              
              <p className="font-vanga font-medium text-[22px] sm:text-[26px] md:text-[30px] leading-[1.15] tracking-[-0.04em] text-black">
                I’m Nagaruthwik a creative developer, founder of One Prime Studio, based in Hyderabad, Telangana. I take ideas from a rough sketch to a site that feels expensive, and stay until it does.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 text-[18px] sm:text-[22px] font-vanga font-medium leading-[1.2] tracking-[-0.03em] text-black">
                <div>
                  He turns designs into working websites, exploring how motion and animation shape the experience. He refines the timing, transitions, and interactions in code, with attention to how the site feels and performs.
                </div>
                <div>
                  I create websites and digital products that look great and work well. I improve existing products, solve problems, and make every page clear, useful, and easy to use.
                </div>
              </div>

              {/* Direct Email Action Button */}
              <div className="pt-8 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  onClick={handleCopyEmail}
                  className={`font-vanga font-bold text-[20px] sm:text-[24px] uppercase tracking-[-0.04em] border-b-2 pb-1 transition-all cursor-pointer inline-flex items-center gap-2 ${
                    copied
                      ? "text-emerald-700 border-emerald-700 bg-emerald-50 px-3 py-1 rounded-[2px]"
                      : "text-black border-black hover:opacity-60"
                  }`}
                >
                  <span>{copied ? "✓ EMAIL COPIED" : "HELLO@NAGARUTHWIK.COM"}</span>
                </button>

                <div className="font-vanga font-medium text-[13px] text-gray-400">
                  © 2026 M. NAGARUTHWIK · HYDERABAD, INDIA
                </div>
              </div>

            </div>

          </div>
        </footer>

      </div>

      {/* Interactive Case Study Modal */}
      <CaseModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

    </div>
  );
}
