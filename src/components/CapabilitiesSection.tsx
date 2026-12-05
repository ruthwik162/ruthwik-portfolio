"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CAPABILITY_SERVICES, type CapabilityDetail } from "@/content/services";
import { gsap, PRIME, PRIME_DURATION, prefersReducedMotion } from "@/lib/gsap";
import { GRID_CONTAINER, GRID_TRACKS } from "@/lib/grid";
import { ArrowIcon } from "./ArrowIcon";
import ServiceDrawer from "./ServiceDrawer";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Dots({ count = 2 }: { count?: 1 | 2 }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[0.1em] align-middle">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="inline-block w-[1rem] h-[1rem] rounded-full bg-current shrink-0" />
      ))}
    </span>
  );
}

const line = "flex items-center gap-[0.28em] whitespace-nowrap";


export default function CapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useIso(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;

      gsap.from(".cap-line", {
        y: 14,
        autoAlpha: 0,
        duration: PRIME_DURATION,
        stagger: 0.045,
        ease: PRIME,
        clearProps: "transform,opacity,visibility",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleOpenService = useCallback((idx: number) => {
    setSelectedIdx(idx);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const handleNavigate = useCallback((direction: -1 | 1) => {
    setSelectedIdx((prev) => {
      const total = CAPABILITY_SERVICES.length;
      return (prev + direction + total) % total;
    });
  }, []);



  const activeService: CapabilityDetail | null =
    CAPABILITY_SERVICES[selectedIdx] ?? null;

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative z-20 min-h-[50svh] flex items-center justify-center overflow-hidden bg-transparent py-16 md:py-24 font-vanga text-black"
    >

      <div className={GRID_CONTAINER}>

        <div className={`${GRID_TRACKS} items-start`}>
          <div className="col-start-3 col-span-4 md:col-start-6 mb-[5vw] uppercase tracking-[-0.095rem] lg:tracking-[-0.12rem] font-semibold md:col-span-4">

            <div className={`approach-line lg:text-[36px] text-[28px] leading-[0.95] md:leading-[0.80] ${line}`}>
              <Dots count={2} />
              <span>Services</span>
            </div>
            <div className={`approach-line lg:text-[36px] text-[28px] leading-[0.80] ${line}`}>
              <span>i provide</span>
              <Dots count={2} />
            </div>
          </div>
          {/* Left right-aligned editorial statement (Cols 3-6 desktop, Cols 1-4 mobile) */}
          <p className="cap-line col-start-1 col-span-4 md:col-start-3 md:col-span-4 text-right text-[10px] md:text-[16px] font-medium leading-[1.06] tracking-[-0.03em] text-black">
            From creative websites and stores to custom ERPs, I ship complex ideas as simple, meaningful experiences with minimal risk, early live previews, and dependable engineering built for long-term growth.
          </p>

          {/* Right uppercase capabilities stack (Cols 7-10 desktop, Cols 5-8 mobile) */}
          <ul
            aria-label="Capabilities"
            onMouseLeave={() => setHoveredIdx(null)}
            className="col-start-5 col-span-4 md:col-start-7 md:col-span-4 m-0 list-none p-0 text-left text-[10px] md:text-[14px] font-semibold uppercase leading-[1.12] tracking-[-0.03em] text-black"
          >
            {CAPABILITY_SERVICES.map((service, idx) => {
              const isHovered = hoveredIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;

              return (
                <li
                  key={service.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className={`cap-line transition-opacity duration-[600ms] ease-[cubic-bezier(0.87,0,0.13,1)] motion-reduce:transition-none ${isDimmed ? "opacity-25" : "opacity-100"
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenService(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    className="group relative inline-flex items-center text-left uppercase cursor-pointer focus-visible:outline-none py-[1px]"
                  >
                    {/* Animated active dot gliding in with PRIME easeInOut */}
                    <span
                      aria-hidden="true"
                      className={`inline-block h-[0.62em] rounded-full bg-[#d92626] shrink-0 transition-all duration-[550ms] ease-[cubic-bezier(0.87,0,0.13,1)] ${isHovered
                        ? "w-[0.62em] mr-2 scale-100 opacity-100"
                        : "w-0 mr-0 scale-0 opacity-0"
                        }`}
                    />

                    {/* Masked split roll-over text swap using PRIME cubic-bezier(0.87,0,0.13,1) */}
                    <span className="relative block overflow-hidden whitespace-nowrap leading-[1.12]">
                      <span
                        className={`block transition-transform duration-[550ms] ease-[cubic-bezier(0.87,0,0.13,1)] motion-reduce:transition-none ${isHovered ? "-translate-y-full" : "translate-y-0"
                          }`}
                      >
                        {service.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-full block text-[#d92626] transition-transform duration-[550ms] ease-[cubic-bezier(0.87,0,0.13,1)] motion-reduce:transition-none ${isHovered ? "-translate-y-full" : "translate-y-0"
                          }`}
                      >
                        {service.title}
                      </span>
                    </span>

                    {/* Subtle drawer indicator cue on hover */}
                    <span
                      aria-hidden="true"
                      className={`ml-2 inline-flex items-center gap-1 text-[10px] md:text-[14px] font-light text-black/50 transition-all duration-[550ms] ease-[cubic-bezier(0.87,0,0.13,1)] ${isHovered
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-2 pointer-events-none"
                        }`}
                    >
                      <span className="tabular-nums">{service.number}</span>
                      <ArrowIcon direction="up-right" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* AboutDrawer-style WebGL Dome Drawer with Approach-style Big Editorial Content */}
      <ServiceDrawer
        isOpen={drawerOpen}
        service={activeService}
        totalCount={CAPABILITY_SERVICES.length}
        onClose={handleCloseDrawer}
        onNavigate={handleNavigate}
      />
    </section>
  );
}
