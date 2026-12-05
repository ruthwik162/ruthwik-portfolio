"use client";

import Image from "next/image";
import { useRef } from "react";
import Text from "@/components/Text";
import { ensureSmoother, gsap, MENU_OPEN, ONCE, prefersReducedMotion, PRIME, useGSAP } from "@/lib/gsap";
import { label } from "@/lib/type";

/*
 * Express services, after the equipment-catalogue reference: one photograph behind a grid of tiles, some
 * tiles windows onto it, some solid white, so the eye rebuilds the picture across the gaps. Every tile
 * reads the same way: its number and name at the top left, what you get at the bottom left, a small solid
 * triangle in the bottom-right corner. One window carries no name, only a big number; one carries nothing.
 *
 * The picture block is 4:5, on every screen: three across, three down, each tile 4:5, which is near the
 * portrait's own shape, so the photograph is barely cropped and his face sits in the middle tile.
 *
 *        01 white      02 photo        300 photo
 *        03 white      04 photo (face) 05 white
 *        06 photo      your project    a bare window
 *
 * Wide screens: the heading and a short note at the left, the block at the right. Tablets and phones: the
 * heading above, the block full width. Arriving: the photograph settles from a closer crop while the tiles
 * come up one by one and the big number counts up. Hovering a white tile opens it into a window (the white
 * fades off the photograph, the type turns white); hovering a window lifts its shade. All on the One Prime
 * navbar's curve.
 */

type Tile =
  | { kind: "service"; n: string; name: string; gets: string; open: boolean }
  | { kind: "number"; value: number; unit: string; note: string }
  | { kind: "cta" }
  | { kind: "window" };

const TILES: Tile[] = [
  { kind: "service", n: "01", name: "Interface design", gets: "Screens, a system, a prototype", open: false },
  { kind: "service", n: "02", name: "Creative front-end", gets: "Next.js · React · built to scale", open: true },
  { kind: "number", value: 300, unit: "ms", note: "after a click, obsessed over" },
  { kind: "service", n: "03", name: "Motion & interaction", gets: "Scroll, hover, page transitions", open: false },
  { kind: "service", n: "04", name: "WebGL & shaders", gets: "three.js · GLSL · live pictures", open: true },
  { kind: "service", n: "05", name: "Brand identity", gets: "A mark, type and a voice", open: false },
  { kind: "service", n: "06", name: "Full-stack builds", gets: "CRMs · stores · dashboards", open: true },
  { kind: "cta" },
  { kind: "window" },
];

const SMALL = "text-[11px] leading-[1.3] tracking-[-0.01em] md:text-[13px]";
const TILE = "group relative aspect-[4/5] border-b border-r border-paper/70";
const PAD = "relative flex h-full flex-col justify-between p-3 md:p-5";

/** the little solid triangle in a tile's corner */
function Corner() {
  return (
    <svg aria-hidden viewBox="0 0 10 10" className="h-[8px] w-[8px] shrink-0 transition-transform duration-700 ease-prime group-hover:scale-[1.6] md:h-[10px] md:w-[10px]">
      <path d="M10 0V10H0z" fill="currentColor" />
    </svg>
  );
}

export default function ServicesGrid() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ensureSmoother();
      if (prefersReducedMotion()) return;
      const grid = el.querySelector<HTMLElement>("[data-grid]")!;

      // (the heading rises line by line through Text, which keeps its first-line indent)
      gsap.from(el.querySelectorAll("[data-fade]"), { y: 10, autoAlpha: 0, duration: MENU_OPEN, ease: PRIME, scrollTrigger: { trigger: el, start: "top 80%", ...ONCE } });

      // the photograph settles while the tiles come up one by one
      const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: "top 80%", ...ONCE } });
      tl.fromTo(grid.querySelector("[data-photo]"), { scale: 1.18 }, { scale: 1, duration: MENU_OPEN * 2, ease: PRIME }, 0).from(
        grid.querySelectorAll("[data-tile-copy]"),
        { y: 16, autoAlpha: 0, duration: MENU_OPEN, stagger: 0.07, ease: PRIME },
        0.2,
      );

      // the big number counts up as it arrives
      const count = el.querySelector<HTMLElement>("[data-count]");
      if (count) {
        const to = Number(count.dataset.count);
        const state = { v: 0 };
        count.textContent = "0";
        tl.to(state, { v: to, duration: MENU_OPEN * 1.6, ease: PRIME, onUpdate: () => (count.textContent = String(Math.round(state.v))) }, 0.3);
      }

      // a slow drift of the photograph with the scroll, so the windows feel like windows
      gsap.fromTo(
        grid.querySelector("[data-photo-inner]"),
        { yPercent: -4 },
        { yPercent: 4, ease: "none", scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: true } },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" className="relative bg-paper px-[var(--m)] pb-[20vh] pt-[18vh] text-ink">
      <div className="grid gap-y-12 lg:grid-cols-5 lg:gap-x-[var(--col-pad)]">
        {/* ---- the heading and a short note: above the block on tablets and phones, at its left on wide screens ---- */}
        <div className="lg:col-span-2 lg:pr-[var(--col-pad)]">
          <p data-fade className={`${label} text-stone`}>
            Scene 04 · Express services
          </p>
          <Text>
            <h2 className="mt-5 max-w-[18ch] text-[clamp(1.75rem,3.2vw,3rem)] font-medium leading-[1.02] tracking-[-0.045em]">
              Six things I design and build, from the first sketch to the live site.
            </h2>
          </Text>
          <Text>
            <p className="mt-6 max-w-[38ch] text-[13px] leading-[1.45] tracking-[-0.01em] text-graphite lg:mt-8">
              Pick one, or hand me the whole thing. Every service on this page is done by the same person, so the
              design you sign off is the build you get.
            </p>
          </Text>
          <p data-fade className={`${label} mt-8 hidden text-stone lg:block`}>
            Hover a white tile to look through it
          </p>
        </div>

        {/* ---- the 4:5 block: three by three tiles over one photograph ---- */}
        <div className="lg:col-span-3">
          <div data-grid className="relative mx-auto grid aspect-[4/5] w-full max-w-[760px] grid-cols-3 overflow-hidden lg:ml-auto lg:mr-0">
            {/* the photograph, under every tile; white tiles cover it, windows let it through */}
            <div data-photo aria-hidden className="absolute inset-0 will-change-transform">
              <div data-photo-inner className="absolute inset-x-0 -inset-y-[5%]">
                <Image
                  src="/images/ruthwik-4k.webp"
                  quality={90}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-cover object-[50%_50%] grayscale contrast-[1.08]"
                />
              </div>
            </div>

            {TILES.map((t, i) => {
              if (t.kind === "number")
                return (
                  <div key="number" className={`${TILE} text-paper`}>
                    <span aria-hidden className="absolute inset-0 bg-ink/25 transition-colors duration-700 ease-prime group-hover:bg-ink/5" />
                    <div data-tile-copy className={PAD}>
                      <p className={`${SMALL} opacity-70`}>In numbers</p>
                      <div className="text-right">
                        <p className="text-[clamp(2.25rem,6vw,5.5rem)] font-normal leading-[0.85] tracking-[-0.06em]">
                          <span data-count={t.value}>{t.value}</span>
                          <span className="ml-1 text-[0.3em] tracking-[-0.02em]">{t.unit}</span>
                        </p>
                        <p className={`${SMALL} mt-2 opacity-80`}>{t.note}</p>
                      </div>
                    </div>
                  </div>
                );
              if (t.kind === "window")
                return (
                  <div key={`window-${i}`} aria-hidden className={TILE}>
                    <span className="absolute inset-0 bg-ink/20 transition-colors duration-700 ease-prime group-hover:bg-ink/0" />
                  </div>
                );
              if (t.kind === "cta")
                return (
                  <a key="cta" href="#contact" data-cursor="Write" className={`${TILE} text-ink`}>
                    <span aria-hidden className="absolute inset-0 bg-paper ring-1 ring-inset ring-ink/10 transition-opacity duration-700 ease-prime group-hover:opacity-0" />
                    <div data-tile-copy className={`${PAD} transition-colors duration-700 ease-prime group-hover:text-paper`}>
                      <div className={SMALL}>
                        <p className="opacity-70">07</p>
                        <p className="mt-0.5 font-medium">Your project</p>
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <p className={`${SMALL} max-w-[20ch]`}>Tell me about it ↗</p>
                        <Corner />
                      </div>
                    </div>
                  </a>
                );
              return (
                <div key={t.n} data-cursor={t.open ? undefined : "Open"} className={`${TILE} ${t.open ? "text-paper" : "text-ink"}`}>
                  {/* a white tile's cover fades off on hover; a window's shade lifts */}
                  {t.open ? (
                    <span aria-hidden className="absolute inset-0 bg-ink/30 transition-colors duration-700 ease-prime group-hover:bg-ink/10" />
                  ) : (
                    <span aria-hidden className="absolute inset-0 bg-paper ring-1 ring-inset ring-ink/10 transition-opacity duration-700 ease-prime group-hover:opacity-0" />
                  )}
                  <div data-tile-copy className={`${PAD} transition-colors duration-700 ease-prime ${t.open ? "" : "group-hover:text-paper"}`}>
                    <div className={SMALL}>
                      <p className="opacity-70">{t.n}</p>
                      <p className="mt-0.5 font-medium">{t.name}</p>
                    </div>
                    <div className="flex items-end justify-between gap-3">
                      <p className={`${SMALL} max-w-[20ch]`}>{t.gets}</p>
                      <Corner />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p data-fade className={`${label} mx-auto mt-4 flex max-w-[760px] justify-between text-stone lg:ml-auto lg:mr-0`}>
            <span>Every service, the same two hands</span>
            <span>Hyderabad · Remote</span>
          </p>
        </div>
      </div>
    </section>
  );
}
