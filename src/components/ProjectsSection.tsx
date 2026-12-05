"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PROJECTS_DATA, type ProjectItem } from "@/content/projects";
import { gsap, PRIME, PRIME_DURATION, prefersReducedMotion } from "@/lib/gsap";
import { GRID_CONTAINER, GRID_TRACKS } from "@/lib/grid";
import { ArrowIcon } from "./ArrowIcon";
import ProjectDrawer from "./ProjectDrawer";

const vangaSafe = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

interface ShaderCommission {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  category: string;
  microTag: string;
  year: string;
  image: string;
  isCutout?: boolean;
  projectData: ProjectItem;
}

const COMMISSIONS: ShaderCommission[] = [
  {
    id: "maera-makeover",
    number: "01",
    title: "MAERA MAKEOVER & ACADEMY",
    shortTitle: "Maera Studio",
    category: "SaaS & CRM",
    microTag: "+45% BOOKINGS",
    year: "2026",
    image: "/images/work/maera-editorial.jpg",
    projectData: { ...PROJECTS_DATA[0], number: "01", image: "/images/work/maera-editorial.jpg" },
  },
  {
    id: "okasa-designs",
    number: "02",
    title: "OKASA DESIGNS",
    shortTitle: "Okasa Designs",
    category: "Spatial Design",
    microTag: "LENIS · 60 FPS",
    year: "2025",
    image: "/images/work/okasa-editorial.jpg",
    projectData: { ...PROJECTS_DATA[1], number: "02", image: "/images/work/okasa-editorial.jpg" },
  },
  {
    id: "jeeva-hospital",
    number: "03",
    title: "JEEVA MULTISPECIALITY",
    shortTitle: "Jeeva Hospital",
    category: "Healthcare ERP",
    microTag: "10K+ OPD FLOWS",
    year: "2025",
    image: "/images/work/jeeva-editorial.webp",
    isCutout: true,
    projectData: { ...PROJECTS_DATA[2], number: "03", image: "/images/work/jeeva-editorial.webp" },
  },
  {
    id: "netha-silks",
    number: "04",
    title: "NETHA SILKS & CO",
    shortTitle: "Netha Silks",
    category: "E-Commerce",
    microTag: "3.2X CHECKOUT",
    year: "2025",
    image: "/images/work/netha-editorial.jpg",
    projectData: { ...PROJECTS_DATA[4], number: "04", image: "/images/work/netha-editorial.jpg" },
  },
];




const line = "flex items-center gap-[0.28em] whitespace-nowrap";

/* ---------- Shared Three.js Scroll-Warp + Parallax Shaders ---------- */
const CARD_VERT = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Arch deformation & subtle z-lift synchronized cleanly with scroll inertia
    float arch = sin(uv.x * 3.14159265) * uVelocity;
    pos.y += arch * 0.042;
    pos.z += sin(uv.y * 3.14159265) * abs(uVelocity) * 14.0 + uHover * 6.0;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uProgress;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uDim;
  uniform float uIsCutout;
  uniform vec2 uScaleUv;
  uniform vec2 uMouse;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * uScaleUv;
    float parallaxY = (uProgress - 0.5) * 0.065;

    if (uIsCutout > 0.5) {
      float zoomContain = mix(0.86, 0.92, uHover);
      centered = centered / zoomContain + vec2(0.0, parallaxY * 0.4) + uMouse * (0.008 * uHover);
    } else {
      float zoomCover = mix(1.07, 1.13, uHover);
      centered = centered / zoomCover + vec2(0.0, parallaxY) + uMouse * (0.012 * uHover);
    }

    vec2 uv = centered + 0.5;
    vec3 col;

    if (uIsCutout > 0.5) {
      float distCenter = length(vUv - vec2(0.5, 0.58));
      vec3 bg = mix(
        vec3(0.96, 0.97, 0.98),
        vec3(0.82, 0.86, 0.88),
        smoothstep(0.08, 0.82, distCenter)
      );
      col = bg;
      if (uHasMap > 0.5 && uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0) {
        vec4 tex = texture2D(uMap, uv);
        col = mix(bg, tex.rgb, tex.a);
      }
    } else if (uHasMap < 0.5) {
      col = vec3(0.95);
    } else {
      // Micro chromatic split synchronized strictly with active scroll speed
      float shift = clamp(uVelocity, -1.0, 1.0) * 0.007;
      vec2 uvR = clamp(vec2(uv.x, uv.y + shift), 0.002, 0.998);
      vec2 uvG = clamp(uv, 0.002, 0.998);
      vec2 uvB = clamp(vec2(uv.x, uv.y - shift), 0.002, 0.998);
      col = vec3(
        texture2D(uMap, uvR).r,
        texture2D(uMap, uvG).g,
        texture2D(uMap, uvB).b
      );
    }

    // Subtle tone softening when focusing another commission
    col = mix(col, vec3(1.0), uDim * 0.4);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Dots({ count = 2 }: { count?: 1 | 2 }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[0.1em] align-middle">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="inline-block w-[0.62em] h-[0.62em] rounded-full bg-current shrink-0"
        />
      ))}
    </span>
  );
}

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointerRefs = useRef<{ tx: number; ty: number; x: number; y: number }[]>(
    COMMISSIONS.map(() => ({ tx: 0, ty: 0, x: 0, y: 0 }))
  );

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [scrollActiveIdx, setScrollActiveIdx] = useState<number>(0);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const hoveredRef = useRef<number | null>(null);
  useEffect(() => {
    hoveredRef.current = hoveredIdx;
  }, [hoveredIdx]);

  /* Mirrors the scroll-active card so the WebGL tick can read it without re-subscribing (used on touch devices) */
  const scrollActiveRef = useRef(0);
  useEffect(() => {
    scrollActiveRef.current = scrollActiveIdx;
  }, [scrollActiveIdx]);

  /* ---------- Entrance Reveals + Scroll-Driven Center Spy ---------- */
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion()) {
        gsap.from(".proj-anim", {
          y: 14,
          autoAlpha: 0,
          duration: PRIME_DURATION,
          stagger: 0.045,
          ease: PRIME,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
            once: true,
          },
        });
      }
    }, root);

    let activeTrack = 0;
    const checkClosestCard = () => {
      const center = window.innerHeight * 0.5;
      let bestIdx = 0;
      let bestDist = Infinity;
      slotRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const mid = r.top + r.height * 0.5;
        const dist = Math.abs(mid - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      if (bestIdx !== activeTrack) {
        activeTrack = bestIdx;
        setScrollActiveIdx(bestIdx);
      }
    };

    // Throttle to one measurement per frame (scroll events can fire several times per frame)
    let spyRaf = 0;
    const onScroll = () => {
      if (spyRaf) return;
      spyRaf = requestAnimationFrame(() => {
        spyRaf = 0;
        checkClosestCard();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ctx.revert();
      if (spyRaf) cancelAnimationFrame(spyRaf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* ---------- Unified Single-Renderer Three.js Shader Pipeline ---------- */
  useEffect(() => {
    const root = sectionRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || prefersReducedMotion()) return;

    let disposed = false;
    let isNearViewport = true;
    let cleanupFn: (() => void) | null = null;

    // Touch devices have no hover, so the scroll-centred card takes the hover role
    const isTouch = window.matchMedia("(hover: none)").matches;

    const io = new IntersectionObserver(
      (entries) => {
        isNearViewport = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: "250px 0px" }
    );
    io.observe(root);

    (async () => {
      const THREE = await import("three");
      if (disposed || !canvas) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: !isTouch && (window.devicePixelRatio || 1) < 2,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 200);
      camera.position.z = 50;

      const geo = new THREE.PlaneGeometry(1, 1, 20, 24);
      const loader = new THREE.TextureLoader();

      // Render only when something changed (saves GPU/battery) + adaptive pixel ratio
      let dirty = true;
      let curDpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2);

      const cards = COMMISSIONS.map((item) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: CARD_VERT,
          fragmentShader: CARD_FRAG,
          uniforms: {
            uMap: { value: null },
            uHasMap: { value: 0 },
            uProgress: { value: 0.5 },
            uVelocity: { value: 0 },
            uHover: { value: 0 },
            uDim: { value: 0 },
            uIsCutout: { value: item.isCutout ? 1.0 : 0.0 },
            uScaleUv: { value: new THREE.Vector2(1, 1) },
            uMouse: { value: new THREE.Vector2(0, 0) },
          },
          transparent: false,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        scene.add(mesh);

        let tex: InstanceType<typeof THREE.Texture> | null = null;
        let texAspect = item.isCutout ? 1024 / 726 : 682 / 1024;

        loader.load(item.image, (loaded) => {
          if (disposed) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.generateMipmaps = true;
          loaded.minFilter = THREE.LinearMipmapLinearFilter;
          const img = loaded.image as {
            naturalWidth?: number;
            naturalHeight?: number;
            width?: number;
            height?: number;
          };
          const nw = img?.naturalWidth || img?.width || 0;
          const nh = img?.naturalHeight || img?.height || 0;
          if (nw && nh) texAspect = nw / nh;
          tex = loaded;
          // Upload to GPU now, not mid-scroll when the card first appears
          renderer.initTexture(loaded);
          dirty = true;
          mat.uniforms.uMap.value = loaded;
          mat.uniforms.uHasMap.value = 1;
          mat.needsUpdate = true;
        });

        return {
          mesh,
          mat,
          isCutout: Boolean(item.isCutout),
          hoverVal: 0,
          dimVal: 0,
          getAspect: () => texAspect,
          disposeTex: () => tex?.dispose(),
        };
      });

      const resize = () => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(curDpr);
        dirty = true;
        renderer.setSize(w, h, false);
        camera.left = -w / 2;
        camera.right = w / 2;
        camera.top = h / 2;
        camera.bottom = -h / 2;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      ro.observe(root);

      let prevScrollY = window.scrollY;
      let smoothVel = 0;
      let lastT = performance.now();
      let lastForce = lastT;
      let frameEma = 16.7;
      let sampleCount = 0;

      const tick = () => {
        if (disposed) return;

        // Frame-rate independent timing so 60Hz / 90Hz / 120Hz screens all feel the same
        const now = performance.now();
        const rawDt = now - lastT;
        lastT = now;
        const dt = Math.min(rawDt, 50) / 1000;
        if (dt <= 0) return;
        const k12 = 1 - Math.pow(1 - 0.12, dt * 60);
        const k14 = 1 - Math.pow(1 - 0.14, dt * 60);

        const nowY = window.scrollY;
        const rawDelta = nowY - prevScrollY;
        const scrollChanged = rawDelta !== 0;
        prevScrollY = nowY;
        const perFrameDelta = rawDelta / (dt * 60);
        const targetVel = Math.max(-1.0, Math.min(1.0, perFrameDelta / 38));
        smoothVel += (targetVel - smoothVel) * k14;

        if (document.hidden) return;
        if (!isNearViewport && Math.abs(smoothVel) < 0.001) return;

        // Skip rendering entirely when nothing is moving
        const hIdx = hoveredRef.current;
        // On touch: fall back to the scroll-centred card when nothing is hovered/focused
        const focusIdx = hIdx ?? (isTouch ? scrollActiveRef.current : null);
        let animating = scrollChanged || Math.abs(smoothVel) > 0.0005;
        for (let i = 0; i < cards.length; i++) {
          const wantH = focusIdx === i ? 1 : 0;
          const wantD = focusIdx !== null && focusIdx !== i ? 1 : 0;
          const p = pointerRefs.current[i];
          if (
            Math.abs(wantH - cards[i].hoverVal) > 0.001 ||
            Math.abs(wantD - cards[i].dimVal) > 0.001 ||
            Math.abs(p.tx - p.x) > 0.001 ||
            Math.abs(p.ty - p.y) > 0.001
          ) {
            animating = true;
            break;
          }
        }
        // Safety refresh twice a second in case layout shifted without a scroll
        if (now - lastForce > 500) {
          dirty = true;
          lastForce = now;
        }
        if (!animating && !dirty) return;
        dirty = false;

        // Adaptive quality: if frames run slow, lower the pixel ratio step by step (never below 1)
        if (rawDt < 100) {
          frameEma += (rawDt - frameEma) * 0.08;
          sampleCount++;
          if (sampleCount > 45 && frameEma > 24 && curDpr > 1) {
            curDpr = Math.max(1, curDpr - 0.25);
            resize();
            sampleCount = 0;
            frameEma = 16.7;
          }
        }

        const cr = canvas.getBoundingClientRect();
        const ch = cr.height || window.innerHeight;
        const cw = cr.width || window.innerWidth;

        cards.forEach((card, idx) => {
          const slot = slotRefs.current[idx];
          if (!slot) {
            card.mesh.visible = false;
            return;
          }
          const r = slot.getBoundingClientRect();
          const inView = r.bottom > cr.top - 120 && r.top < cr.bottom + 120 && r.width > 0;
          card.mesh.visible = inView;
          if (!inView) return;

          const wantHover = focusIdx === idx ? 1 : 0;
          const wantDim = focusIdx !== null && focusIdx !== idx ? 1 : 0;
          card.hoverVal += (wantHover - card.hoverVal) * k12;
          card.dimVal += (wantDim - card.dimVal) * k12;

          const ptr = pointerRefs.current[idx];
          ptr.x += (ptr.tx - ptr.x) * k12;
          ptr.y += (ptr.ty - ptr.y) * k12;

          const slotAspect = r.width / r.height;
          const texAspect = card.getAspect();

          if (card.isCutout) {
            card.mat.uniforms.uScaleUv.value.set(
              texAspect > slotAspect ? 1 : slotAspect / texAspect,
              texAspect > slotAspect ? texAspect / slotAspect : 1
            );
          } else {
            card.mat.uniforms.uScaleUv.value.set(
              texAspect > slotAspect ? slotAspect / texAspect : 1,
              texAspect > slotAspect ? 1 : texAspect / slotAspect
            );
          }

          const progress = Math.max(
            0,
            Math.min(1, (cr.bottom - r.top) / (ch + r.height))
          );

          card.mat.uniforms.uProgress.value = progress;
          card.mat.uniforms.uVelocity.value = smoothVel;
          card.mat.uniforms.uHover.value = card.hoverVal;
          card.mat.uniforms.uDim.value = card.dimVal;
          card.mat.uniforms.uMouse.value.set(ptr.x, ptr.y);

          card.mesh.position.set(
            r.left + r.width / 2 - (cr.left + cw / 2),
            cr.top + ch / 2 - (r.top + r.height / 2),
            0
          );
          card.mesh.scale.set(r.width, r.height, 1);
        });

        renderer.render(scene, camera);
      };

      gsap.ticker.add(tick);
      tick();
      root.dataset.gl = "ready";

      cleanupFn = () => {
        delete root.dataset.gl;
        gsap.ticker.remove(tick);
        ro.disconnect();
        geo.dispose();
        cards.forEach((c) => {
          c.mat.dispose();
          c.disposeTex();
        });
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      io.disconnect();
      cleanupFn?.();
    };
  }, []);

  const handleOpenProject = useCallback((idx: number) => {
    setSelectedIdx(idx);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const handleNavigate = useCallback((direction: -1 | 1) => {
    setSelectedIdx((prev) => {
      const total = COMMISSIONS.length;
      return (prev + direction + total) % total;
    });
  }, []);

  const activeIdx = hoveredIdx ?? scrollActiveIdx;
  const activeCommission = COMMISSIONS[activeIdx] ?? COMMISSIONS[0];
  const drawerProject: ProjectItem | null = COMMISSIONS[selectedIdx]?.projectData ?? null;

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative z-20 bg-transparent py-20 md:py-28 border-t border-black/10 font-vanga text-black overflow-x-clip [&[data-gl=ready]_.proj-fallback-img]:opacity-0 [&[data-gl=ready]_.proj-slot-bg]:bg-none [&[data-gl=ready]_.proj-slot-bg]:bg-transparent"
    >
      {/* Shared Pinned Viewport Three.js WebGL Overlay Canvas (now enabled on mobile too) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
      >
        <canvas ref={canvasRef} className="sticky top-0 block w-full h-[100lvh]" />
      </div>

      <div id="projects" className={`${GRID_CONTAINER} relative`}>
        <div className={`${GRID_TRACKS} gap-y-12 items-start`}>
          <div className="col-start-3 col-span-4 md:col-start-6 mb-[5vw] uppercase tracking-[-0.095rem] lg:tracking-[-0.12rem] font-semibold md:col-span-4">

            <div className={`approach-line lg:text-[36px] text-[28px] leading-[0.95] md:leading-[0.80] ${line}`}>
              <Dots count={2} />
              <span>Projects</span>
            </div>
            <div className={`approach-line lg:text-[36px] text-[28px] leading-[0.80] ${line}`}>
              <span>i Delivered</span>
              <Dots count={2} />
            </div>
          </div>
          {/* RIGHT PINNED CONTENT COLUMN (Sticky on md+, top-aligned on mobile) */}
          <div className="relative z-20 order-1 md:order-2 col-span-8 md:col-start-8 md:col-span-5 xl:col-start-8 xl:col-span-4 md:sticky md:top-24 flex flex-col gap-9 md:gap-11">
            {/* Micro Coordinates Telemetry Bar */}
            <div className="proj-anim flex items-center justify-between  pb-2.5 text-[9px] sm:text-[10px] uppercase tracking-[0.02em] text-black/45 tabular-nums">
              <span>sites are like assets</span>
              <span>WEBGL SHADER REEL</span>
              <span>17.38° N 78.48° E</span>
            </div>

            {/* 1. Staggered Approach Opening Lockup */}
            <div className="flex flex-col gap-[1.15em] uppercase text-[11px] sm:text-[13px] md:text-[14px] font-semibold leading-[1.06] tracking-[-0.01em] text-black">
              <div className="proj-anim  text-[11px] sm:text-[13px] md:text-[24px] ">
                <div>SELECTED Works</div>
                <div className="flex items-center gap-[0.28em]">
                  <span className="tabular-nums">01 TO 04</span>
                  <Dots count={2} />
                </div>
              </div>

              <div className="proj-anim ml-[5.2em] text-black/60 font-normal">
                <div>CRAFTED TO SHIP LIVE</div>
                <div>HYDERABAD · ONEPRIME Studio</div>
                <div className="text-black font-semibold">2025 TO 2026</div>
              </div>

              <div className="proj-anim ml-0">
                <div className="lowercase font-medium text-black/45">scroll &amp; inspect</div>
                <div className="flex items-center gap-[0.28em]">
                  <Dots count={2} />
                  <span>SAME HAND FIGMA TO TERMINAL</span>
                </div>
              </div>
            </div>

            {/* 2. Capabilities-Style Interactive Index (Synced to scroll + hover) */}
            <ul
              aria-label="Selected commissions"
              onMouseLeave={() => setHoveredIdx(null)}
              className="m-0 list-none p-0 text-left text-[12px] md:text-[14px] font-semibold uppercase leading-[0.95] tracking-[-0.03em] text-black space-y-1"
            >
              {COMMISSIONS.map((item, idx) => {
                const isActive = activeIdx === idx;
                const isDimmed = hoveredIdx !== null ? hoveredIdx !== idx : scrollActiveIdx !== idx;

                return (
                  <li
                    key={item.id}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    className={`proj-anim transition-opacity duration-[550ms] ease-[cubic-bezier(0.87,0,0.13,1)] motion-reduce:transition-none ${isDimmed ? "opacity-40" : "opacity-100"
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenProject(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      className="group relative inline-flex items-center text-left uppercase cursor-pointer focus-visible:outline-none py-[1px]"
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-block h-[0.62em] rounded-full bg-[#d92626] shrink-0 transition-all duration-[500ms] ease-[cubic-bezier(0.87,0,0.13,1)] ${isActive
                          ? "w-[0.62em] mr-2 scale-100 opacity-100"
                          : "w-0 mr-0 scale-0 opacity-0"
                          }`}
                      />

                      <span className="relative block overflow-hidden whitespace-nowrap leading-[1.01]">
                        <span
                          className={`block transition-transform duration-[500ms] ease-[cubic-bezier(0.87,0,0.13,1)] motion-reduce:transition-none ${isActive ? "-translate-y-full" : "translate-y-0"
                            }`}
                        >
                          {item.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 top-full block text-[#d92626] transition-transform duration-[500ms] ease-[cubic-bezier(0.87,0,0.13,1)] motion-reduce:transition-none ${isActive ? "-translate-y-full" : "translate-y-0"
                            }`}
                        >
                          {item.title}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`ml-2.5 inline-flex items-center gap-1 text-[11px] md:text-[13px] font-light transition-all duration-[500ms] ease-[cubic-bezier(0.87,0,0.13,1)] ${isActive
                          ? "opacity-100 translate-x-0 text-[#d92626]"
                          : "opacity-0 -translate-x-2 pointer-events-none text-black/50"
                          }`}
                      >
                        <span className="tabular-nums">{item.number}</span>
                        <ArrowIcon direction="up-right" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* 3. Dynamic Commission Readout + Micro Metadata Spec */}
            <div className="proj-anim max-w-[36ch] space-y-1.5 border-t md:block hidden border-black/15 pt-3.5">
              <div className="flex items-center justify-between gap-2 text-[10px] md:text-[11px] uppercase tracking-[-0.01em] font-semibold tabular-nums">
                <span className="text-[#d92626]">
                  {activeCommission.number} · {vangaSafe(activeCommission.category)} ·{" "}
                  {activeCommission.year}
                </span>
                <span className="text-black/45">{activeCommission.microTag}</span>
              </div>

              <p className="text-[13px] md:text-[15px] font-medium leading-[1.16] tracking-[-0.025em] text-black">
                {vangaSafe(activeCommission.projectData.subtitle)}
              </p>

              <p className="text-[11px] md:text-[13px] font-light leading-[1.2] tracking-[-0.02em] text-black/65">
                {vangaSafe(activeCommission.projectData.solution)}
              </p>

              {/* Micro Stack & Coordinate Caption */}
              <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 text-[9px] md:text-[10px] uppercase tracking-[0.02em] text-black/45">
                <span>
                  {activeCommission.projectData.stack.slice(0, 4).join(" · ")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span>SCROLL PLATES OR CLICK</span>
                  <ArrowIcon direction="up-right" />
                </span>
              </div>
            </div>
          </div>

          {/* LEFT BORDERLESS SHADER PLATES + ALTERNATING SIDE TITLES (Cols 1-6 md, Cols 2-6 xl) */}
          <div
            onMouseLeave={() => setHoveredIdx(null)}
            className="order-2 md:order-1 col-span-8 md:col-start-1 md:col-span-6 xl:col-start-2 xl:col-span-5 flex flex-col gap-14 md:gap-24 lg:gap-28"
          >
            {COMMISSIONS.map((plate, idx) => {
              const isRightName = idx % 2 === 0; // 01 & 03: card left, name right; 02 & 04: name left, card right
              const isHovered = hoveredIdx === idx;
              const isActive = activeIdx === idx;

              return (
                <button
                  key={plate.id}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseMove={(e) => {
                    const slotEl = slotRefs.current[idx];
                    if (!slotEl) return;
                    const r = slotEl.getBoundingClientRect();
                    pointerRefs.current[idx].tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
                    pointerRefs.current[idx].ty = -((e.clientY - r.top) / r.height - 0.5) * 2;
                  }}
                  onMouseLeave={() => {
                    pointerRefs.current[idx].tx = 0;
                    pointerRefs.current[idx].ty = 0;
                  }}
                  onTouchMove={(e) => {
                    const slotEl = slotRefs.current[idx];
                    const t = e.touches[0];
                    if (!slotEl || !t) return;
                    const r = slotEl.getBoundingClientRect();
                    pointerRefs.current[idx].tx = ((t.clientX - r.left) / r.width - 0.5) * 2;
                    pointerRefs.current[idx].ty = -((t.clientY - r.top) / r.height - 0.5) * 2;
                  }}
                  onTouchEnd={() => {
                    pointerRefs.current[idx].tx = 0;
                    pointerRefs.current[idx].ty = 0;
                  }}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  onClick={() => handleOpenProject(idx)}
                  className={`proj-anim group w-full flex items-end gap-4 sm:gap-5 md:gap-6 cursor-pointer focus-visible:outline-none ${isRightName
                    ? "flex-row text-left"
                    : "flex-row-reverse text-right"
                    }`}
                >
                  {/* Borderless 4:5 Three.js Shader Card Slot */}
                  <div className="shrink-0 w-[160px] sm:w-[205px] md:w-[215px] lg:w-[248px]">
                    <div
                      ref={(el) => {
                        slotRefs.current[idx] = el;
                      }}
                      className={`proj-slot-bg relative w-full aspect-[4/5] overflow-hidden ${plate.isCutout
                        ? "bg-[radial-gradient(circle_at_50%_58%,#ffffff_0%,#d4dde2_100%)]"
                        : "bg-[#f3f3f3]"
                        }`}
                    >
                      <Image
                        src={plate.image}
                        alt={plate.projectData.title}
                        fill
                        sizes="(min-width: 1024px) 248px, (min-width: 768px) 215px, 195px"
                        className={`proj-fallback-img ${plate.isCutout
                          ? "object-contain object-center p-2.5"
                          : "object-cover object-center"
                          } transition-transform duration-[600ms] ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:scale-[1.03]`}
                      />
                    </div>
                  </div>

                  {/* Side Editorial Name + Tight Bottom Micro Texts */}
                  <div
                    className={`relative z-20 flex-1 min-w-0 flex flex-col justify-end pb-0.5 ${isRightName ? "items-start" : "items-end"
                      }`}
                  >
                    <div className="flex flex-col gap-[2px] w-full">
                      <div
                        className={`flex items-center text-[11px] sm:text-[13px] md:text-[14px] font-semibold uppercase leading-[1.04] tracking-[-0.03em] ${isRightName ? "justify-start" : "justify-end"
                          }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block h-[0.62em] rounded-full bg-[#d92626] shrink-0 transition-all duration-[500ms] ease-[cubic-bezier(0.87,0,0.13,1)] ${isActive
                            ? "w-[0.62em] mr-1.5 scale-100 opacity-100"
                            : "w-0 mr-0 scale-0 opacity-0"
                            }`}
                        />
                        <span
                          className={`transition-colors duration-300 ${isHovered || isActive ? "text-[#d92626]" : "text-black"
                            }`}
                        >
                          {plate.shortTitle}
                        </span>
                        <span
                          className={`ml-1.5 inline-flex items-center gap-0.5 text-[10px] md:text-[12px] font-light tabular-nums transition-colors duration-300 ${isActive ? "text-[#d92626]" : "text-black/45"
                            }`}
                        >
                          <span>{plate.number}</span>
                          <ArrowIcon direction="up-right" />
                        </span>
                      </div>

                      <div className="text-[10px] sm:text-[11px] font-light leading-[1.12] tracking-[-0.015em] text-black/60">
                        {vangaSafe(plate.category)} · {plate.year}
                      </div>

                      <div className="text-[9px] sm:text-[10px] uppercase leading-[1.12] tracking-[0.02em] text-black/45 tabular-nums">
                        {plate.microTag}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Approach-style WebGL Dome Project Drawer matching ServiceDrawer & AboutDrawer */}
      <ProjectDrawer
        isOpen={drawerOpen}
        project={drawerProject}
        totalCount={COMMISSIONS.length}
        onClose={handleCloseDrawer}
        onNavigate={handleNavigate}
      />
    </section>
  );
}