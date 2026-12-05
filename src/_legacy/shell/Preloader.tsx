"use client";

import { useEffect, useRef, useState } from "react";
import { PRIME, gsap, holdScroll, prefersReducedMotion } from "@/lib/gsap";
import { finishIntro } from "@/lib/signals";

/*
 * The first screen: a white sheet with a navy counter that follows what has really loaded (the page's images
 * and the fonts), never faster than a short minimum so it reads. At 100 the words change, then the sheet
 * leaves as Bayer-dithered white squares dissolving from the bottom edge up, the same dither language as
 * One Prime's seams. The canvas only draws during that rise and is removed after.
 */

// the 4x4 Bayer matrix, as thresholds in 0..1
const BAYER = [
  [0, 12, 3, 15],
  [8, 4, 11, 7],
  [2, 14, 1, 13],
  [10, 6, 9, 5],
].map((row) => row.map((r) => (r + 0.5) / 16));

const MIN_TIME = 1.6;

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    // reduced motion: the sheet is never shown (globals.css), the page is there at once
    if (prefersReducedMotion()) {
      finishIntro();
      return;
    }
    const sheet = el;

    holdScroll("preloader", true);
    const counter = el.querySelector<HTMLElement>("[data-count]")!;
    const bar = el.querySelector<HTMLElement>("[data-bar]")!;
    const words = el.querySelector<HTMLElement>("[data-words]")!;
    const canvas = el.querySelector<HTMLCanvasElement>("canvas")!;

    // what there is to wait for: the page's eager images (lazy ones load only once scrolled to, so
    // waiting on them would stall the count), and the fonts
    const imgs = Array.from(document.images).filter((img) => img.loading !== "lazy");
    let loaded = 0;
    const total = imgs.length + 1;
    const tick = () => (loaded = Math.min(total, loaded + 1));
    imgs.forEach((img) => {
      if (img.complete) tick();
      else {
        img.addEventListener("load", tick, { once: true });
        img.addEventListener("error", tick, { once: true });
      }
    });
    document.fonts.ready.then(tick);

    const shown = { v: 0 };
    const start = performance.now();
    let leaving = false;
    // the counter eases toward the real share loaded, capped by the minimum time; the easing is by elapsed
    // time, not per frame, so a slow or throttled screen counts at the same pace
    let prev = start;
    const follow = () => {
      const now = performance.now();
      const dt = Math.min((now - prev) / 1000, 0.5);
      prev = now;
      const byTime = Math.min(1, (now - start) / 1000 / MIN_TIME);
      const target = Math.min(loaded / total, byTime);
      shown.v += (target - shown.v) * (1 - Math.exp(-dt * 8));
      if (target >= 1 && shown.v > 0.995) shown.v = 1;
      counter.textContent = String(Math.round(shown.v * 100)).padStart(3, "0");
      bar.style.transform = `scaleX(${shown.v})`;
      if (shown.v === 1 && !leaving) {
        leaving = true;
        leave();
      }
    };
    gsap.ticker.add(follow);
    // never hold anyone for more than a few seconds, whatever is still loading
    const bail = window.setTimeout(() => (loaded = total), 6000);

    let rise: gsap.core.Timeline | null = null;
    function leave() {
      gsap.ticker.remove(follow);
      words.textContent = "Camera. Action.";

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = window.innerWidth;
      const H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const ctx = canvas.getContext("2d")!;
      ctx.scale(dpr, dpr);
      const cell = W < 768 ? 12 : 16;
      const cols = Math.ceil(W / cell);
      const rows = Math.ceil(H / cell);
      const state = { p: 0 };
      // the sheet is white, so the squares are too: the page appears through them as they go
      const ink = getComputedStyle(document.documentElement).getPropertyValue("--color-paper").trim() || "#ffffff";
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = ink;
        for (let j = 0; j < rows; j++) {
          // lower rows go first: the front rises; the Bayer rank breaks its edge into squares
          const rowAt = 1 - j / rows;
          for (let i = 0; i < cols; i++) {
            const t = rowAt * 0.72 + BAYER[j % 4][i % 4] * 0.28;
            if (state.p < t) ctx.fillRect(i * cell, j * cell, cell, cell);
          }
        }
      };

      rise = gsap
        .timeline({
          onComplete: () => {
            holdScroll("preloader", false);
            setGone(true);
          },
        })
        .to(sheet.querySelectorAll("[data-pre-item]"), { autoAlpha: 0, y: -12, duration: 0.5, stagger: 0.04, ease: PRIME }, 0.45)
        .call(
          () => {
            draw();
            canvas.style.visibility = "visible";
            sheet.style.background = "transparent";
          },
          undefined,
          0.9,
        )
        .to(state, { p: 1, duration: 1.3, ease: PRIME, onUpdate: draw }, 0.9)
        // the page starts arriving while the last squares are still going
        .call(finishIntro, undefined, 1.35);
    }

    return () => {
      gsap.ticker.remove(follow);
      window.clearTimeout(bail);
      rise?.kill();
      holdScroll("preloader", false);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      data-preloader
      aria-hidden
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-paper p-[var(--gutter)] text-ink"
    >
      <canvas className="pointer-events-none invisible absolute inset-0 h-full w-full" />
      <div className="relative flex justify-between text-[10px] uppercase tracking-[-0.005em] md:text-[11px]">
        <p data-pre-item>A One Prime production</p>
        <p data-pre-item>Reel 01 · Nagaruthwik</p>
      </div>
      <div className="relative">
        <div className="flex items-end justify-between gap-6">
          <p
            data-pre-item
            data-count
            className="text-[clamp(5rem,18vw,15rem)] font-normal leading-[0.8] tracking-[-0.06em] tabular-nums"
          >
            000
          </p>
          <p data-pre-item data-words className="mb-2 max-w-[18ch] text-right text-[11px] uppercase leading-[1.3] tracking-[-0.005em] md:text-[12px]">
            Lights.
          </p>
        </div>
        <div data-pre-item className="mt-5 h-px bg-ink/10">
          <div data-bar className="h-full origin-left scale-x-0 bg-ink" />
        </div>
      </div>
    </div>
  );
}
