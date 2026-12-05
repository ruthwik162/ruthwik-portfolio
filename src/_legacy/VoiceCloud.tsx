"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/*
 * A navy point cloud on white that changes shape with the voice-over: one shape per line, and the scroll
 * moves it from one to the next. Every shape has the same number of points, so a change is just each point
 * travelling to its place in the next shape (eased, so it gathers rather than slides).
 *
 *   sphere → wave → ring → grid → his initials ("NR", drawn on a canvas and sampled)
 *
 * The cloud turns slowly on its own and leans a little toward the pointer. It draws only while on screen,
 * on the gsap ticker, at no more than 2x pixel ratio. `progress` is read every frame (0..1 through the
 * scene), so the parent drives it from its own ScrollTrigger.
 */

const N = 5200;

const sphere = () => {
  const a = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = i * Math.PI * (3 - Math.sqrt(5)); // the golden angle: an even spread
    a.set([Math.cos(t) * r * 1.05, y * 1.05, Math.sin(t) * r * 1.05], i * 3);
  }
  return a;
};

const wave = () => {
  const a = new Float32Array(N * 3);
  const side = Math.ceil(Math.sqrt(N));
  for (let i = 0; i < N; i++) {
    const x = ((i % side) / side - 0.5) * 3.2;
    const z = (Math.floor(i / side) / side - 0.5) * 3.2;
    a.set([x, Math.sin(x * 2.2) * 0.22 + Math.cos(z * 1.8) * 0.18 - 0.1, z], i * 3);
  }
  return a;
};

const ring = () => {
  const a = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const u = (i / N) * Math.PI * 2 * 1;
    const v = ((i * 7.31) % 1) * Math.PI * 2;
    const R = 1.05;
    const r = 0.28;
    a.set([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)], i * 3);
  }
  return a;
};

const grid = () => {
  const a = new Float32Array(N * 3);
  const side = Math.ceil(Math.cbrt(N));
  for (let i = 0; i < N; i++) {
    const x = i % side;
    const y = Math.floor(i / side) % side;
    const z = Math.floor(i / (side * side));
    a.set([(x / (side - 1) - 0.5) * 1.7, (y / (side - 1) - 0.5) * 1.7, (z / (side - 1) - 0.5) * 1.7], i * 3);
  }
  return a;
};

/** the initials, drawn bold on a canvas and sampled into points, with a little depth */
const initials = (text: string) => {
  const c = document.createElement("canvas");
  c.width = 520;
  c.height = 260;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#000";
  g.font = `500 210px ${getComputedStyle(document.body).fontFamily}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 260, 140);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const hits: [number, number][] = [];
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 128) hits.push([x, y]);
  const a = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const [x, y] = hits[Math.floor((i / N) * hits.length)] ?? [260, 130];
    a.set([(x / c.width - 0.5) * 3.2 + (Math.random() - 0.5) * 0.01, (0.5 - y / c.height) * 1.6, (Math.random() - 0.5) * 0.18], i * 3);
  }
  return a;
};

const ease = (t: number) => t * t * (3 - 2 * t);

export default function VoiceCloud({ progress, className = "" }: { progress: { current: number }; className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = prefersReducedMotion();
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = "block h-full w-full";
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(0, 0, 6.2);

    const shapes = [sphere(), wave(), ring(), grid(), initials("NR")];
    const pos = new Float32Array(N * 3);
    pos.set(shapes[0]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    // a per-point delay, so a change ripples through the cloud instead of moving as one
    const delay = new Float32Array(N);
    for (let i = 0; i < N; i++) delay[i] = Math.random() * 0.35;
    const mat = new THREE.PointsMaterial({ color: 0x08064e, size: 0.022, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false });
    const cloud = new THREE.Points(geo, mat);
    scene.add(cloud);

    const size = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      // keep the cloud inside narrow screens
      camera.position.z = w < h ? 6.2 * (h / w) * 0.75 : 6.2;
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();

    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      lean.tx = ((e.clientX / window.innerWidth) * 2 - 1) * 0.35;
      lean.ty = ((e.clientY / window.innerHeight) * 2 - 1) * 0.2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let spin = 0;
    let last = performance.now();
    const frame = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // where in the scene: between shape k and k+1, at f
      const p = gsap.utils.clamp(0, 1, progress.current) * (shapes.length - 1);
      const k = Math.min(Math.floor(p), shapes.length - 2);
      const f = p - k;
      const A = shapes[k];
      const B = shapes[k + 1];
      for (let i = 0; i < N; i++) {
        const t = ease(gsap.utils.clamp(0, 1, (f - delay[i]) / 0.65));
        const j = i * 3;
        pos[j] = A[j] + (B[j] - A[j]) * t;
        pos[j + 1] = A[j + 1] + (B[j + 1] - A[j + 1]) * t;
        pos[j + 2] = A[j + 2] + (B[j + 2] - A[j + 2]) * t;
      }
      geo.attributes.position.needsUpdate = true;
      const k2 = 1 - Math.exp(-dt * 4);
      lean.x += (lean.tx - lean.x) * k2;
      lean.y += (lean.ty - lean.y) * k2;
      // the initials face you; every other shape turns slowly
      spin += dt * 0.25;
      const facing = gsap.utils.clamp(0, 1, p - (shapes.length - 2));
      cloud.rotation.y = (spin % (Math.PI * 2)) * (1 - facing) + lean.x;
      cloud.rotation.x = 0.35 * (1 - facing) + lean.y;
      renderer.render(scene, camera);
    };

    if (still) {
      frame();
    }
    // draw only while it can be seen
    let running = false;
    const run = (on: boolean) => {
      if (on === running || still) return;
      running = on;
      if (on) {
        last = performance.now();
        gsap.ticker.add(frame);
      } else gsap.ticker.remove(frame);
    };
    const io = new IntersectionObserver(([e]) => run(e.isIntersecting));
    io.observe(el);

    return () => {
      run(false);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div ref={box} aria-hidden className={className} />;
}
