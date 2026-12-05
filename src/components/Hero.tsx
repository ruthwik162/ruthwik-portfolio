"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, ScrollTrigger, MASK_EASE } from "@/lib/gsap";
import { CustomEase } from "gsap/CustomEase";
import { GRID_CONTAINER, GRID_TRACKS } from "@/lib/grid";
import Text from "./GatedText";


if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  try {
    CustomEase.create("reveal.wipe", "M0,0 C0.4,0 0.2,1 1,1");
  } catch {
    // already registered
  }
}

/* Geometric circular dots matching the editorial layout */
function Dots({ count = 1, className = "" }: { count?: 1 | 2 | 3; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center gap-[0.16em] align-middle ${className}`}
    >
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="inline-block w-[0.62em] h-[0.62em] rounded-full bg-current shrink-0"
        />
      ))}
    </span>
  );
}

/* Masked wrapper for flex rows containing dots or interactive links, matching <Text variant="slideUp"> */
function WipeLine({ children }: { children: React.ReactNode }) {
  return (
    <span className="block overflow-hidden py-[0.06em] -my-[0.06em]">
      <span className="hero-wipe block will-change-transform">{children}</span>
    </span>
  );
}

/* Bullet navigation link with smooth scroll and crisp red hover state */
function NavBullet({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick?: () => void;
}) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      e.preventDefault();
      onClick();
      return;
    }
    if (href.startsWith("#")) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const w = window as unknown as { __lenis?: { scrollTo: (el: Element, opts?: object) => void } };
        if (w.__lenis?.scrollTo) {
          w.__lenis.scrollTo(target, { duration: 1.1 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className="group inline-flex items-center gap-[0.22em] text-black hover:text-[#d92626] transition-colors duration-300 whitespace-nowrap focus-visible:outline-none"
    >
      <span
        aria-hidden="true"
        className="inline-block w-[0.62em] h-[0.62em] rounded-full bg-current transition-transform duration-300 group-hover:scale-110 shrink-0"
      />
      <span className="inline-block font-semibold transition-transform duration-300 ease-out group-hover:translate-x-[3px]">
        {label}
      </span>
    </a>
  );
}

type HeroProps = {
  setAboutDrawerOpen?: (open: boolean) => void;
  onOpenAbout?: () => void;
};

export default function Hero({ setAboutDrawerOpen, onOpenAbout }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      const setupEntrance = () => {
        const root = rootRef.current;
        if (!root) return;

        const wipeLines = Array.from(root.querySelectorAll<HTMLElement>(".hero-wipe")).filter(
          (el) => el.getClientRects().length > 0
        );
        const portraitStages = Array.from(
          root.querySelectorAll<HTMLElement>(".hero-portrait-stage")
        ).filter((el) => el.getClientRects().length > 0);
        const portraitSettles = Array.from(
          root.querySelectorAll<HTMLElement>(".hero-portrait-settle")
        ).filter((el) => el.getClientRects().length > 0);

        if (wipeLines.length) {
          gsap.set(wipeLines, { y: "115%", willChange: "transform" });
        }
        if (portraitStages.length) {
          gsap.set(portraitStages, { clipPath: "inset(16% 12% 0% 12%)" });
        }
        if (portraitSettles.length) {
          gsap.set(portraitSettles, { scale: 1.1 });
        }

        let cancelled = false;
        let hasPlayed = false;

        const playEntrance = () => {
          if (cancelled || hasPlayed || !rootRef.current) return;
          hasPlayed = true;

          if (portraitStages.length) {
            gsap.to(portraitStages, {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.35,
              ease: MASK_EASE,
            });
          }

          if (portraitSettles.length) {
            gsap.to(portraitSettles, {
              scale: 1,
              duration: 1.75,
              ease: "expo.out",
            });
          }

          if (wipeLines.length) {
            gsap.to(wipeLines, {
              y: "0%",
              duration: 1,
              stagger: 0.06,
              delay: 0.14,
              ease: "reveal.wipe",
              onComplete: () => gsap.set(wipeLines, { willChange: "auto" }),
            });
          }
        };

        const onExit = () => playEntrance();
        window.addEventListener("oneprime:preloader-exit", onExit, { once: true });

        const failsafe = window.setTimeout(() => {
          document.fonts.ready.then(playEntrance).catch(playEntrance);
        }, 1850);

        document.fonts.ready.then(() => {
          if (!document.querySelector("[data-preloader]")) {
            playEntrance();
          }
        });

        return () => {
          cancelled = true;
          window.clearTimeout(failsafe);
          window.removeEventListener("oneprime:preloader-exit", onExit);
        };
      };

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", setupEntrance);
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", setupEntrance);
    },
    { scope: rootRef }
  );

  const handleOpenAbout = () => {
    if (setAboutDrawerOpen) setAboutDrawerOpen(true);
    else if (onOpenAbout) onOpenAbout();
    else {
      const btn = document.querySelector('[data-drawer-trigger="about"]') as HTMLButtonElement | null;
      btn?.click();
    }
  };

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative z-10 w-full bg-transparent text-black font-vanga select-text antialiased overflow-hidden"
    >
      {/* ════════════════════════════════════════════════════════════════ */}
      {/* DESKTOP HERO — STRICT 12-COLUMN GRID (48 / 24 / 20 / 16 / 14px) */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <div className="hidden md:flex md:flex-col relative w-full min-h-[820px] lg:min-h-[880px] xl:min-h-[100svh] pt-7 lg:pt-8">
        {/* TOP TIER: Bio (Cols 1-2), Intro Notes (Cols 4-5), Nav (Col 12) */}
        <div className={`relative z-20 ${GRID_CONTAINER}`}>
          <div className={`${GRID_TRACKS} items-start`}>
            {/* Cols 1-2: 18px Medium Bio */}
            <Text variant="slideUp" animateOnScroll={false} delay={0.1} stagger={0.065}>
              <p className="md:col-start-1 md:col-span-2 text-[16px] md:text-[18px] lg:w-[85%] font-medium leading-[1.01] tracking-[-0.04em] text-black">
                I turns designs into working websites, exploring how motion and animation shape the experience. He refines the timing, transitions, and interactions in code, with attention to how the site feels and performs.
              </p>
            </Text>

            {/* Cols 4-5: Editorial Notes */}
            <div className="md:col-start-4 md:col-span-2 lg:w-[75%] flex flex-col gap-7 lg:gap-9 pb-5 lg:pb-6">
              <Text variant="slideUp" animateOnScroll={false} delay={0.14} stagger={0.065}>
                <p className="text-[12px] font-semibold leading-[1.08] tracking-[-0.03em] text-black/80">
                  Ruthwik To Most People. I Work Where The Interface Meets The Code
                </p>
              </Text>
              <Text variant="slideUp" animateOnScroll={false} delay={0.22} stagger={0.065}>
                <p className="text-[14px] font-bold leading-[1.08] tracking-[-0.03em] text-black/80">
                  So What You Approve On The Call Is Exactly What Goes Live.
                </p>
              </Text>
            </div>

            {/* Col 12: 24px Medium Navigation */}
            <nav
              aria-label="Primary navigation"
              className="md:col-start-11 md:col-span-2 xl:col-start-12 xl:col-span-1 flex flex-col items-end xl:items-start gap-0.5 text-[24px] font-medium leading-[0.75] tracking-[-0.04em]"
            >
              <WipeLine>
                <NavBullet href="#about" label="about" onClick={handleOpenAbout} />
              </WipeLine>
              <WipeLine>
                <NavBullet href="#work" label="work" />
              </WipeLine>
              <WipeLine>
                <NavBullet href="#contact" label="contact" />
              </WipeLine>
            </nav>
          </div>
        </div>

        {/* LOWER STAGE: Portrait Backdrop (Cols 4-9) + Layered Editorial Copy */}
        <div className="relative flex-1 min-h-[600px] lg:min-h-[660px] flex flex-col justify-between pb-10 lg:pb-14">
          {/* Portrait anchored flush to bottom across Cols 4-9, blended cleanly into pure white */}
          <div className={`pointer-events-none absolute inset-0 z-[5] ${GRID_CONTAINER}`}>
            <div className={`${GRID_TRACKS} h-full`}>
              <div className="hero-portrait-stage hero-portrait-desktop relative md:col-start-4 md:col-span-6 h-full [[data-hero-gl=ready]_&]:opacity-0 transition-opacity duration-200">
                <div
                  data-hero-portrait-anchor="desktop"
                  className="absolute inset-x-[5%] top-0 bottom-0 overflow-hidden"
                >
                  <div className="hero-portrait-settle relative w-full h-full will-change-transform">
                    <Image
                      src="/images/figma/imgRectangle1.png"
                      alt="Nagaruthwik Portrait"
                      fill
                      preload={true}
                      sizes="(min-width: 1280px) 42vw, 50vw"
                      className="object-cover object-[50%_12%] mix-blend-multiply brightness-[1.03] contrast-[1.02]"
                    />
                  </div>
                  {/* Soft pure-white perimeter feather so zero studio edge shows */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white via-white/60 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Stage Row 1: "animate with motions" (Col 10) & "Human made" (Cols 1-2) */}
          <div className={`relative z-20 ${GRID_CONTAINER}`}>
            <div className={`${GRID_TRACKS} items-start`}>
              {/* Cols 1-2: 20px Semibold Quote */}
              <div className="md:col-start-1 md:col-span-2 pt-20 lg:pt-24 text-[20px] font-semibold leading-[0.86] tracking-[-0.04em] text-black">
                <WipeLine>
                  <div className="flex items-center gap-[0.22em] whitespace-nowrap">
                    <span>Human made</span>
                    <Dots count={2} />
                  </div>
                </WipeLine>
                <WipeLine>
                  <div>Are always</div>
                </WipeLine>
                <WipeLine>
                  <div className="flex items-center gap-[0.22em] whitespace-nowrap">
                    <Dots count={3} />
                    <span>Luxuries</span>
                  </div>
                </WipeLine>
              </div>

              {/* Col 10: 16px Light Micro Motto */}
              <Text variant="slideUp" animateOnScroll={false} delay={0.18} stagger={0.08}>
                <div
                  data-copy-wrapper
                  className="md:col-start-10 md:col-span-2 pt-1 text-[16px] font-light leading-[1.08] tracking-[-0.03em] text-black/80 text-center whitespace-nowrap md:-ml-4 lg:-ml-6"
                >
                  <div>animate with motions</div>
                  <div>design with brains</div>
                </div>
              </Text>
            </div>
          </div>

          {/* Stage Row 2: Nagaruthwik (48px Semibold), 2027© (48px Semibold), i refines (14px Light) */}
          <div className={`relative z-20 ${GRID_CONTAINER} pt-10 lg:pt-12`}>
            <div className={`${GRID_TRACKS} items-start`}>
              {/* Cols 4-6: 48px Semibold Name + 20px Medium Subtitle */}
              <div className="md:col-start-4 md:col-span-3">
                <Text variant="slideUp" animateOnScroll={false} delay={0.2}>
                  <h1 className="m-0 pb-[0.12em] -mb-[0.12em] text-[48px] font-semibold leading-[0.86] tracking-[-0.05em] text-black">
                    Nagaruthwik
                  </h1>
                </Text>
                <Text variant="slideUp" animateOnScroll={false} delay={0.28}>
                  <div className="mt-1 pb-[0.08em] -mb-[0.08em] text-[20px] font-medium leading-[1.02] tracking-[-0.04em] text-black">
                    Designer &amp; Developer
                  </div>
                </Text>
              </div>

              {/* Cols 8-9: 48px Semibold Year + 16px Light Role */}
              <div className="md:col-start-8 md:col-span-2">
                <Text variant="slideUp" animateOnScroll={false} delay={0.24}>
                  <div className="pb-[0.12em] -mb-[0.12em] text-[48px] font-semibold leading-[0.86] tracking-[-0.05em] text-black">
                    2027©
                  </div>
                </Text>
                <Text variant="slideUp" animateOnScroll={false} delay={0.32}>
                  <div className="mt-1 pb-[0.08em] -mb-[0.08em] text-[16px] font-light leading-[1.04] tracking-[-0.03em] text-black/80 whitespace-nowrap">
                    One Prime Founder
                  </div>
                </Text>
              </div>

              {/* Col 10: 14px Light Justified Micro Paragraph */}
              <Text variant="slideUp" animateOnScroll={false} delay={0.28} stagger={0.07} justify>
                <p className="md:col-start-10 md:col-span-2 xl:col-span-1 text-[14px] font-light leading-[1.08] tracking-[-0.03em] text-black/75">
                  i refines the timing, transitions, and interactions in code
                </p>
              </Text>
            </div>
          </div>

          {/* Stage Row 3: Bottom-Left Manifesto spanning Cols 1-4 */}
          <div className={`relative z-20 ${GRID_CONTAINER} pt-12 lg:pt-16 pb-4 lg:pb-6`}>
            <div className={`${GRID_TRACKS}`}>
              <Text variant="slideUp" animateOnScroll={false} delay={0.32} stagger={0.07}>
                <p className="md:col-start-1 md:col-span-4 pr-6 lg:pr-10 uppercase text-[16px] font-semibold leading-[1.16] tracking-[-0.04em] text-black">
                  I create websites and digital products that look great and work well. I improve existing products, solve problems, and make every page clear, useful, and easy to use.
                </p>
              </Text>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* MOBILE HERO — STRICT 8-COLUMN GRID (36 / 16 / 14 / 10px)        */}
      {/* ════════════════════════════════════════════════════════════════ */}
      <div className="block md:hidden relative w-full min-h-[max(100svh,780px)] flex flex-col justify-between overflow-hidden bg-transparent">
        {/* Full-bleed Portrait Backdrop starting below top copy across all 8 columns */}
        <div
          data-hero-portrait-anchor="mobile"
          className="hero-portrait-stage pointer-events-none absolute inset-x-0 top-[23%] bottom-0 z-[5] overflow-hidden [[data-hero-gl=ready]_&]:opacity-0 transition-opacity duration-200"
        >
          <div className="hero-portrait-settle relative w-full h-full will-change-transform">
            <Image
              src="/images/figma/imgRectangle1.png"
              alt="Nagaruthwik Portrait"
              fill
              preload={true}
              sizes="100vw"
              className="object-cover object-[50%_10%] scale-[1.24] origin-top mix-blend-multiply brightness-[1.03] contrast-[1.02]"
            />
          </div>
          {/* Soft white top edge feather into #FFFFFF */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white via-white/60 to-transparent"
          />
          {/* Soft dark vignette strictly at the bottom half where white typography sits */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/80 via-black/35 to-transparent"
          />
        </div>

        {/* Mobile Foreground Content Layer (strict 8-col alignment) */}
        <div
          className={`relative z-20 ${GRID_CONTAINER} flex-1 flex flex-col justify-between pt-6 pb-8`}
        >
          {/* MOBILE TOP TIER: 14px Medium Bio (Cols 1-3) + 16px Medium Nav & 14px Medium Human made (Cols 7-8) */}
          <div className={`${GRID_TRACKS} items-start`}>
            {/* Cols 1-3: 14px Medium Bio */}
            <Text variant="slideUp" animateOnScroll={false} delay={0.1} stagger={0.065}>
              <p className="col-start-1 col-span-3 text-[14px] font-medium leading-[1.06] tracking-[-0.04em] text-black">
                I turns designs into working websites, exploring how motion and animation shape the experience. He refines the timing, transitions, and interactions in code, with attention to how the site feels and performs.
              </p>
            </Text>

            {/* Cols 7-8: 16px Medium Nav + 14px Medium Human Made */}
            <div className="col-start-7 col-span-2 flex flex-col items-start">
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col items-start gap-0.5 text-[16px] font-medium leading-[0.96] tracking-[-0.04em]"
              >
                <WipeLine>
                  <NavBullet href="#about" label="about" onClick={handleOpenAbout} />
                </WipeLine>
                <WipeLine>
                  <NavBullet href="#work" label="work" />
                </WipeLine>
                <WipeLine>
                  <NavBullet href="#contact" label="contact" />
                </WipeLine>
              </nav>

              <div className="mt-8 text-[14px] font-medium leading-[1.02] tracking-[-0.04em] text-black">
                <WipeLine>
                  <div className="whitespace-nowrap">Human made</div>
                </WipeLine>
                <WipeLine>
                  <div className="flex items-center gap-[0.2em] whitespace-nowrap">
                    <span>Are always</span>
                    <Dots count={1} />
                  </div>
                </WipeLine>
                <WipeLine>
                  <div className="flex items-center gap-[0.2em] whitespace-nowrap">
                    <Dots count={3} />
                    <span>Luxuries</span>
                  </div>
                </WipeLine>
              </div>
            </div>
          </div>

          {/* MOBILE MIDDLE-LEFT: 10px Light Statement beside portrait (Cols 1-2) */}
          <div className={`${GRID_TRACKS} my-auto pt-12 pb-6`}>
            <Text variant="slideUp" animateOnScroll={false} delay={0.18} stagger={0.07}>
              <p className="col-start-1 col-span-2 text-[10px] font-light leading-[1.1] tracking-[-0.02em] text-black/80">
                Ruthwik To Most People. I Work Where The Interface Meets The Code
              </p>
            </Text>
          </div>

          {/* MOBILE LOWER STAGE: White Overlay Typography over Blazer */}
          <div className="flex flex-col gap-6 pt-4">
            {/* Centered Focal Name & Role Stack (Cols 2-7) */}
            <div className={`${GRID_TRACKS}`}>
              <div className="col-start-2 col-span-6 text-center text-white">
                <Text variant="slideUp" animateOnScroll={false} delay={0.2}>
                  <h1 className="m-0 pb-[0.12em] -mb-[0.12em] text-[36px] font-semibold leading-[0.88] tracking-[-0.05em]">
                    Nagaruthwik
                  </h1>
                </Text>
                <Text variant="slideUp" animateOnScroll={false} delay={0.26}>
                  <div className="mt-0.5 text-[16px] font-medium leading-[1.02] tracking-[-0.04em]">
                    Designer &amp; Developer
                  </div>
                </Text>
                <Text variant="slideUp" animateOnScroll={false} delay={0.3}>
                  <div className="mt-1 text-[10px] font-light leading-[1.1] tracking-[-0.02em] text-white/90">
                    One Prime Founder
                  </div>
                </Text>
                <Text variant="slideUp" animateOnScroll={false} delay={0.32} stagger={0.07}>
                  <p className="mt-2 max-w-[175px] mx-auto text-[10px] font-light leading-[1.1] tracking-[-0.02em] text-white/80">
                    i refines the timing, transitions, and interactions in code
                  </p>
                </Text>
              </div>
            </div>

            {/* Bottom Manifesto (Cols 1-7) */}
            <div className={`${GRID_TRACKS}`}>
              <Text variant="slideUp" animateOnScroll={false} delay={0.34} stagger={0.07}>
                <p className="col-start-1 col-span-7 text-[14px] uppercase font-medium leading-[1.08] tracking-[-0.04em] text-white">
                  I create websites and digital products that look great and work well. I improve existing products, solve problems, and make every page clear, useful, and easy to use.
                </p>
              </Text>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
