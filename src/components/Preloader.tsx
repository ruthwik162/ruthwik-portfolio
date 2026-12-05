"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, PRIME, PRIME_BOUNCE, prefersReducedMotion } from "@/lib/gsap";
import { GRID_CONTAINER } from "@/lib/grid";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  useIso(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const reduced = prefersReducedMotion();

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const unlockScroll = () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };

    if (reduced) {
      setPercent(100);
      const t = window.setTimeout(() => {
        unlockScroll();
        setDone(true);
      }, 150);
      return () => {
        window.clearTimeout(t);
        unlockScroll();
      };
    }

    const ctx = gsap.context(() => {
      const dots = Array.from(root.querySelectorAll<HTMLElement>(".pre-dot"));
      const revealEls = Array.from(root.querySelectorAll<HTMLElement>(".pre-text"));

      // Responsive horizontal travel span matching Left (Frame 1) -> Right (Frame 2)
      const trackWidth = track.clientWidth;
      const dotsSpan = dots.length
        ? dots[dots.length - 1].offsetLeft + dots[dots.length - 1].offsetWidth - dots[0].offsetLeft
        : 48;
      const travelX = Math.max(trackWidth - dotsSpan, 40);

      gsap.set(root, { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(revealEls, { y: 12, autoAlpha: 0 });
      gsap.set(dots, { x: 0, y: 0, scale: 0.7, autoAlpha: 0 });

      const counter = { val: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          unlockScroll();
          setDone(true);
        },
      });

      // 1. Crisp typography + three dots reveal at Frame 1 (left anchor)
      tl.to(
        revealEls,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.38,
          stagger: 0.035,
          ease: PRIME,
        },
        0
      ).to(
        dots,
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.34,
          stagger: 0.05,
          ease: PRIME_BOUNCE,
        },
        0.04
      );

      // 2. Smooth 0% -> 100% progress counter synced with dot travel
      tl.to(
        counter,
        {
          val: 100,
          duration: 1.32,
          ease: PRIME,
          onUpdate: () => setPercent(Math.round(counter.val)),
        },
        0.06
      );

      // 3. Staggered bouncy horizontal travel: Left (Frame 1) -> Right (Frame 2)
      const rightOrder = [...dots].reverse();
      tl.to(
        rightOrder,
        {
          x: travelX,
          duration: 0.68,
          stagger: 0.08,
          ease: PRIME_BOUNCE,
        },
        0.28
      ).to(
        rightOrder,
        {
          y: -6,
          scale: 1.14,
          duration: 0.22,
          stagger: 0.08,
          ease: PRIME,
          yoyo: true,
          repeat: 1,
        },
        0.28
      );

      // 4. Staggered bouncy settle back to center-left & subtle crimson flash before curtain wipe
      const centerX = travelX * 0.5;
      tl.to(
        dots,
        {
          x: centerX,
          duration: 0.52,
          stagger: 0.07,
          ease: PRIME_BOUNCE,
        },
        0.98
      ).to(
        dots,
        {
          y: -4,
          duration: 0.18,
          stagger: 0.07,
          ease: PRIME,
          yoyo: true,
          repeat: 1,
        },
        0.98
      );

      // 5. Crisp end animation: lockup + dots compress smoothly, then architectural upward curtain wipe
      tl.to(
        dots,
        {
          scale: 0,
          y: -18,
          duration: 0.32,
          stagger: 0.045,
          ease: PRIME,
        },
        1.52
      )
        .to(
          revealEls,
          {
            y: -16,
            autoAlpha: 0,
            duration: 0.32,
            stagger: 0.02,
            ease: PRIME,
          },
          1.54
        )
        .add(() => {
          window.dispatchEvent(new Event("oneprime:preloader-exit"));
        }, 1.62)
        .to(
          root,
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.72,
            ease: PRIME,
          },
          1.62
        );
    }, rootRef);

    return () => {
      ctx.revert();
      unlockScroll();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      data-preloader
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio ${percent}%`}
      className="fixed inset-0 z-[300] overflow-hidden bg-white text-black font-vanga select-none border-b border-black/10 will-change-[clip-path]"
    >
      {/* Clean Foreground Content aligned strictly to responsive Swiss grid container */}
      <div className={`relative z-10 ${GRID_CONTAINER} h-full flex flex-col justify-between py-5 sm:py-6 md:py-7`}>
        {/* Top Corner Labels */}
        <div className="flex items-center justify-between text-[11px] sm:text-[13px] md:text-[14px] font-medium tracking-[-0.03em] text-black">
          <span className="pre-text lowercase">one prime studio</span>
          <span className="pre-text lowercase">founder</span>
        </div>

        {/* Center Identity Lockup + Staggered Responsive Three-Dot Track */}
        <div className="my-auto flex flex-col items-center justify-center px-2">
          <div className="w-[244px] sm:w-[300px] md:w-[360px] flex flex-col items-center">
            {/* Responsive Dot Stage aligned to Name Lockup width */}
            <div
              ref={trackRef}
              aria-hidden="true"
              className="w-full flex items-center justify-start pb-5 sm:pb-6 md:pb-8"
            >
              <div className="inline-flex items-center gap-[5px] sm:gap-[6px] md:gap-[7px]">
                <span className="pre-dot inline-block w-[9px] h-[9px] sm:w-[11px] sm:h-[11px] md:w-[12px] md:h-[12px] rounded-full bg-black shrink-0 will-change-transform" />
                <span className="pre-dot inline-block w-[9px] h-[9px] sm:w-[11px] sm:h-[11px] md:w-[12px] md:h-[12px] rounded-full bg-black shrink-0 will-change-transform" />
                <span className="pre-dot inline-block w-[9px] h-[9px] sm:w-[11px] sm:h-[11px] md:w-[12px] md:h-[12px] rounded-full bg-black shrink-0 will-change-transform" />
              </div>
            </div>

            {/* Name & Title Lockup */}
            <div className="text-center space-y-0.5">
              <div className="pre-text text-[22px] sm:text-[28px] md:text-[34px] font-semibold leading-[0.98] tracking-[-0.045em] text-black whitespace-nowrap">
                Nagaruthwik Merugu
              </div>
              <div className="pre-text text-[12px] sm:text-[14px] md:text-[16px] font-medium leading-[1.1] tracking-[-0.03em] text-black/85 whitespace-nowrap">
                Meet the designer &amp; Developer
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-Right Progress Indicator */}
        <div className="flex items-center justify-end text-[11px] sm:text-[13px] md:text-[14px] font-medium tracking-[-0.03em] text-black tabular-nums">
          <span className="pre-text">Loading {percent}%</span>
        </div>
      </div>
    </div>
  );
}
