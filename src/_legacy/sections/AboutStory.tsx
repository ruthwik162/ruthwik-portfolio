"use client";

import { useRef } from "react";
import Text from "@/components/Text";
import VoiceCloud from "@/components/VoiceCloud";
import { ensureSmoother, gsap, MENU_OPEN, ONCE, PRIME, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { EMAIL, SHORT, WORK } from "@/lib/me";
import { body12, h40, label, pill } from "@/lib/type";

/*
 * Scene 03, the voice-over. A layer is held over the whole scene: a navy point cloud (VoiceCloud) that
 * changes shape with every line (sphere, wave, ring, grid, his initials), the scene's corners, a timecode
 * and a hairline that fills with the scroll. The lines scroll past it, one screen each, and rise into place
 * line by line through Text.
 *
 * After it, the facts on the five-column grid: a label and the way in at the left, four counters across
 * columns 2 to 5 between hairlines, each running up once as it arrives. All on the One Prime navbar's curve.
 */

const LINES = [
  "I’m Ruthwik.",
  "I design interfaces, and then I write the code behind them.",
  "So what you approve on the call is what ships.",
  "A hospital, a salon, a silk house, and a studio of my own.",
  "Different worlds, one rule: if it doesn’t feel good to use, it isn’t finished.",
];

const FACTS = [
  { n: WORK.length, pad: 2, label: "Live projects, every one of them real" },
  { n: 2, pad: 2, label: "Founders at One Prime Studio" },
  { n: 2024, pad: 4, label: "The year the studio started" },
  { n: 300, pad: 3, label: "Milliseconds after a click I obsess over" },
];

/** a scroll position as a film timecode, a second for every tenth of the scene */
const timecode = (p: number) => {
  const s = Math.round(p * LINES.length * 4);
  return `00:00:${String(s).padStart(2, "0")}`;
};

export default function AboutStory() {
  const root = useRef<HTMLElement>(null);
  // how far through the scene, read by the cloud every frame
  const progress = useRef(0);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ensureSmoother();
      const stage = el.querySelector<HTMLElement>("[data-stage]")!;
      const layer = stage.querySelector<HTMLElement>("[data-layer]")!;
      const clock = stage.querySelector<HTMLElement>("[data-clock]")!;
      const fill = stage.querySelector<HTMLElement>("[data-fill]")!;

      // ---- the cloud and the corners are held over the whole scene while the lines scroll past them;
      // the scroll is the scene's progress: the cloud's shape, the timecode, the fill ----
      ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: "bottom bottom",
        pin: layer,
        pinSpacing: false,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress.current = self.progress;
          clock.textContent = timecode(self.progress);
          fill.style.transform = `scaleX(${self.progress})`;
        },
      });
      if (prefersReducedMotion()) return;

      // ---- the facts run up once, as they come into view ----
      el.querySelectorAll<HTMLElement>("[data-count]").forEach((node) => {
        const to = Number(node.dataset.count);
        const width = Number(node.dataset.pad);
        const from = to > 1000 ? to - 24 : 0;
        const state = { v: from };
        node.textContent = String(from).padStart(width, "0");
        gsap.to(state, {
          v: to,
          duration: MENU_OPEN * 1.4,
          ease: PRIME,
          onUpdate: () => (node.textContent = String(Math.round(state.v)).padStart(width, "0")),
          scrollTrigger: { trigger: node, start: "top 88%", ...ONCE },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-paper text-ink">
      {/* ---- the voice-over: a held layer (the cloud, the corners, the timecode) over a column of lines,
           one screen each, that scroll past it and rise into place through Text ---- */}
      <div data-stage className="relative">
        <div data-layer className="relative h-svh overflow-hidden px-[var(--m)]">
          <VoiceCloud progress={progress} className="absolute inset-0" />
          <div className="absolute inset-x-[var(--m)] bottom-[calc(var(--gutter)+8px)]">
            <div className={`${label} flex justify-between text-stone`}>
              <span data-clock className="tabular-nums">
                00:00:00
              </span>
              <span>Keep scrolling, he&rsquo;s still talking</span>
            </div>
            <div className="mt-3 h-px bg-ink/10">
              <div data-fill className="h-full origin-left scale-x-0 bg-ink" />
            </div>
          </div>
        </div>

        {/* the lines overlay the held layer: pulled up over it by its own height */}
        <div className="relative z-10 -mt-[100svh]">
          {LINES.map((l, i) => (
            <div key={l} className="flex h-svh min-h-[560px] items-center justify-center px-[var(--m)]">
              <div className="w-full max-w-[min(92vw,780px)] text-center">
                <p className={`${label} mb-5 text-stone`}>
                  0{i + 1} / 0{LINES.length}
                </p>
                <Text scrollStart="top 72%">
                  <p className={`${h40} [text-shadow:0_0_14px_#fff,0_0_28px_#fff]`}>{l}</p>
                </Text>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---- the facts, on the five-column grid ---- */}
      <div className="grid grid-cols-2 gap-y-10 px-[var(--m)] pb-[22vh] pt-[16vh] md:grid-cols-5">
        <div className="col-span-2 pr-[var(--col-pad)] md:col-span-1">
          <p className={`${label} text-stone`}>In numbers</p>
          <Text>
            <p className={`${body12} mt-3 max-w-[22ch] text-ink`}>Got something that should feel better than it does?</p>
          </Text>
          <a
            href={`mailto:${EMAIL}`}
            data-cursor="Write"
            className={`${pill} mt-5 border-ink bg-ink text-paper hover:bg-transparent hover:text-ink`}
          >
            Write to me
            <span aria-hidden className="transition-transform duration-500 ease-prime group-hover:rotate-45">
              ↗
            </span>
          </a>
        </div>
        {FACTS.map((f) => (
          <div key={f.label} className="border-t border-ink/15 pr-[var(--col-pad)] pt-4">
            <p className={h40}>
              <span data-count={f.n} data-pad={f.pad}>
                {String(f.n).padStart(f.pad, "0")}
              </span>
            </p>
            <Text>
              <p className={`${body12} mt-2 max-w-[20ch]`}>{f.label}</p>
            </Text>
          </div>
        ))}
      </div>
    </section>
  );
}
