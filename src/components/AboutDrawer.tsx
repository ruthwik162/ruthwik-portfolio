"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Lenis from "lenis";
import { gsap, MASK_EASE } from "@/lib/gsap";
import { HoverLine } from "./HoverLink";
import { ArrowIcon } from "./ArrowIcon";
import { Timecode } from "./HeroMicro";

type Props = {
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

/* ---------- Lenis-aware page scroll lock ---------- */
type LenisLike = { stop: () => void; start: () => void };

const isLenis = (x: unknown): x is LenisLike =>
  !!x &&
  typeof (x as LenisLike).stop === "function" &&
  typeof (x as LenisLike).start === "function";

const globalLenis = (): LenisLike | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { __lenis?: unknown; lenis?: unknown };
  if (isLenis(w.__lenis)) return w.__lenis;
  const c = w.lenis as { current?: unknown; lenis?: unknown } | undefined;
  if (isLenis(c)) return c;
  if (isLenis(c?.current)) return c.current;
  if (isLenis(c?.lenis)) return c.lenis;
  return undefined;
};

let pageLocked = false;
function lockPage() {
  if (pageLocked) return;
  pageLocked = true;
  const html = document.documentElement;
  const body = document.body;
  const sbw = window.innerWidth - html.clientWidth;
  html.style.overflow = "hidden";
  body.style.overflow = "hidden";
  if (sbw > 0) body.style.paddingRight = `${sbw}px`;
  try {
    globalLenis()?.stop();
  } catch {}
}

function unlockPage() {
  if (!pageLocked) return;
  pageLocked = false;
  const html = document.documentElement;
  const body = document.body;
  html.style.overflow = "";
  body.style.overflow = "";
  body.style.paddingRight = "";
  try {
    globalLenis()?.start();
  } catch {}
}

/* ---------- WebGL Dome Shader with motion-locked soft drop shadow ---------- */
const PAD_LEFT = 56;
const PAD_TOP = 28;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PANEL_FRAG = /* glsl */ `
  uniform float uP;
  uniform float uExit;
  uniform vec2 uPanelSize;
  uniform vec2 uCanvasSize;
  uniform vec2 uPad;
  uniform float uBend;
  varying vec2 vUv;

  void main() {
    float cx = vUv.x * uCanvasSize.x;
    float cy = vUv.y * uCanvasSize.y;

    float x = cx - uPad.x;
    float y = cy;

    float nx = clamp(x / uPanelSize.x, 0.0, 1.0);
    float ny = clamp(y / uPanelSize.y, 0.0, 1.0);

    // OPEN: rises from bottom with curved dome edge
    float edge = uP * uPanelSize.y + uBend * sin(3.14159265 * uP) * sin(3.14159265 * nx);
    edge = min(edge, uPanelSize.y);

    // CLOSE: left edge sweeps horizontally to the right with dome lag
    float exitEdge = uExit * uPanelSize.x - uBend * sin(3.14159265 * uExit) * sin(3.14159265 * ny);

    float d = y - edge;
    float dx = x - exitEdge;

    if (d <= 0.0 && dx >= 0.0) {
      vec3 ink = vec3(0.04);
      vec3 col = vec3(1.0);

      float line = (1.0 - smoothstep(0.0, 1.5, -d)) * (1.0 - smoothstep(0.985, 1.0, uP));
      col = mix(col, ink, line);

      float exitLine = 0.0;
      if (uExit > 0.0) {
        exitLine = (1.0 - smoothstep(0.0, 1.5, dx)) * (1.0 - smoothstep(0.985, 1.0, uExit));
      }
      col = mix(col, ink, exitLine);

      float lx = 1.0 - smoothstep(0.0, 1.5, dx);
      col = mix(col, ink, lx * 0.16);

      gl_FragColor = vec4(col, 1.0);
      return;
    }

    // Outside the moving dome: soft shadow locked 1:1 to uP & uExit
    if (uP <= 0.002 || exitEdge >= uPanelSize.x) {
      discard;
    }

    float outLeft = max(0.0, -dx);
    float outTop = max(0.0, d);
    float dist = length(vec2(outLeft, outTop));

    float fadeIn = smoothstep(0.02, 0.25, uP);
    float fadeOut = 1.0 - smoothstep(0.72, 1.0, uExit);
    float shadow = exp(-dist / 16.0) * 0.18 * fadeIn * fadeOut;

    if (shadow < 0.002) discard;
    gl_FragColor = vec4(0.0, 0.0, 0.0, shadow);
  }
`;

/* Poster portrait shader: wipes up from the bottom, zoom settles to 1 */
const POSTER_FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform float uHas;
  uniform float uReveal;
  uniform float uZoom;
  uniform vec2 uRepeat;
  varying vec2 vUv;
  void main() {
    if (vUv.y > uReveal) discard;
    vec2 uv = (vUv - 0.5) * uRepeat / uZoom + 0.5;
    vec3 col = vec3(0.88);
    if (uHas > 0.5) col = texture2D(map, uv).rgb;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Dots({ count = 2 }: { count?: 1 | 2 }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[0.18em] align-middle">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="inline-block w-[0.62em] h-[0.62em] rounded-full bg-current shrink-0"
        />
      ))}
    </span>
  );
}

/** Masked block: slides up cleanly */
function M({ children, as = "div" }: { children: ReactNode; as?: "div" | "span" }) {
  const Tag = as;
  return (
    <Tag className="block overflow-hidden py-[0.06em] -my-[0.06em]">
      <Tag data-d className="block will-change-transform">
        {children}
      </Tag>
    </Tag>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/*  COPY — plain, everyday English                                  */
/* ─────────────────────────────────────────────────────────────── */

const STATS = [
  { value: "14+", label: "Projects Launched" },
  { value: "Smooth", label: "Animations" },
  { value: "100%", label: "Matches Your Design" },
];

const SELECTED_WORKS = [
  { year: "2026", title: "Maéra Makeover & Academy", note: "Salon website & software · Live" },
  { year: "2026", title: "Okāsa Designs", note: "3D website · Featured" },
  { year: "2026", title: "Jeeva Multispeciality Hospital", note: "Hospital management software · In use" },
  { year: "2025", title: "Netha Silks & Co", note: "Online silk store · Growing" },
  { year: "2026", title: "One Prime Studio", note: "Film directors' archive · Main project" },
];

const WHAT_I_DO = [
  {
    step: "DESIGNING WEBSITES",
    desc: "I turn layouts and graphic design into real web pages. Clear text, careful spacing, and small details that work on every screen. Never a boring template.",
  },
  {
    step: "ANIMATION & MOTION",
    desc: "I add smooth animations as you scroll and move between pages, so everything feels natural and every movement has a purpose.",
  },
  {
    step: "BUILDING THE WHOLE PRODUCT",
    desc: "I build everything, from what you see on screen to the database behind it. That includes logins and business tools, like customer management and hospital software, made to work reliably every day.",
  },
];

const HOW_I_WORK = [
  "I spend hours fine-tuning how things move and scroll, until every click feels smooth and natural.",
  "I started One Prime Studio on one promise: what you approve on the call is exactly what goes live. No shortcuts.",
  "My ideas come from film posters, Telugu cinema, and clean, simple layouts, not from ready-made website templates.",
  "I do the whole job myself. I design it and I build it, so one person takes your idea all the way to launch.",
];

const WORK_OFFSETS = [
  "sm:ml-0",
  "sm:ml-[9%]",
  "sm:ml-[3%]",
  "sm:ml-[14%]",
  "sm:ml-[6%]",
];

const CADENCE_OFFSETS = [
  "sm:ml-0",
  "sm:ml-[14%]",
  "sm:ml-[28%]",
];

const QUICK_FACTS = [
  { k: "Where", v: "Hyderabad, Telangana, India" },
  { k: "Studio", v: "One Prime Studio & Nothing2Real" },
  { k: "Open for work", v: "Taking new projects from Q1 2027" },
];

const subscribeNoop = () => () => {};

export default function AboutDrawer({ open, isOpen, onClose }: Props) {
  const isDrawerOpen = Boolean(open ?? isOpen);
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const topFeatherRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const titleId = useId();

  const portraitSrc = "/images/ruthwik.jpeg";

  const pv = useRef({ p: 0, exit: 0, reveal: 0, zoom: 1.25, active: false });
  const apiRef = useRef<{ draw: () => void } | null>(null);
  const webglCleanupRef = useRef<(() => void) | null>(null);
  const webglInitialized = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const onCloseRef = useRef(onClose);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  /* ---------- Lazy Three.js Dome + Portrait Shader (zero setState in effect) ---------- */
  useEffect(() => {
    if (!isClient || !isDrawerOpen || webglInitialized.current) return;
    webglInitialized.current = true;
    let disposed = false;

    (async () => {
      const THREE = await import("three");
      const panelEl = panelRef.current;
      const canvas = canvasRef.current;
      if (disposed || !panelEl || !canvas) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
      } catch {
        panelEl.style.backgroundColor = "#ffffff";
        return;
      }
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      camera.position.z = 5;

      const unit = new THREE.PlaneGeometry(1, 1);

      const panelMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: PANEL_FRAG,
        uniforms: {
          uP: { value: pv.current.p },
          uExit: { value: pv.current.exit },
          uPanelSize: { value: new THREE.Vector2(1, 1) },
          uCanvasSize: { value: new THREE.Vector2(1, 1) },
          uPad: { value: new THREE.Vector2(PAD_LEFT, PAD_TOP) },
          uBend: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
      });
      const panel = new THREE.Mesh(unit, panelMat);
      panel.position.set(0, 0, 0);
      scene.add(panel);

      const posterMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: POSTER_FRAG,
        uniforms: {
          map: { value: null },
          uHas: { value: 0 },
          uReveal: { value: 0 },
          uZoom: { value: 1.25 },
          uRepeat: { value: new THREE.Vector2(1, 1) },
        },
        transparent: true,
        depthWrite: false,
      });
      const poster = new THREE.Mesh(unit, posterMat);
      poster.position.set(0, 0, 1);
      poster.visible = false;
      scene.add(poster);

      const loader = new THREE.TextureLoader();
      let cachedTex: InstanceType<typeof THREE.Texture> | null = null;
      let texAspect = 3 / 4;

      const readAspect = (tex: InstanceType<typeof THREE.Texture>) => {
        const img = tex.image as
          | { naturalWidth?: number; naturalHeight?: number; width?: number; height?: number }
          | undefined;
        const nw = img?.naturalWidth || img?.width || 0;
        const nh = img?.naturalHeight || img?.height || 0;
        texAspect = nw && nh ? nw / nh : 3 / 4;
      };

      loader.load(portraitSrc, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        cachedTex = tex;
        readAspect(tex);
        posterMat.uniforms.map.value = tex;
        posterMat.uniforms.uHas.value = 1;
        posterMat.needsUpdate = true;
      });

      const resize = () => {
        const w = panelEl.clientWidth;
        const h = panelEl.clientHeight;
        if (!w || !h) return;
        const cw = w + PAD_LEFT;
        const ch = h + PAD_TOP;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(cw, ch, false);
        camera.left = -cw / 2;
        camera.right = cw / 2;
        camera.top = ch / 2;
        camera.bottom = -ch / 2;
        camera.updateProjectionMatrix();
        panel.scale.set(cw, ch, 1);
        panelMat.uniforms.uPanelSize.value.set(w, h);
        panelMat.uniforms.uCanvasSize.value.set(cw, ch);
        panelMat.uniforms.uBend.value = Math.min(h * 0.14, 160);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(panelEl);

      const frame = () => {
        const s = pv.current;
        panel.visible = s.p > 0.001;
        panelMat.uniforms.uP.value = s.p;
        panelMat.uniforms.uExit.value = s.exit;

        const slot = slotRef.current;
        if (slot) {
          const r = slot.getBoundingClientRect();
          const cr = canvas.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const ra = r.width / r.height;
            posterMat.uniforms.uRepeat.value.set(
              texAspect > ra ? ra / texAspect : 1,
              texAspect > ra ? 1 : texAspect / ra
            );
            posterMat.uniforms.uReveal.value = s.reveal;
            posterMat.uniforms.uZoom.value = s.zoom;
            const rise = (1 - Math.min(s.reveal, 1)) * 28;
            poster.position.set(
              r.left + r.width / 2 - (cr.left + cr.width / 2),
              cr.top + cr.height / 2 - (r.top + r.height / 2) - rise,
              1
            );
            poster.scale.set(r.width, r.height, 1);
            poster.visible = s.reveal > 0.001 && s.p > 0.55;
          }
        }
        renderer.render(scene, camera);
      };

      const loop = () => {
        if (pv.current.active) frame();
      };
      gsap.ticker.add(loop);
      apiRef.current = { draw: frame };
      frame();

      webglCleanupRef.current = () => {
        disposed = true;
        gsap.ticker.remove(loop);
        apiRef.current = null;
        ro.disconnect();
        unit.dispose();
        panelMat.dispose();
        posterMat.dispose();
        cachedTex?.dispose();
        renderer.dispose();
      };
    })();
  }, [isClient, isDrawerOpen, portraitSrc]);

  /* ---------- OPEN: dome rises · CLOSE: sweeps to the RIGHT ---------- */
  useEffect(() => {
    if (!isClient) return;
    const root = rootRef.current;
    const backdrop = backdropRef.current;
    const panelEl = panelRef.current;
    const scroller = scrollRef.current;
    const closeBtn = closeRef.current;
    if (!root || !backdrop || !panelEl || !scroller || !closeBtn) return;

    const s = pv.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const T = (d: number) => (reduced ? 0.001 : d);
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-d]"));

    if (isDrawerOpen) {
      wasOpen.current = true;
      lastFocus.current = document.activeElement as HTMLElement | null;
      tlRef.current?.kill();

      s.active = true;
      gsap.set(root, { visibility: "visible" });
      gsap.set(panelEl, { clearProps: "transform" });
      gsap.set(backdrop, { opacity: 0 });
      gsap.set(items, { yPercent: 110, xPercent: 0 });
      gsap.set(closeBtn, { opacity: 0 });
      if (topFeatherRef.current) gsap.set(topFeatherRef.current, { opacity: 0 });
      scroller.scrollTop = 0;
      s.exit = 0;
      gsap.set(scroller, { x: 0 });
      lockPage();
      closeBtn.focus({ preventScroll: true });

      const at = (t: number) => (reduced ? 0 : t);
      tlRef.current = gsap
        .timeline()
        .to(backdrop, { opacity: 1, duration: T(0.8), ease: "power2.out" }, 0)
        .to(s, { p: 1, duration: T(1.2), ease: "expo.inOut" }, 0)
        .to(
          items,
          { yPercent: 0, duration: T(1.05), ease: MASK_EASE, stagger: reduced ? 0 : { amount: 0.65 } },
          at(0.58)
        )
        .to(s, { reveal: 1.001, duration: T(1.3), ease: MASK_EASE }, at(0.68))
        .to(s, { zoom: 1, duration: T(1.7), ease: "expo.out" }, at(0.68))
        .to(closeBtn, { opacity: 1, duration: T(0.5), ease: "power2.out" }, at(0.85))
        .to(topFeatherRef.current, { opacity: 1, duration: T(0.5), ease: "power2.out" }, at(0.85));
    } else if (wasOpen.current) {
      wasOpen.current = false;
      tlRef.current?.kill();

      const dist = panelEl.offsetWidth;

      tlRef.current = gsap
        .timeline({
          onComplete: () => {
            gsap.set(root, { visibility: "hidden" });
            gsap.set(scroller, { clearProps: "transform" });
            gsap.set(items, { clearProps: "transform" });
            s.p = 0;
            s.exit = 0;
            s.reveal = 0;
            s.zoom = 1.25;
            apiRef.current?.draw();
            s.active = false;
            unlockPage();
            scroller.scrollTop = 0;
            lastFocus.current?.focus?.({ preventScroll: true });
          },
        })
        .to(s, { exit: 1, duration: T(1.0), ease: "expo.inOut" }, 0)
        .to(scroller, { x: dist, duration: T(1.0), ease: "expo.inOut", force3D: true }, 0)
        .to(closeBtn, { opacity: 0, duration: T(0.3), ease: "power2.in" }, 0)
        .to(topFeatherRef.current, { opacity: 0, duration: T(0.25), ease: "power2.in" }, 0)
        .to(backdrop, { opacity: 0, duration: T(0.9), ease: "power2.inOut" }, 0);
    }
  }, [isClient, isDrawerOpen]);

  /* ---------- background wheel lock ---------- */
  useEffect(() => {
    if (!isClient) return;
    const root = rootRef.current;
    if (!root) return;
    const block = (e: Event) => {
      const sc = scrollRef.current;
      if (sc && e.target instanceof Node && sc.contains(e.target)) return;
      e.preventDefault();
    };
    root.addEventListener("wheel", block, { passive: false });
    root.addEventListener("touchmove", block, { passive: false });
    return () => {
      root.removeEventListener("wheel", block);
      root.removeEventListener("touchmove", block);
    };
  }, [isClient]);

  /* ---------- Esc + focus trap while open ---------- */
  useEffect(() => {
    if (!isClient || !isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const root = rootRef.current;
      if (!root) return;
      const f = Array.from(
        root.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])')
      );
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (!root.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isClient, isDrawerOpen]);

  /* ---------- Lenis smooth scroll for drawer content ---------- */
  useEffect(() => {
    if (!isClient || !isDrawerOpen) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const wrapper = scrollRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    wrapper.scrollTop = 0;

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      prevent: () => false,
    });
    lenisRef.current = lenis;

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isClient, isDrawerOpen]);

  /* ---------- unmount safety ---------- */
  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      lenisRef.current?.destroy();
      lenisRef.current = null;
      webglCleanupRef.current?.();
      unlockPage();
    };
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("hello@nagaruthwik.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  if (!isClient) return null;

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-hidden={!isDrawerOpen}
      data-lenis-prevent
      style={{ visibility: "hidden" }}
      className="fixed inset-0 z-[210] overscroll-none font-vanga text-black select-text"
    >
      {/* Dim backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/45 backdrop-blur-sm opacity-0 cursor-pointer"
      />

      {/* AboutDrawer WebGL Dome Panel — motion-locked WebGL shadow */}
      <div
        ref={panelRef}
        className="absolute bottom-0 left-2 right-2 top-2 lg:left-auto lg:w-[62vw] max-w-[1040px]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            left: `-${PAD_LEFT}px`,
            top: `-${PAD_TOP}px`,
            width: `calc(100% + ${PAD_LEFT}px)`,
            height: `calc(100% + ${PAD_TOP}px)`,
          }}
          className="pointer-events-none absolute"
        />

        {/* Soft top scroll feather behind floating Close control */}
        <div
          ref={topFeatherRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-16 bg-gradient-to-b from-white via-white/85 to-transparent opacity-0"
        />

        {/* Top-right HoverLine Close button */}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute right-[24px] top-[24px] z-20 px-2 py-1 text-[12px] sm:text-[14px] uppercase tracking-[-0.02em] text-black cursor-pointer hover:text-[#d92626] transition-colors focus-visible:outline-none"
        >
          <HoverLine mode="draw">Close</HoverLine>{" "}
          <span className="text-black/45 font-light">(Esc)</span>
        </button>

        {/* Scrollable About Section */}
        <div
          ref={scrollRef}
          tabIndex={0}
          data-lenis-prevent
          className="relative z-10 h-full overflow-y-auto overflow-x-hidden overscroll-contain px-6 sm:px-10 md:px-14 pb-16 pt-8 focus:outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div ref={contentRef} className="flex flex-col gap-12 sm:gap-14">
            {/* 1. Staggered Opening Lockup */}
            <div className="pt-2 pr-20 flex flex-col gap-[1.15em] uppercase text-[11px] sm:text-[13px] md:text-[14px] font-semibold leading-[1.06] tracking-[-0.01em] text-black">
              <div className="ml-[1.5em]">
                <M>
                  <div>ABOUT ME</div>
                </M>
                <M>
                  <div className="flex items-center gap-[0.28em]">
                    <span>HELLO</span>
                    <Dots count={2} />
                  </div>
                </M>
              </div>

              <div className="ml-[5.2em]">
                <M>
                  <div className="font-normal text-black/60">
                    FREELANCER · SINCE 2025
                  </div>
                </M>
                <M>
                  <div className="font-normal text-black/60 tabular-nums">
                    <Timecode />
                  </div>
                </M>
                <M>
                  <div>ONE PRIME STUDIO</div>
                </M>
              </div>

              <div className="ml-0">
                <M>
                  <div className="text-black/45 lowercase font-medium">
                    my promise
                  </div>
                </M>
                <M>
                  <div className="flex items-center gap-[0.28em]">
                    <Dots count={2} />
                    <span>WHAT YOU SEE IS WHAT YOU GET</span>
                  </div>
                </M>
              </div>
            </div>

            {/* 2. Title & Lead Statement */}
            <div className="space-y-4 pt-4 border-t border-black/15">
              <h2
                id={titleId}
                className="text-[clamp(36px,5.2vw,68px)] font-semibold uppercase leading-[0.88] tracking-[-0.05em] text-black pt-2"
              >
                <M as="span">
                  <span className="block">M. NAGARUTHWIK</span>
                </M>
              </h2>

              <M>
                <p className="text-[20px] sm:text-[26px] md:text-[30px] font-medium leading-[1.08] tracking-[-0.04em] text-black max-w-[34ch]">
                  I&apos;m a designer and developer, and the founder of One Prime Studio. The design you approve on the call is exactly what goes live.
                </p>
              </M>
            </div>

            {/* 3. Key Numbers */}
            <div className="grid grid-cols-3 gap-4 sm:gap-8 py-6 border-y border-black/15">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <M>
                    <div className="text-[24px] sm:text-[34px] md:text-[40px] font-semibold uppercase leading-none tracking-[-0.05em] text-black">
                      {stat.value}
                    </div>
                  </M>
                  <M>
                    <div className="mt-1.5 text-[10px] sm:text-[13px] font-light uppercase tracking-[-0.01em] text-black/55">
                      {stat.label}
                    </div>
                  </M>
                </div>
              ))}
            </div>

            {/* 4. Three.js WebGL Portrait Reveal */}
            <div className="grid grid-cols-6 gap-x-3 sm:gap-x-4 items-end">
              <div className="col-span-1 hidden sm:flex justify-end pr-1">
                <M>
                  <span
                    aria-hidden="true"
                    className="text-[11px] font-light uppercase tracking-[0.06em] text-black/50 [writing-mode:vertical-rl] rotate-180"
                  >
                    DESIGNER &amp; DEVELOPER
                  </span>
                </M>
              </div>
              <div className="col-span-6 sm:col-span-5">
                <div ref={slotRef} className="aspect-[5/6] w-full pointer-events-none" />
              </div>
            </div>

            {/* 5. Motto, Story & How I Work */}
            <div className="flex flex-col gap-9 sm:gap-11">
              <div className="max-w-[560px] sm:ml-[4%] space-y-1.5">
                <M>
                  <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                    my motto
                  </div>
                </M>
                <M>
                  <p className="text-[20px] sm:text-[26px] font-semibold leading-[1.08] tracking-[-0.035em] text-black">
                    &ldquo;Sollu Cheppadaniki Kadhu, Sollution Ivvadaniki Vacha Bro.&rdquo;
                  </p>
                </M>
                <M>
                  <p className="text-[14px] sm:text-[16px] font-light leading-[1.25] tracking-[-0.02em] text-black/60">
                    In plain words: I&apos;m not here to just talk. I&apos;m here to solve your problem.
                  </p>
                </M>
              </div>

              <div className="max-w-[540px] sm:ml-[18%] space-y-1.5">
                <M>
                  <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                    my story
                  </div>
                </M>
                <M>
                  <p className="text-[17px] sm:text-[22px] font-medium leading-[1.14] tracking-[-0.03em] text-black">
                    I&apos;m from Telangana and I work from Hyderabad. I treat code like art: I take a plain design and turn it into a fast, smooth website that people enjoy using.
                  </p>
                </M>
              </div>

              <div className="max-w-[640px] space-y-1.5 pt-1">
                <M>
                  <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                    one person, start to finish
                  </div>
                </M>
                <M>
                  <p className="text-[15px] sm:text-[18px] font-light leading-[1.28] tracking-[-0.02em] text-black/80">
                    I started One Prime Studio and Nothing2Real to build websites and software that people notice within five seconds. My work includes custom portfolio websites, online stores, hospital management software, and customer systems for salons with many branches.
                  </p>
                </M>
              </div>
            </div>

            {/* 6. My Work */}
            <div className="flex flex-col gap-5 sm:gap-6 pt-4">
              <M>
                <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em] flex items-center gap-[0.3em]">
                  <span>my work</span>
                  <Dots count={2} />
                </div>
              </M>

              <div className="flex flex-col gap-5 sm:gap-6">
                {SELECTED_WORKS.map((item, idx) => (
                  <div
                    key={item.title}
                    className={`${WORK_OFFSETS[idx % WORK_OFFSETS.length]} max-w-[600px]`}
                  >
                    <M>
                      <div className="flex items-baseline gap-3 sm:gap-4">
                        <span className="text-[11px] sm:text-[13px] font-light tabular-nums text-[#d92626] shrink-0">
                          {item.year}
                        </span>
                        <span className="text-[20px] sm:text-[28px] md:text-[32px] font-semibold leading-[1.02] tracking-[-0.04em] text-black">
                          {item.title}
                        </span>
                      </div>
                      <div className="pl-9 sm:pl-11 text-[12px] sm:text-[14px] font-light uppercase tracking-[-0.01em] text-black/55">
                        {item.note}
                      </div>
                    </M>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. What I Do */}
            <div className="flex flex-col gap-6 sm:gap-7 pt-6">
              <M>
                <div className="text-[15px] sm:text-[18px] font-medium tracking-[-0.02em]">
                  <span className="lowercase text-black/45">what i do</span>
                </div>
              </M>

              <div className="flex flex-col gap-6 sm:gap-7">
                {WHAT_I_DO.map((item, idx) => (
                  <div
                    key={item.step}
                    className={`${CADENCE_OFFSETS[idx % CADENCE_OFFSETS.length]} max-w-[480px] space-y-1`}
                  >
                    <M>
                      <div className="text-[14px] sm:text-[16px] font-semibold uppercase tracking-[-0.02em] text-black flex items-center gap-[0.28em]">
                        <span>{item.step}</span>
                        {idx === WHAT_I_DO.length - 1 && <Dots count={2} />}
                      </div>
                    </M>
                    <M>
                      <p className="text-[15px] sm:text-[18px] font-light leading-[1.22] tracking-[-0.02em] text-black/75">
                        {item.desc}
                      </p>
                    </M>
                  </div>
                ))}
              </div>
            </div>

            {/* 8. How I Work & Quick Facts */}
            <div className="flex flex-col gap-8 pt-6">
              <div className="max-w-[600px] sm:ml-auto sm:text-right space-y-3">
                <M>
                  <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                    how i work
                  </div>
                </M>
                {HOW_I_WORK.map((line, i) => (
                  <M key={i}>
                    <p className="text-[15px] sm:text-[18px] font-light leading-[1.24] tracking-[-0.02em] text-black/80">
                      <span className="text-[#d92626] font-semibold mr-2 tabular-nums">
                        ({pad(i + 1)})
                      </span>
                      {line}
                    </p>
                  </M>
                ))}
              </div>

              <div className="max-w-[620px] space-y-3">
                <M>
                  <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                    quick facts
                  </div>
                </M>
                {QUICK_FACTS.map((fact) => (
                  <M key={fact.k}>
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[14px] sm:text-[16px] leading-[1.2]">
                      <span className="uppercase text-[11px] sm:text-[13px] font-semibold text-black/45 w-28 shrink-0">
                        {fact.k}
                      </span>
                      <span className="font-medium text-black">{fact.v}</span>
                    </div>
                  </M>
                ))}
              </div>
            </div>

            {/* 9. Footer Controls */}
            <div className="pt-8 border-t border-black/15 flex flex-wrap items-center justify-between gap-5">
              <div className="text-[13px] sm:text-[15px] uppercase tracking-[-0.02em] font-light text-black/55">
                © M. Nagaruthwik · One Prime Studio
              </div>

              <div className="flex flex-wrap items-center gap-6 text-[14px] sm:text-[16px] uppercase tracking-[-0.03em]">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex items-center gap-2 font-semibold border-b pb-0.5 transition-colors duration-[450ms] ease-[cubic-bezier(0.87,0,0.13,1)] cursor-pointer focus-visible:outline-none ${
                    copied
                      ? "text-[#d92626] border-[#d92626]"
                      : "text-black border-black hover:text-[#d92626] hover:border-[#d92626]"
                  }`}
                >
                  <span className="inline-block w-[0.60em] h-[0.60em] rounded-full bg-current shrink-0" />
                  <span>{copied ? "copied ✓" : "hello@nagaruthwik.com"}</span>
                </button>

                <a
                  href="mailto:hello@nagaruthwik.com?subject=Project%20Inquiry"
                  className="group inline-flex items-center gap-1.5 font-semibold text-black hover:text-[#d92626] transition-colors duration-[450ms] ease-[cubic-bezier(0.87,0,0.13,1)]"
                >
                  <HoverLine mode="draw">start a project</HoverLine>
                  <ArrowIcon direction="up-right" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}