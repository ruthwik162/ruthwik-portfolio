"use client";

import Image from "next/image";
import { useRef } from "react";
import { Developing, Duo, Index, Micro, Rule } from "@/components/bits";
import { PRIME, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { WORK } from "@/lib/me";
import { body, hook, label, pad, row } from "@/lib/type";

/*
 * ( 04 ) Selected work, as an index: one row per project between hairlines. On wide screens a 4:5 frame
 * follows the pointer over the list, showing the row under it and leaning a little with the pointer's
 * speed; the row's title slides over to make room. Phones show each picture in its row instead.
 */
export default function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;
      const list = el.querySelector<HTMLElement>("[data-list]")!;
      const frame = el.querySelector<HTMLElement>("[data-frame]")!;
      const shots = Array.from(frame.querySelectorAll<HTMLElement>("[data-shot]"));
      const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-row]"));
      if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;

      // GSAP owns the frame's scale (a Tailwind scale class would multiply with it)
      gsap.set(frame, { scale: 0.85 });
      const fx = gsap.quickTo(frame, "x", { duration: 0.6, ease: "power3.out" });
      const fy = gsap.quickTo(frame, "y", { duration: 0.6, ease: "power3.out" });
      const lean = gsap.quickTo(frame, "rotation", { duration: 0.8, ease: "power3.out" });
      let lastX = 0;
      let current = -1;
      let open = false;

      const show = (i: number) => {
        if (i === current) return;
        current = i;
        shots.forEach((s, j) =>
          gsap.to(s, { autoAlpha: j === i ? 1 : 0, scale: j === i ? 1 : 1.08, duration: 0.6, ease: PRIME, overwrite: true }),
        );
      };
      const onMove = contextSafe((e: PointerEvent) => {
        const r = list.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        if (!open) {
          open = true;
          gsap.set(frame, { x, y });
          gsap.to(frame, { autoAlpha: 1, scale: 1, duration: 0.6, ease: PRIME, overwrite: "auto" });
        }
        fx(x);
        fy(y);
        lean(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.6));
        lastX = e.clientX;
        const row = (e.target as Element).closest<HTMLElement>("[data-row]");
        if (row) show(rows.indexOf(row));
      }) as (e: PointerEvent) => void;
      const onLeave = contextSafe(() => {
        open = false;
        current = -1;
        gsap.to(frame, { autoAlpha: 0, scale: 0.85, duration: 0.5, ease: PRIME, overwrite: "auto" });
        lean(0);
      }) as () => void;
      list.addEventListener("pointermove", onMove);
      list.addEventListener("pointerleave", onLeave);
      return () => {
        list.removeEventListener("pointermove", onMove);
        list.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="px-[var(--gutter)] pb-[20vh] pt-[20vh] md:pt-[10vh]">
      <Rule />
      <div className="mt-8 grid gap-y-6 md:grid-cols-12 md:gap-x-6">
        <Index n="07" className="self-end md:col-span-2">
          The battles
        </Index>
        <div className="md:col-span-6 md:col-start-3">
          <Duo serif="Selected" sans="work." indent="0.3em" />
        </div>
        <p data-reveal className={`${body} max-w-[30ch] self-end md:col-span-3 md:col-start-10`}>
          Real clients, live sites, nothing made up.<span className="hidden md:inline"> Hover a row to see it.</span>
        </p>
      </div>

      <div data-list className="relative mt-[10vh]">
        {/* the frame that follows the pointer */}
        <div
          data-frame
          aria-hidden
          className="pointer-events-none invisible absolute left-0 top-0 z-20 hidden w-[clamp(220px,20vw,300px)] -translate-x-1/2 -translate-y-1/2 opacity-0 md:block"
        >
          <div className="relative aspect-[4/5] overflow-hidden bg-chalk">
            {WORK.map((w) => (
              <div key={w.slug} data-shot className="invisible absolute inset-0 opacity-0">
                <Image src={w.card} alt="" fill sizes="300px" className="object-cover" />
              </div>
            ))}
          </div>
        </div>

        <ol>
          {WORK.map((w, i) => {
            const inner = (
              <>
                <span className={`${label} pt-2 text-stone md:col-span-1`}>{pad(i + 1)}</span>
                {/* phones: the picture in the row */}
                <span className="relative col-span-2 mb-2 block aspect-[16/10] overflow-hidden bg-chalk md:hidden">
                  <Developing />
                  <Image src={w.cover} alt={`${w.title}, the live site`} fill sizes="90vw" className="object-cover" />
                </span>
                <span className="col-span-2 md:col-span-5">
                  <span className={`${row} block transition-transform duration-700 ease-prime md:group-hover:translate-x-[clamp(140px,12vw,180px)]`}>
                    {w.title}
                  </span>
                </span>
                <span className={`${body} col-span-2 max-w-[42ch] md:col-span-4`}>{w.line}</span>
                <span className="col-span-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 md:col-span-2 md:flex-col md:items-end md:gap-y-3 md:text-right">
                  <span className={`${hook}`}>{w.tag}</span>
                  <span className={`${label} text-stone`}>
                    {w.place} · {w.year}
                  </span>
                  <span className={`${label} whitespace-nowrap md:mt-auto`}>
                    {w.url ? (
                      <span className="inline-flex items-center gap-1">
                        See it live <span className="transition-transform duration-500 ease-prime group-hover:rotate-45">↗</span>
                      </span>
                    ) : (
                      <span className="text-stone">Under construction</span>
                    )}
                  </span>
                </span>
              </>
            );
            const rowClass = "group grid grid-cols-2 gap-x-4 gap-y-3 border-t border-ink/12 py-8 md:grid-cols-12 md:gap-x-6 md:py-10";
            return (
              <li key={w.slug} data-row data-reveal className="last:border-b last:border-ink/12">
                {w.url ? (
                  <a href={w.url} target="_blank" rel="noreferrer" data-cursor="Open" className={rowClass}>
                    {inner}
                  </a>
                ) : (
                  <div data-cursor="Soon" className={rowClass}>
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <Micro className="mt-10 md:ml-[calc((100%-11*1.5rem)/12*3+3*1.5rem)]">
        Four projects. Every one of them still makes me open the inspector.
      </Micro>
    </section>
  );
}
