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
import { gsap, MASK_EASE, PRIME, PRIME_DURATION } from "@/lib/gsap";
import { type CapabilityDetail } from "@/content/services";
import { HoverLine } from "./HoverLink";
import { ArrowIcon } from "./ArrowIcon";

type Props = {
  isOpen: boolean;
  service: CapabilityDetail | null;
  totalCount: number;
  onClose: () => void;
  onNavigate: (direction: -1 | 1) => void;
};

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

let servicePageLocked = false;
function lockPage() {
  if (servicePageLocked) return;
  servicePageLocked = true;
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
  if (!servicePageLocked) return;
  servicePageLocked = false;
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

/** Masked line reveal inside the shader dome */
function M({ children, as = "div" }: { children: ReactNode; as?: "div" | "span" }) {
  const Tag = as;
  return (
    <Tag className="block overflow-hidden py-[0.06em] -my-[0.06em]">
      <Tag data-sd className="block will-change-transform">
        {children}
      </Tag>
    </Tag>
  );
}

const subscribeNoop = () => () => {};

const SHIP_OFFSETS = [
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

export default function ServiceDrawer({
  isOpen,
  service,
  totalCount,
  onClose,
  onNavigate,
}: Props) {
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
  const closeRef = useRef<HTMLButtonElement>(null);
  const topFeatherRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const titleId = useId();

  const pv = useRef({ p: 0, exit: 0, active: false });
  const drawRef = useRef<(() => void) | null>(null);
  const webglCleanupRef = useRef<(() => void) | null>(null);
  const webglInitialized = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const prevServiceId = useRef<string | null>(null);
  const onCloseRef = useRef(onClose);
  const onNavRef = useRef(onNavigate);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
    onNavRef.current = onNavigate;
  });

  /* ---------- Lazy Three.js Dome Shader Setup (no setState in effect) ---------- */
  useEffect(() => {
    if (!isClient || !isOpen || webglInitialized.current) return;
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
      scene.add(panel);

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
        renderer.render(scene, camera);
      };

      const loop = () => {
        if (pv.current.active) frame();
      };
      gsap.ticker.add(loop);
      drawRef.current = frame;
      frame();

      webglCleanupRef.current = () => {
        disposed = true;
        gsap.ticker.remove(loop);
        drawRef.current = null;
        ro.disconnect();
        unit.dispose();
        panelMat.dispose();
        renderer.dispose();
      };
    })();
  }, [isClient, isOpen]);

  const currentServiceId = service?.id ?? null;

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
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-sd]"));

    if (isOpen) {
      wasOpen.current = true;
      prevServiceId.current = currentServiceId;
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
          {
            yPercent: 0,
            duration: T(1.05),
            ease: MASK_EASE,
            stagger: reduced ? 0 : { amount: 0.6 },
          },
          at(0.58)
        )
        .to(closeBtn, { opacity: 1, duration: T(0.5), ease: "power2.out" }, at(0.85))
        .to(
          topFeatherRef.current,
          { opacity: 1, duration: T(0.5), ease: "power2.out" },
          at(0.85)
        );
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
            drawRef.current?.();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isClient, isOpen]);

  /* ---------- Re-animate masked content smoothly when cycling prev/next ---------- */
  useEffect(() => {
    if (!isClient || !isOpen || !service) return;
    if (prevServiceId.current === service.id) return;
    prevServiceId.current = service.id;

    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;

    scroller.scrollTop = 0;
    lenisRef.current?.scrollTo(0, { immediate: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const items = Array.from(content.querySelectorAll<HTMLElement>("[data-sd]"));
    gsap.fromTo(
      items,
      { yPercent: 105 },
      {
        yPercent: 0,
        duration: PRIME_DURATION,
        stagger: { amount: 0.32 },
        ease: PRIME,
        overwrite: "auto",
      }
    );
  }, [isClient, isOpen, service]);

  /* ---------- Background wheel lock ---------- */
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

  /* ---------- Esc + Prev/Next Arrow + Focus Trap ---------- */
  useEffect(() => {
    if (!isClient || !isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onNavRef.current(1);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onNavRef.current(-1);
        return;
      }
      if (e.key !== "Tab") return;
      const root = rootRef.current;
      if (!root) return;
      const f = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button, a[href], [tabindex]:not([tabindex="-1"])'
        )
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
  }, [isClient, isOpen]);

  /* ---------- Lenis inner smooth scroll ---------- */
  useEffect(() => {
    if (!isClient || !isOpen) {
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
  }, [isClient, isOpen]);

  /* ---------- Unmount safety ---------- */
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
      aria-hidden={!isOpen}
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

      {/* AboutDrawer WebGL Dome Panel — NO static shadow-2xl; shadow renders dynamically in WebGL shader */}
      <div
        ref={panelRef}
        className="absolute bottom-0 left-2 right-2 top-2 lg:left-auto lg:w-[62vw] max-w-[1040px]"
      >
        {/* Oversized canvas captures soft moving shadow along left & top dome edges */}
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

        {/* Scrollable Editorial Content (clipped cleanly to panelRef bounds) */}
        <div
          ref={scrollRef}
          tabIndex={0}
          data-lenis-prevent
          className="relative z-10 h-full overflow-y-auto overflow-x-hidden overscroll-contain px-6 sm:px-10 md:px-14 pb-16 pt-8 focus:outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {service && (
            <div ref={contentRef} className="flex flex-col gap-12 sm:gap-14">
              {/* 1. Staggered Approach-Style Opening Lockup */}
              <div className="pt-2 pr-20 flex flex-col gap-[1.15em] uppercase text-[11px] sm:text-[13px] md:text-[14px] font-semibold leading-[1.06] tracking-[-0.01em] text-black">
                <div className="ml-[1.5em]">
                  <M>
                    <div>SERVICE DOSSIER</div>
                  </M>
                  <M>
                    <div className="flex items-center gap-[0.28em]">
                      <span className="tabular-nums">
                        {service.number} · 0{totalCount}
                      </span>
                      <Dots count={2} />
                    </div>
                  </M>
                </div>

                <div className="ml-[5.2em]">
                  <M>
                    <div className="font-normal text-black/60">
                      SPRINT · {service.timeline}
                    </div>
                  </M>
                  <M>
                    <div className="font-normal text-black/60">
                      HYDERABAD · &rsquo;27
                    </div>
                  </M>
                  <M>
                    <div>ONEPRIME</div>
                  </M>
                </div>

                <div className="ml-0">
                  <M>
                    <div className="text-black/45 lowercase font-medium">
                      built for
                    </div>
                  </M>
                  <M>
                    <div className="flex items-center gap-[0.28em]">
                      <Dots count={2} />
                      <span>{service.idealForShort}</span>
                    </div>
                  </M>
                </div>
              </div>

              {/* 2. Big Monumental Service Title & Lead Statement */}
              <div className="space-y-4 pt-4 border-t border-black/15">
                <h2
                  id={titleId}
                  className="text-[clamp(36px,5.2vw,68px)] font-semibold uppercase leading-[0.88] tracking-[-0.05em] text-black pt-2"
                >
                  <M as="span">
                    <span className="block">{service.title}</span>
                  </M>
                </h2>

                <M>
                  <p className="text-[20px] sm:text-[26px] md:text-[30px] font-medium leading-[1.08] tracking-[-0.04em] text-black max-w-[34ch]">
                    {service.tagline}
                  </p>
                </M>
              </div>

              {/* 3. Key Impact Strip (3 Large Stats) */}
              <div className="grid grid-cols-3 gap-4 sm:gap-8 py-6 border-y border-black/15">
                {service.stats.map((stat) => (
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

              {/* 4. Staggered Approach-Style Narrative (Bottleneck / Execution / Overview) */}
              <div className="flex flex-col gap-9 sm:gap-11">
                <div className="max-w-[540px] sm:ml-[4%] space-y-1.5">
                  <M>
                    <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                      the bottleneck
                    </div>
                  </M>
                  <M>
                    <p className="text-[17px] sm:text-[22px] font-medium leading-[1.12] tracking-[-0.03em] text-black">
                      {service.challenge}
                    </p>
                  </M>
                </div>

                <div className="max-w-[540px] sm:ml-[18%] space-y-1.5">
                  <M>
                    <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                      how i engineer it
                    </div>
                  </M>
                  <M>
                    <p className="text-[17px] sm:text-[22px] font-medium leading-[1.12] tracking-[-0.03em] text-black">
                      {service.approach}
                    </p>
                  </M>
                </div>

                <div className="max-w-[640px] space-y-1.5 pt-1">
                  <M>
                    <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                      single-operator craft
                    </div>
                  </M>
                  <M>
                    <p className="text-[15px] sm:text-[18px] font-light leading-[1.28] tracking-[-0.02em] text-black/80">
                      {service.overview}
                    </p>
                  </M>
                </div>
              </div>

              {/* 5. Sculptural Staggered Deliverables (Approach-style, zero generic bullet lines) */}
              <div className="flex flex-col gap-5 sm:gap-6 pt-4">
                <M>
                  <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em] flex items-center gap-[0.3em]">
                    <span>what actually ships</span>
                    <Dots count={2} />
                  </div>
                </M>

                <div className="flex flex-col gap-4 sm:gap-5">
                  {service.deliverables.map((item, idx) => (
                    <div
                      key={item}
                      className={`${SHIP_OFFSETS[idx % SHIP_OFFSETS.length]} max-w-[600px]`}
                    >
                      <M>
                        <div className="flex items-baseline gap-3 sm:gap-4">
                          <span className="text-[11px] sm:text-[13px] font-light tabular-nums text-[#d92626] shrink-0">
                            0{idx + 1}
                          </span>
                          <span className="text-[20px] sm:text-[28px] md:text-[32px] font-semibold leading-[1.02] tracking-[-0.04em] text-black">
                            {item}
                          </span>
                        </div>
                      </M>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. Stepped Diagonal Sprint Cadence (Echoing ApproachSection step-down) */}
              <div className="flex flex-col gap-6 sm:gap-7 pt-6">
                <M>
                  <div className="flex items-baseline gap-3 text-[15px] sm:text-[18px] font-medium tracking-[-0.02em]">
                    <span className="lowercase text-black/45">sprint rhythm</span>
                    <span className="uppercase text-[12px] sm:text-[14px] font-semibold text-black tabular-nums">
                      · {service.timeline}
                    </span>
                  </div>
                </M>

                <div className="flex flex-col gap-6 sm:gap-7">
                  {service.process.map((phase, idx) => (
                    <div
                      key={phase.step}
                      className={`${CADENCE_OFFSETS[idx % CADENCE_OFFSETS.length]} max-w-[480px] space-y-1`}
                    >
                      <M>
                        <div className="text-[14px] sm:text-[16px] font-semibold uppercase tracking-[-0.02em] text-black flex items-center gap-[0.28em]">
                          <span>{phase.step}</span>
                          {idx === service.process.length - 1 && <Dots count={2} />}
                        </div>
                      </M>
                      <M>
                        <p className="text-[15px] sm:text-[18px] font-light leading-[1.22] tracking-[-0.02em] text-black/75">
                          {phase.detail}
                        </p>
                      </M>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7. Asymmetric Proof & Editorial Slash Stack */}
              <div className="flex flex-col gap-8 pt-6">
                <div className="max-w-[600px] sm:ml-auto sm:text-right space-y-2">
                  <M>
                    <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                      shipped proof · {service.proof.project}
                    </div>
                  </M>
                  <M>
                    <div className="text-[24px] sm:text-[34px] font-semibold leading-[0.98] tracking-[-0.045em] text-[#d92626]">
                      {service.proof.result}
                    </div>
                  </M>
                  <M>
                    <p className="text-[15px] sm:text-[18px] font-light leading-[1.22] tracking-[-0.02em] text-black/80">
                      {service.proof.summary}
                    </p>
                  </M>
                </div>

                <div className="max-w-[620px] space-y-2">
                  <M>
                    <div className="lowercase text-[15px] sm:text-[18px] font-medium text-black/45 tracking-[-0.02em]">
                      architecture &amp; ownership
                    </div>
                  </M>
                  <M>
                    <div className="text-[18px] sm:text-[24px] font-semibold uppercase leading-[1.12] tracking-[-0.03em] text-black">
                      {service.stack.map((tech, i) => (
                        <span key={tech}>
                          {i > 0 ? " · " : ""}
                          {tech}
                        </span>
                      ))}
                    </div>
                  </M>
                  <M>
                    <p className="text-[14px] sm:text-[16px] font-light leading-[1.25] tracking-[-0.02em] text-black/65 pt-1">
                      {service.guarantee}
                    </p>
                  </M>
                </div>
              </div>

              {/* 8. Minimal Swiss Editorial Footer Controls */}
              <div className="pt-8 border-t border-black/15 flex flex-wrap items-center justify-between gap-5">
                <div className="flex items-center gap-5 text-[13px] sm:text-[15px] uppercase tracking-[-0.02em]">
                  <button
                    type="button"
                    onClick={() => onNavigate(-1)}
                    className="group inline-flex items-center gap-1.5 font-semibold text-black/60 hover:text-[#d92626] transition-colors cursor-pointer focus-visible:outline-none"
                  >
                    <ArrowIcon direction="left" />
                    <span>prev</span>
                  </button>
                  <span className="font-light text-black/40 tabular-nums">
                    {service.number} · 0{totalCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(1)}
                    className="group inline-flex items-center gap-1.5 font-semibold text-black/60 hover:text-[#d92626] transition-colors cursor-pointer focus-visible:outline-none"
                  >
                    <span>next</span>
                    <ArrowIcon direction="right" />
                  </button>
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
                    <span>
                      {copied ? "copied ✓" : "hello@nagaruthwik.com"}
                    </span>
                  </button>

                  <a
                    href={`mailto:hello@nagaruthwik.com?subject=${encodeURIComponent(
                      `Project Inquiry: ${service.title}`
                    )}`}
                    className="group inline-flex items-center gap-1.5 font-semibold text-black hover:text-[#d92626] transition-colors duration-[450ms] ease-[cubic-bezier(0.87,0,0.13,1)]"
                  >
                    <HoverLine mode="draw">start sprint</HoverLine>
                    <ArrowIcon direction="up-right" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
