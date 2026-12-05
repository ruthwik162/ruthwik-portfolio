"use client";

import { useRef } from "react";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Head from "@/components/sections/Head";
import HeroGrid from "@/components/sections/HeroGrid";
import HeroPrime from "@/components/sections/HeroPrime";
import Poster from "@/components/sections/Poster";
import Process from "@/components/sections/Process";
import Rules from "@/components/sections/Rules";
import Where from "@/components/sections/Where";
import RecentWork from "@/components/sections/RecentWork";
import { gooHeadings } from "@/lib/goo";
import { ONCE, PRIME, ensureSmoother, gsap, hoverScramble, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import AboutClient from "./sections/AboutClient";

/*
 * The whole page, top to bottom. The motion every section shares is set up here, once: headings marked
 * data-goo firm up out of blobs as they arrive, data-reveal lines rise in, data-rule hairlines draw
 * themselves, and data-hover-scramble labels scramble when hovered. Sections with motion of their own
 * (the head, the process pin, the work index) set it up themselves.
 */
/** which opening to run: One Prime's hero language, the five-column test, or the catalogue hero (Head.tsx) */
const HERO: "prime" | "grid" | "catalogue" = "prime";

export default function Portfolio() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ensureSmoother();
      const unScramble = hoverScramble(el);
      if (prefersReducedMotion()) return unScramble;
      gooHeadings(el);
      el.querySelectorAll<HTMLElement>("[data-reveal]").forEach((node) =>
        gsap.from(node, {
          y: 20,
          autoAlpha: 0,
          duration: 1,
          ease: PRIME,
          scrollTrigger: { trigger: node, start: "top 92%", ...ONCE },
        }),
      );
      el.querySelectorAll<HTMLElement>("[data-rule]").forEach((node) =>
        gsap.from(node, {
          scaleX: 0,
          transformOrigin: "0% 50%",
          duration: 1.4,
          ease: PRIME,
          scrollTrigger: { trigger: node, start: "top 94%", ...ONCE },
        }),
      );
      el.querySelectorAll<HTMLElement>("[data-rule-y]").forEach((node) =>
        gsap.from(node, {
          scaleY: 0,
          transformOrigin: "50% 0%",
          duration: 1.4,
          ease: PRIME,
          scrollTrigger: { trigger: node, start: "top 85%", ...ONCE },
        }),
      );
      return unScramble;
    },
    { scope: root },
  );

  return (
    <main ref={root}>
      {HERO === "prime" ? <HeroPrime /> : HERO === "grid" ? <HeroGrid /> : <Head />}

      <AboutClient />
      <About />

      <RecentWork />
      <Rules />
      <Where />
      <Contact />
    </main>
  );
}
