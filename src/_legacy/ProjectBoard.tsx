"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import ProjectSheet from "@/components/ProjectSheet";
import { Draggable, gsap, MENU_OPEN, ONCE, prefersReducedMotion, PRIME, useGSAP } from "@/lib/gsap";
import { PROJECTS, type Project } from "@/lib/projects";
import { label } from "@/lib/type";

/*
 * The work, pinned to a board: a clean white board with a faint dot grid, the projects pinned to it as
 * 4:5 prints, each a little askew under a navy pin. Every print can be picked up and dragged (thrown, with
 * a little inertia) anywhere on the board; picking one up pulls the pin, straightens it and lifts it over
 * the others; letting go pins it again at a fresh small tilt where it landed.
 *
 * A click that isn't a drag opens the project: its picture lifts off the board from exactly where it is
 * and flies into the project sheet (ProjectSheet, WebGL), and comes back to the same spot on close.
 *
 * Positions are percentages of the board, one set for wide screens and one for phones and tablets.
 */

type Pin = { x: string; y: string; xd: string; yd: string; rot: number };
const PINS: Pin[] = [
  { x: "4%", y: "3%", xd: "4%", yd: "8%", rot: -4 },
  { x: "52%", y: "7%", xd: "28%", yd: "20%", rot: 3 },
  { x: "6%", y: "52%", xd: "53%", yd: "6%", rot: -2 },
  { x: "50%", y: "56%", xd: "76%", yd: "22%", rot: 4 },
];

type Rect = { x: number; y: number; w: number; h: number; rot: number };

export default function ProjectBoard() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const card = useRef<HTMLElement | null>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;
      const prints = Array.from(el.querySelectorAll<HTMLElement>("[data-print]"));
      const still = prefersReducedMotion();
      let top = 10;
      // each print hangs a little askew; set first, so the drop-in below lands on these tilts
      prints.forEach((p, i) => gsap.set(p, { rotation: PINS[i].rot }));

      // arriving: each print drops onto the board and is pinned
      if (!still)
        gsap.from(prints, {
          y: -40,
          autoAlpha: 0,
          rotation: (i: number) => PINS[i].rot * 3,
          immediateRender: false,
          duration: MENU_OPEN * 1.2,
          stagger: 0.12,
          ease: PRIME,
          scrollTrigger: { trigger: el, start: "top 75%", ...ONCE },
        });

      const drags = prints.flatMap((p, i) => {
        const pin = p.querySelector<HTMLElement>("[data-pin]")!;
        return Draggable.create(p, {
          type: "x,y",
          bounds: el,
          inertia: !still,
          zIndexBoost: false,
          minimumMovement: 6,
          onPress: contextSafe(() => {
            p.style.zIndex = String(++top);
            gsap.to(p, { scale: 1.04, rotation: 0, boxShadow: "0 30px 60px rgb(8 6 78 / 0.18)", duration: 0.5, ease: PRIME, overwrite: "auto" });
            gsap.to(pin, { y: -10, autoAlpha: 0, duration: 0.3, ease: PRIME });
          }) as () => void,
          onRelease: contextSafe(() => {
            gsap.to(p, {
              scale: 1,
              rotation: gsap.utils.random(-4, 4),
              boxShadow: "0 10px 24px rgb(8 6 78 / 0.08)",
              duration: 0.7,
              ease: PRIME,
              overwrite: "auto",
            });
            gsap.to(pin, { y: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(3)", delay: 0.15 });
          }) as () => void,
          // a click that isn't a drag opens the project
          onClick: contextSafe(() => {
            card.current = p;
            setProject(PROJECTS[i]);
            setOpen(true);
          }) as () => void,
        });
      });
      return () => drags.forEach((d) => d.kill());
    },
    { scope: root },
  );

  // where the print's picture is on the board now, and its tilt
  const from = useCallback((): Rect | null => {
    const p = card.current;
    const pic = p?.querySelector("[data-pic]");
    if (!p || !pic) return null;
    const r = pic.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rot: Number(gsap.getProperty(p, "rotation")) || 0 };
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const closed = useCallback(() => setProject(null), []);

  return (
    <>
      <div
        ref={root}
        className="relative h-[150vw] max-h-[1100px] w-full overflow-hidden bg-paper ring-1 ring-inset ring-ink/10 [background-image:radial-gradient(rgb(8_6_78/0.10)_1px,transparent_1px)] [background-size:22px_22px] md:h-[74vh] md:max-h-none md:min-h-[560px]"
      >
        <p className={`${label} absolute bottom-3 left-4 text-stone`}>Drag to rearrange · click to open</p>
        <p className={`${label} absolute bottom-3 right-4 text-stone`}>The board · {String(PROJECTS.length).padStart(2, "0")} pinned</p>

        {PROJECTS.map((p, i) => (
          <article
            key={p.slug}
            data-print
            data-cursor="Open"
            style={{ ["--x" as string]: PINS[i].x, ["--y" as string]: PINS[i].y, ["--xd" as string]: PINS[i].xd, ["--yd" as string]: PINS[i].yd }}
            className="group absolute left-[var(--x)] top-[var(--y)] w-[42%] cursor-grab touch-none select-none bg-paper p-[6px] shadow-[0_10px_24px_rgb(8_6_78/0.08)] ring-1 ring-ink/10 active:cursor-grabbing md:left-[var(--xd)] md:top-[var(--yd)] md:w-[clamp(160px,17vw,260px)]"
          >
            {/* the pin */}
            <span data-pin aria-hidden className="absolute -top-[7px] left-1/2 z-10 h-[14px] w-[14px] -translate-x-1/2 rounded-full bg-ink shadow-[0_3px_6px_rgb(8_6_78/0.35)]">
              <span className="absolute left-[3px] top-[3px] h-[4px] w-[4px] rounded-full bg-paper/60" />
            </span>
            <div data-pic className="pointer-events-none relative aspect-[4/5] overflow-hidden bg-chalk">
              <Image
                src={p.card}
                alt={`${p.title}, ${p.tag}`}
                fill
                quality={90}
                draggable={false}
                sizes="(min-width: 768px) 18vw, 42vw"
                className="object-cover grayscale transition-[filter] duration-700 ease-prime group-hover:grayscale-0"
              />
            </div>
            <div className="pointer-events-none flex items-baseline justify-between gap-2 px-1 pb-0.5 pt-2">
              <p className="truncate text-[12px] font-medium tracking-[-0.02em] md:text-[13px]">{p.title}</p>
              <p className={`${label} shrink-0 text-stone`}>{p.n}</p>
            </div>
          </article>
        ))}
      </div>

      <ProjectSheet project={project} open={open} from={from} onClose={close} onClosed={closed} />
    </>
  );
}
