"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import ProjectSheet from "@/components/ProjectSheet";
import { gsap, MENU_OPEN, ONCE, prefersReducedMotion, PRIME, useGSAP } from "@/lib/gsap";
import { PROJECTS, type Project } from "@/lib/projects";
import { label } from "@/lib/type";

/*
 * The work as plain cards in a row: each one a 4:5 iPad capture of the project, its name and what it is
 * under it, its number at the right. Five across on wide screens, three on an iPad, two on a phone.
 *
 * Arriving: each picture is uncovered from the bottom and settles from a slight zoom, one after the other;
 * the words come up under it. Hover: the picture eases in a touch and the arrow turns. A click opens the
 * project: its picture lifts off the page from exactly where the card is and flies into the project sheet
 * (ProjectSheet, WebGL), and goes back to the card on close. On the One Prime navbar's curve.
 */

type Rect = { x: number; y: number; w: number; h: number; rot: number };

export default function ProjectCards() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  // the card that was opened, so the picture can fly from it and back to it
  const [picked, setPicked] = useState<HTMLElement | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top 80%", ...ONCE } })
        .fromTo(
          cards.map((c) => c.querySelector("[data-pic]")),
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: MENU_OPEN * 1.3, stagger: 0.09, ease: PRIME, clearProps: "clipPath" },
          0,
        )
        .fromTo(
          cards.map((c) => c.querySelector("[data-img]")),
          { scale: 1.2 },
          { scale: 1, duration: MENU_OPEN * 1.7, stagger: 0.09, ease: PRIME },
          0,
        )
        .from(cards.map((c) => c.querySelector("[data-words]")), { yPercent: 110, duration: MENU_OPEN, stagger: 0.09, ease: PRIME }, 0.35);
    },
    { scope: root },
  );

  const openCard = (i: number) => (e: React.MouseEvent<HTMLElement>) => {
    setPicked(e.currentTarget);
    setProject(PROJECTS[i]);
    setOpen(true);
  };

  // where the card's picture is on the page now
  const from = useCallback((): Rect | null => {
    const pic = picked?.querySelector("[data-pic]");
    if (!pic) return null;
    const r = pic.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rot: 0 };
  }, [picked]);
  const close = useCallback(() => setOpen(false), []);
  const closed = useCallback(() => setProject(null), []);

  return (
    <>
      <div ref={root} className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4 xl:grid-cols-5">
        {PROJECTS.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            data-card
            data-cursor="Open"
            onClick={openCard(i)}
            aria-label={`Open ${p.title}`}
            className="group block text-left"
          >
            <div data-pic className="relative aspect-[4/5] overflow-hidden bg-chalk ring-1 ring-inset ring-ink/10">
              <div data-img className="absolute inset-0">
                <Image
                  src={p.card}
                  alt={`${p.title}, ${p.tag}`}
                  fill
                  quality={90}
                  sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover object-top transition-transform duration-700 ease-prime group-hover:scale-[1.03]"
                />
              </div>
            </div>
            <div className="overflow-hidden">
              <div data-words className="flex items-start justify-between gap-3 pt-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium leading-[1.2] tracking-[-0.02em] md:text-[14px]">{p.title}</p>
                  <p className="mt-0.5 truncate text-[12px] leading-[1.3] tracking-[-0.01em] text-stone">{p.tag}</p>
                </div>
                <span className={`${label} flex shrink-0 items-center gap-1.5 pt-0.5 text-stone`}>
                  {p.n}
                  <svg aria-hidden viewBox="0 0 12 12" className="h-2.5 w-2.5 transition-transform duration-500 ease-prime group-hover:rotate-45" fill="none" stroke="currentColor" strokeWidth={1.4}>
                    <path d="M2.5 9.5l7-7M4 2.5h5.5V8" />
                  </svg>
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      <ProjectSheet project={project} open={open} from={from} onClose={close} onClosed={closed} />
    </>
  );
}
