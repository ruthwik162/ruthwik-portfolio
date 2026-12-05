"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, PRIME, prefersReducedMotion } from "@/lib/gsap";
import { GRID_CONTAINER } from "@/lib/grid";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const DOT_SIZE =
  "w-[9px] h-[9px] sm:w-[11px] sm:h-[11px] md:w-[12px] md:h-[12px]";

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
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
      if (pctRef.current) pctRef.current.textContent = "100";
      const t = window.setTimeout(() => {
        unlockScroll();
        window.dispatchEvent(new Event("oneprime:preloader-exit"));
        setDone(true);
      }, 150);
      return () => {
        window.clearTimeout(t);
        unlockScroll();
      };
    }

    // ---------- real load signal (the ending waits for it) ----------
    let loaded = document.readyState === "complete";
    let introDone = false;
    let exitStarted = false;
    let runExit: (() => void) | null = null;

    const tryExit = () => {
      if (loaded && introDone && !exitStarted && runExit) {
        exitStarted = true;
        runExit();
      }
    };
    const onLoad = () => {
      loaded = true;
      tryExit();
    };
    window.addEventListener("load", onLoad);
    const safety = window.setTimeout(onLoad, 4500); // never hang forever

    const ctx = gsap.context(() => {
      const dots = Array.from(root.querySelectorAll<HTMLElement>(".pre-dot"));
      const lines = Array.from(root.querySelectorAll<HTMLElement>(".pre-line"));
      const fades = Array.from(root.querySelectorAll<HTMLElement>(".pre-fade"));

      // Measured lazily (function values) so web-font loading can't skew the track width.
      const dotsSpan = () =>
        dots[dots.length - 1].offsetLeft +
        dots[dots.length - 1].offsetWidth -
        dots[0].offsetLeft;
      const travelX = () => Math.max(track.clientWidth - dotsSpan(), 40);
      // x that puts a dot's centre exactly on the middle of the track
      const mergeX = (i: number) =>
        track.clientWidth / 2 - (dots[i].offsetLeft + dots[i].offsetWidth / 2);

      gsap.set(lines, { yPercent: 115 });
      gsap.set(fades, { autoAlpha: 0 });
      gsap.set(dots, { x: 0, y: 0, scale: 0.6, autoAlpha: 0 });

      const counter = { val: 0 };
      let lastPct = -1;

      const tl = gsap.timeline({
        onComplete: () => {
          introDone = true;
          tryExit();
        },
      });

      // 1. Type + dots reveal
      tl.to(lines, { yPercent: 0, duration: 0.9, stagger: 0.08, ease: PRIME }, 0.05)
        .to(fades, { autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: PRIME }, 0.1)
        .to(dots, { scale: 1, autoAlpha: 1, duration: 0.7, stagger: 0.07, ease: PRIME }, 0.1);

      // 2. Counter: one long PRIME easeInOut
      tl.to(
        counter,
        {
          val: 100,
          duration: 2.1,
          ease: PRIME,
          onUpdate: () => {
            const pct = Math.round(counter.val);
            if (pct !== lastPct) {
              lastPct = pct;
              if (pctRef.current) pctRef.current.textContent = String(pct);
            }
          },
        },
        0.2
      );

      // 3. Dots glide across the full width of the name, left edge -> right edge
      //    (leader first, staggered, same PRIME curve, no bounce)
      tl.to(
        [...dots].reverse(),
        { x: () => travelX(), duration: 1.6, stagger: 0.1, ease: PRIME },
        0.4
      );

      // ---------- ENDING: three parallax circles ----------
      // Black circle leads, white circle follows inside it, the innermost circle
      // is a hole that reveals the site. Same centre, different delays = parallax.
      runExit = () => {
        const mid = Math.floor(dots.length / 2);
        const dotR = dots[mid].offsetWidth / 2;

        const trackRect = track.getBoundingClientRect();
        const dotRect = dots[mid].getBoundingClientRect();
        const cx = trackRect.left + trackRect.width / 2;
        const cy = dotRect.top + dotRect.height / 2;
        const maxR =
          Math.hypot(
            Math.max(cx, window.innerWidth - cx),
            Math.max(cy, window.innerHeight - cy)
          ) + 8;

        // rA = black (outer), rB = white (middle), rC = hole (inner)
        const R = { a: dotR, b: 0, c: 0 };
        const applyRadii = () => {
          const a = R.a;
          const b = Math.min(R.b, a);
          const c = Math.min(R.c, b);
          root.style.setProperty("--ra", `${a}px`);
          root.style.setProperty("--rb", `${b}px`);
          root.style.setProperty("--rc", `${c}px`);
        };

        const ex = gsap.timeline({
          onComplete: () => {
            unlockScroll();
            setDone(true);
          },
        });

        // a. Type lifts out, counter fades
        ex.to(lines, { yPercent: -115, duration: 0.65, stagger: 0.05, ease: PRIME }, 0)
          .to(fades, { autoAlpha: 0, duration: 0.45, ease: PRIME }, 0)
          // b. The three dots slide into the exact centre and merge (outer dots first)
          .to(
            dots,
            {
              x: (i: number) => mergeX(i),
              duration: 0.95,
              ease: PRIME,
              stagger: { each: 0.06, from: "edges" },
            },
            0
          )
          // c. Merged dot becomes the black circle; the page background becomes a
          //    layered radial gradient: hole | white | black | white
          .add(() => {
            root.style.setProperty("--cx", `${cx}px`);
            root.style.setProperty("--cy", `${cy}px`);
            applyRadii();
            root.style.backgroundColor = "transparent";
            root.style.backgroundImage =
              "radial-gradient(circle at var(--cx) var(--cy), " +
              "transparent 0, transparent var(--rc), " +
              "#fff calc(var(--rc) + 1.2px), #fff var(--rb), " +
              "#000 calc(var(--rb) + 1.2px), #000 var(--ra), " +
              "#fff calc(var(--ra) + 1.2px))";
            gsap.set(dots, { autoAlpha: 0 });
          }, 1.0)
          // d. Parallax: each layer starts later than the one outside it
          .to(R, { a: maxR, duration: 1.45, ease: PRIME, onUpdate: applyRadii }, 1.0)
          .to(R, { b: maxR, duration: 1.5, ease: PRIME, onUpdate: applyRadii }, 1.16)
          .to(R, { c: maxR, duration: 1.55, ease: PRIME, onUpdate: applyRadii }, 1.32)
          // site text starts once the hole is wide open (tune this time to taste)
          .add(() => {
            window.dispatchEvent(new Event("oneprime:preloader-exit"));
          }, 2.0);
      };
    }, rootRef);

    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(safety);
      ctx.revert();
      unlockScroll();
    };
  }, []);

  if (done) return null;

  return (
    <>
      <div
        ref={rootRef}
        data-preloader
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="Loading portfolio"
        className="fixed inset-0 z-[300] overflow-hidden bg-white text-black font-vanga select-none"
      >
        {/* Three rows (1fr / auto / 1fr) so the lockup sits in the exact middle of the screen */}
        <div
          className={`relative z-10 ${GRID_CONTAINER} h-full grid grid-rows-[1fr_auto_1fr] py-5 sm:py-6 md:py-7`}
        >
          {/* Top corner labels */}
          <div className="flex items-start justify-between text-[11px] sm:text-[13px] md:text-[14px] font-medium tracking-[-0.03em]">
            <span className="pre-fade lowercase">one prime studio</span>
            <span className="pre-fade lowercase">founder</span>
          </div>

          {/* Centre lockup: dots travel exactly the width of the name */}
          <div className="flex flex-col items-center justify-center px-2">
            <div className="w-fit flex flex-col items-center">
              <div ref={trackRef} aria-hidden="true" className="relative w-full mb-3 sm:mb-4 md:mb-5">
                <div className="inline-flex items-center gap-[5px] sm:gap-[6px] md:gap-[7px]">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`pre-dot inline-block shrink-0 rounded-full bg-black will-change-transform ${DOT_SIZE}`}
                    />
                  ))}
                </div>
              </div>

              <div className="text-center space-y-0.5">
                <div className="overflow-hidden pb-[2px]">
                  <div className="pre-line text-[22px] sm:text-[28px] md:text-[34px] font-semibold leading-[0.98] tracking-[-0.045em] whitespace-nowrap">
                    Nagaruthwik Merugu
                  </div>
                </div>
                <div className="overflow-hidden">
                  <div className="pre-line text-[12px] sm:text-[14px] md:text-[16px] font-medium leading-[1.2] tracking-[-0.03em] text-black/85 whitespace-nowrap">
                    Meet the designer &amp; Developer
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-right progress */}
          <div className="flex items-end justify-end text-[11px] sm:text-[13px] md:text-[14px] font-medium tracking-[-0.03em] tabular-nums">
            <span className="pre-fade">
              Loading <span ref={pctRef}>0</span>%
            </span>
          </div>
        </div>
      </div>

    </>
  );
}