"use client";

import { useEffect, useRef, useState } from "react";
import { PRIME, glideTo, gsap, hoverScramble, prefersReducedMotion } from "@/lib/gsap";
import { HOME, WORK } from "@/lib/me";
import { onIntro } from "@/lib/signals";
import { clock } from "@/lib/time";

const LEFT = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#process", label: "Process" },
];

/*
 * One quiet line across the top, after the catalogue reference: three links at the left, the name in the
 * middle, the clock and the way in at the right, all at 13px. Drawn in difference blend, so it reads on the
 * grey hero, the paper and the ink sections alike. It tucks away while you scroll down and comes back the
 * moment you scroll up.
 */
export default function Nav() {
  const root = useRef<HTMLElement>(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(clock(HOME.zone));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 10_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const unScramble = hoverScramble(el);
    const still = prefersReducedMotion();
    const off = onIntro(() =>
      gsap.fromTo(
        el.querySelectorAll("[data-nav-item]"),
        { y: -10, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: still ? 0 : 0.9, stagger: 0.05, ease: PRIME },
      ),
    );

    let last = window.scrollY;
    let hidden = false;
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > last + 4;
      const up = y < last - 4;
      if (down && y > 160 && !hidden) {
        hidden = true;
        gsap.to(el, { yPercent: -120, duration: 0.7, ease: PRIME, overwrite: true });
      } else if ((up || y < 80) && hidden) {
        hidden = false;
        gsap.to(el, { yPercent: 0, duration: 0.7, ease: PRIME, overwrite: true });
      }
      if (down || up) last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      off();
      unScramble();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === "#top") return glideTo(0);
    const target = document.querySelector(href);
    if (target) glideTo(target);
  };

  const link =
    "pointer-events-auto relative text-[12px] tracking-[-0.01em] md:text-[13px] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-700 after:ease-prime hover:after:origin-left hover:after:scale-x-100";

  return (
    <header
      ref={root}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] grid h-[var(--nav-h)] grid-cols-[1fr_auto_1fr] items-center px-[var(--gutter)] text-white mix-blend-difference"
    >
      <nav aria-label="Sections" className="flex gap-5 md:gap-6">
        {LEFT.map((l) => (
          <a key={l.href} href={l.href} data-nav-item data-intro onClick={(e) => go(e, l.href)} className={`${link} hidden sm:inline`}>
            {l.label}
          </a>
        ))}
        <a href="#work" data-nav-item data-intro onClick={(e) => go(e, "#work")} className={`${link} sm:hidden`}>
          Work [ {WORK.length} ]
        </a>
      </nav>

      <a
        href="#top"
        data-nav-item
        data-intro
        onClick={(e) => go(e, "#top")}
        className="pointer-events-auto text-[15px] font-medium tracking-[-0.05em] md:text-[17px]"
      >
        <span data-hover-scramble>Nagaruthwik</span>
      </a>

      <div className="flex items-center justify-end gap-5 md:gap-6">
        <p data-nav-item data-intro className="hidden text-[13px] tracking-[-0.01em] md:block">
          IST [ {time || "--:--"} ]
        </p>
        <p data-nav-item data-intro className="hidden text-[13px] tracking-[-0.01em] lg:block">
          Projects [ {WORK.length} ]
        </p>
        <a href="#contact" data-nav-item data-intro data-cursor="Say hi" onClick={(e) => go(e, "#contact")} className={link}>
          Contact
        </a>
      </div>
    </header>
  );
}
