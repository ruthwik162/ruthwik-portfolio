"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run on desktop with fine pointer
    if (typeof window === "undefined" || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    const setPos = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      gsap.to(dot, {
        x: mouseX,
        y: mouseY,
        duration: 0.1,
        ease: "power2.out",
      });

      gsap.to(ring, {
        x: mouseX,
        y: mouseY,
        duration: 0.28,
        ease: "power3.out",
      });
    };

    const handleHoverStart = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button, [data-cursor-hover], [role='button']")) {
        gsap.to(dot, { scale: 0.5, opacity: 0.5, duration: 0.2 });
        gsap.to(ring, { scale: 1.8, backgroundColor: "rgba(107, 10, 46, 0.12)", borderColor: "#6b0a2e", duration: 0.25 });
      }
    };

    const handleHoverEnd = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button, [data-cursor-hover], [role='button']")) {
        gsap.to(dot, { scale: 1, opacity: 1, duration: 0.2 });
        gsap.to(ring, { scale: 1, backgroundColor: "transparent", borderColor: "rgba(107, 10, 46, 0.35)", duration: 0.25 });
      }
    };

    window.addEventListener("mousemove", setPos, { passive: true });
    document.addEventListener("mouseover", handleHoverStart, { passive: true });
    document.addEventListener("mouseout", handleHoverEnd, { passive: true });

    return () => {
      window.removeEventListener("mousemove", setPos);
      document.removeEventListener("mouseover", handleHoverStart);
      document.removeEventListener("mouseout", handleHoverEnd);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden hidden md:block select-none" aria-hidden="true">
      {/* Center dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-[4px] -mt-[4px] size-2 rounded-full bg-[#6b0a2e] will-change-transform"
      />
      {/* Follower ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-[16px] -mt-[16px] size-8 rounded-full border border-[#6b0a2e]/35 will-change-transform transition-[border-color,background-color] duration-200"
      />
    </div>
  );
}
