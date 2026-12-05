"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import Text from "@/components/Text";
import { gsap, holdScroll, MENU_CLOSE, MENU_OPEN, prefersReducedMotion, PRIME } from "@/lib/gsap";
import type { Project } from "@/lib/projects";
import { PROJECTS } from "@/lib/projects";
import { label } from "@/lib/type";

/*
 * A project, opened from its card in Recent work. The card's picture lifts off the page from exactly where it
 * was pinned and flies to its place in the sheet as a WebGL sheet of paper: a plane in three.js, one unit to
 * a CSS pixel, that travels from the card's rectangle to the sheet's, straightens out of the card's tilt,
 * bows gently while it is in the air and comes into colour as it lands. The page behind blurs to white.
 * Then the real picture takes over from it and the details rise in, laid out like the About section:
 *
 *   column 1        the facts (client, place, year, scope, the live site) as hairline rows
 *   columns 2–3     the picture
 *   columns 4–5     the title, the summary and the story parts
 *   under them      the 4K capture of the live site, full width, and the other shots
 *
 * Closing scrolls the sheet back to its top, the paper flies back to the card's place, and the
 * blur clears. Escape or the close button close it. The page is held still while it is open; the sheet
 * scrolls on its own (data-own-scroll).
 */

const VERT = /* glsl */ `
  uniform vec2 uSize;
  uniform float uBend;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.xy *= uSize;
    // bowing in the air: the middle comes toward you, more along the long side
    float bow = sin(uv.y * 3.14159) * 0.6 + sin(uv.x * 3.14159) * 0.4;
    p.z += uBend * bow * max(uSize.x, uSize.y) * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uGray;
  uniform float uBend;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    float g = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    vec3 col = mix(c.rgb, vec3(g), uGray);
    // a soft sheen along the bow while it flies
    col += uBend * 0.06 * sin(vUv.y * 3.14159);
    gl_FragColor = vec4(col, 1.0);
  }
`;

type Rect = { x: number; y: number; w: number; h: number; rot: number };
const rectOf = (el: Element, rot = 0): Rect => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rot };
};

export default function ProjectSheet({
  project,
  open,
  from,
  onClose,
  onClosed,
}: {
  project: Project | null;
  open: boolean;
  /** where the card's picture is on the page now, and its tilt in degrees */
  from: () => Rect | null;
  onClose: () => void;
  onClosed: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !project) return;
    const still = prefersReducedMotion();
    const veil = el.querySelector<HTMLElement>("[data-veil]")!;
    const sheet = el.querySelector<HTMLElement>("[data-sheet]")!;
    const slot = el.querySelector<HTMLElement>("[data-slot]")!;
    const canvas = el.querySelector<HTMLCanvasElement>("canvas")!;
    const items = el.querySelectorAll<HTMLElement>("[data-in]");

    // the paper: a plane, one unit to a CSS pixel at z = 0
    const W = window.innerWidth;
    const H = window.innerHeight;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    const camera = new THREE.PerspectiveCamera(30, W / H, 1, 6000);
    camera.position.z = H / 2 / Math.tan(THREE.MathUtils.degToRad(15));
    const scene = new THREE.Scene();
    const uniforms = {
      uMap: { value: null as THREE.Texture | null },
      uSize: { value: new THREE.Vector2(1, 1) },
      uBend: { value: 0 },
      uGray: { value: 1 },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 24, 30), mat);
    scene.add(plane);
    const place = (r: Rect) => {
      plane.position.set(r.x - W / 2, H / 2 - r.y, 0);
      plane.rotation.z = -THREE.MathUtils.degToRad(r.rot);
      uniforms.uSize.value.set(r.w, r.h);
    };
    const draw = () => renderer.render(scene, camera);

    // the flight: t = 0 at the card, 1 in the sheet
    const fly = (a: Rect, b: Rect, t: number) => {
      const lerp = (x: number, y: number) => x + (y - x) * t;
      place({ x: lerp(a.x, b.x), y: lerp(a.y, b.y), w: lerp(a.w, b.w), h: lerp(a.h, b.h), rot: lerp(a.rot, b.rot) });
      uniforms.uBend.value = Math.sin(t * Math.PI);
      uniforms.uGray.value = 1 - t;
      draw();
    };

    let tl: gsap.core.Timeline | null = null;
    let alive = true;
    const texture = new THREE.TextureLoader().loadAsync(project.card).then((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      uniforms.uMap.value = tex;
      return tex;
    });

    if (open) {
      holdScroll("sheet", true);
      sheet.scrollTop = 0;
      gsap.set(sheet, { autoAlpha: 1 });
      gsap.set(slot, { autoAlpha: 0 });
      gsap.set(items, { autoAlpha: 0, y: 18 });
      texture.then(() => {
        if (!alive) return;
        const a = from();
        const b = rectOf(slot);
        const s = { t: 0 };
        canvas.style.visibility = "visible";
        tl = gsap
          .timeline({ defaults: { ease: PRIME } })
          .to(veil, { autoAlpha: 1, duration: still ? 0 : MENU_OPEN * 0.8, ease: "power2.out" }, 0)
          .to(s, { t: 1, duration: still || !a ? 0 : MENU_OPEN * 1.3, onUpdate: () => a && fly(a, b, s.t) }, 0)
          .set(slot, { autoAlpha: 1 })
          .set(canvas, { visibility: "hidden" })
          .to(items, { autoAlpha: 1, y: 0, duration: still ? 0 : MENU_OPEN, stagger: 0.05 }, "<");
      });
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
      window.addEventListener("keydown", onKey);
      return () => {
        alive = false;
        window.removeEventListener("keydown", onKey);
        tl?.kill();
      };
    }

    // closing: back to the top of the sheet, the paper flies back to the card, the blur clears
    texture.then(() => {
      if (!alive) return;
      const b = rectOf(slot);
      const a = from();
      const s = { t: 1 };
      tl = gsap
        .timeline({
          defaults: { ease: PRIME },
          onComplete: () => {
            holdScroll("sheet", false);
            onClosed();
          },
        })
        .to(items, { autoAlpha: 0, duration: still ? 0 : 0.3 }, 0)
        .to(sheet, { scrollTop: 0, duration: still ? 0 : 0.4, ease: "power2.inOut" }, 0)
        .call(() => {
          fly(a ?? b, rectOf(slot), 1);
          canvas.style.visibility = "visible";
          gsap.set(slot, { autoAlpha: 0 });
        })
        .to(s, { t: 0, duration: still || !a ? 0 : MENU_CLOSE * 1.2, onUpdate: () => fly(a ?? b, b, s.t) })
        .to(veil, { autoAlpha: 0, duration: still ? 0 : MENU_CLOSE * 0.7, ease: "power2.in" }, "<0.2")
        .set([canvas], { visibility: "hidden" })
        .set(sheet, { autoAlpha: 0 });
    });
    return () => {
      alive = false;
      tl?.kill();
      renderer.dispose();
      mat.dispose();
      plane.geometry.dispose();
      texture.then((t) => t.dispose());
    };
  }, [open, project, from, onClose, onClosed]);

  // never leave the page held if the sheet goes away mid-way
  useEffect(() => () => holdScroll("sheet", false), []);

  if (!project || typeof document === "undefined") return null;
  const row = "flex items-baseline justify-between gap-4 border-t border-ink/15 py-2";

  return createPortal(
    <div ref={root} className="fixed inset-0 z-[80]">
      <div data-veil onClick={onClose} className="invisible absolute inset-0 bg-paper/75 opacity-0 backdrop-blur-xl" />
      <canvas aria-hidden className="pointer-events-none invisible absolute inset-0 z-20 h-full w-full" />

      <div
        data-sheet
        data-own-scroll
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        className="invisible absolute inset-0 z-10 overflow-y-auto overscroll-contain px-[var(--m)] pb-[14vh] pt-[calc(var(--nav-h)+12px)] text-ink opacity-0 [scrollbar-width:none]"
      >
        {/* the slate, and the way out */}
        <div data-in className={`${label} flex items-center justify-between text-stone`}>
          <p>
            Case · {project.n} / {String(PROJECTS.length).padStart(2, "0")}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="group inline-flex items-center gap-2 rounded-full px-3 py-[5px] text-ink ring-1 ring-inset ring-ink/20 transition-colors duration-500 ease-prime hover:bg-ink hover:text-paper"
          >
            Back to the work
            <svg aria-hidden viewBox="0 0 10 10" className="h-2 w-2 transition-transform duration-500 ease-prime group-hover:rotate-90" fill="none" stroke="currentColor" strokeWidth={1.4}>
              <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
            </svg>
          </button>
        </div>

        {/* the facts | the picture | the words */}
        <div className="mt-[6vh] grid gap-y-10 md:grid-cols-5 md:gap-x-[var(--col-pad)]">
          <dl data-in className="order-3 md:order-none md:col-span-1">
            {[
              ["Client", project.title],
              ["Place", project.place],
              ["Year", project.year],
            ].map(([k, v]) => (
              <div key={k} className={row}>
                <dt className={`${label} text-stone`}>{k}</dt>
                <dd className="text-right text-[13px] tracking-[-0.01em]">{v}</dd>
              </div>
            ))}
            <div className="border-t border-ink/15 py-2">
              <dt className={`${label} text-stone`}>Scope</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {project.scope.map((s) => (
                  <span key={s} className="rounded-full px-2 py-[2px] text-[11px] ring-1 ring-inset ring-ink/15">
                    {s}
                  </span>
                ))}
              </dd>
            </div>
            <div className="border-y border-ink/15 py-2">
              {project.url ? (
                <a href={project.url} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between text-[13px]">
                  See it live
                  <span aria-hidden className="transition-transform duration-500 ease-prime group-hover:rotate-45">
                    ↗
                  </span>
                </a>
              ) : (
                <p className={`${label} text-stone`}>{project.slug === "crm" ? "Staff only, in use" : "Live soon"}</p>
              )}
            </div>
          </dl>

          <div className="md:col-span-2">
            <div data-slot className="relative aspect-[4/5] overflow-hidden bg-chalk">
              <Image src={project.card} alt={`${project.title}, ${project.tag}`} fill quality={90} sizes="(min-width: 768px) 40vw, 92vw" className="object-cover" />
            </div>
          </div>

          <div className="md:col-span-2">
            <p data-in className={`${label} text-stone`}>
              {project.tag}
            </p>
            <h2 data-in className="mt-4 text-[clamp(1.75rem,2.78vw,2.5rem)] font-medium leading-[1.02] tracking-[-0.045em]">
              {project.title}
            </h2>
            <div data-in>
              <Text animateOnScroll={false} delay={0.2}>
                <p className="mt-6 indent-[2em] text-[13px] leading-[1.5] tracking-[-0.01em] text-graphite">{project.summary}</p>
              </Text>
            </div>
            <ol data-in className="mt-8">
              {project.story.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2rem_1fr] border-t border-ink/15 py-3 last:border-b">
                  <span className={`${label} pt-[2px] text-stone`}>0{i + 1}</span>
                  <div>
                    <p className="text-[15px] font-medium tracking-[-0.02em]">{s.title}</p>
                    <p className="mt-1 text-[12px] leading-[1.5] tracking-[-0.01em] text-graphite">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* the live site at 4K, full width, then the other shots */}
        <figure data-in className="mt-[10vh]">
          <div className="relative aspect-[16/10] overflow-hidden bg-chalk">
            <Image src={project.hero} alt={`${project.title}, the live site`} fill quality={90} sizes="100vw" className="object-cover object-top" />
          </div>
          <figcaption className={`${label} mt-3 flex justify-between text-stone`}>
            <span>The live site</span>
            <span>{project.url ? "Captured at 4K" : project.slug === "crm" ? "The CRM, in use" : "The studio's own"}</span>
          </figcaption>
        </figure>
        <div className="mt-[6vh] grid items-start gap-[var(--col-pad)] md:grid-cols-2">
          {project.shots.map((s) => (
            <div key={s.src} data-in className={`relative overflow-hidden bg-chalk ${s.ratio === "4/5" ? "aspect-[4/5]" : s.ratio === "16/10" ? "aspect-[16/10]" : "aspect-[900/580]"}`}>
              <Image src={s.src} alt={s.alt} fill quality={90} sizes="(min-width: 768px) 48vw, 92vw" className="object-cover object-top" />
            </div>
          ))}
        </div>

        {/* the next one */}
        <p data-in className={`${label} mt-[10vh] flex justify-between text-stone`}>
          <span>
            Case {project.n} of {String(PROJECTS.length).padStart(2, "0")}
          </span>
          <button type="button" onClick={onClose} className="text-ink underline decoration-1 underline-offset-[3px]">
            Back to the work ↑
          </button>
        </p>
      </div>
    </div>,
    document.body,
  );
}
