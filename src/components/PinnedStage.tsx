"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, MASK_EASE, PRIME, prefersReducedMotion } from "@/lib/gsap";

/* ═══════════════════════════════════════════════════════════════════════════
   PINNED THREE.JS BACKDROP

   Motion sequence (one idea per phase, nothing competes):
   1. ENTRANCE  — each vector icon draws on once with PRIME, staggered, with a
                  crimson pen tip riding the draw head.
   2. IDLE      — one slow sheen per path. Nothing else moves.
   3. CURSOR    — strokes ink -> crimson near the pointer.
   4. SCROLL    — the four corner icons pen-lift (wipe out) in sequence while
                  the hero blurs; they redraw when scrolling back up. The
                  compass turns exactly 90deg (4-fold symmetric, so it lands
                  on itself). Waves and rails persist as the page frame.
   ═══════════════════════════════════════════════════════════════════════════ */

interface SvgIconSpec {
  id: string;
  /** Multiple SVG M-subpaths authored cleanly in 100x100 SVG box */
  d: string;
  anchorDesktop: [number, number];
  anchorMobile: [number, number];
  /** Icon size in reference pixels at 1440w desktop / proportional scale */
  sizeDesktop: number;
  sizeMobile: number;
  strokeWidth: number;
  baseAlpha: number;
  pulseAlpha: number;
  speed: number;
  phase: number;
  parallax: number;
  rotateSpeed: number;
  crimson?: boolean;
  /** Optional fullscreen guide rather than square icon box */
  fullViewport?: boolean;
}

const SVG_ICONS: SvgIconSpec[] = [
  {
    id: "figma-pen-vector",
    // Bezier curve with tangent handle line & center anchor diamond (symbolizes Figma precision)
    d: "M 14 78 L 86 22 M 16 78 C 18 32, 82 68, 84 22 M 50 40 L 60 50 L 50 60 L 40 50 L 50 40 M 14 72 C 17.3 72, 20 74.7, 20 78 C 20 81.3, 17.3 84, 14 84 C 10.7 84, 8 81.3, 8 78 C 8 74.7, 10.7 72, 14 72 M 86 16 C 89.3 16, 92 18.7, 92 22 C 92 25.3, 89.3 28, 86 28 C 82.7 28, 80 25.3, 80 22 C 80 18.7, 82.7 16, 86 16",
    anchorDesktop: [0.13, 0.37],
    anchorMobile: [0.14, 0.25],
    sizeDesktop: 120,
    sizeMobile: 62,
    strokeWidth: 1.25,
    baseAlpha: 0.085,
    pulseAlpha: 0.48,
    speed: 0.14,
    phase: 0.0,
    parallax: 12,
    rotateSpeed: 0.0,
    crimson: true,
  },
  {
    id: "kinetic-arrow-frame",
    // Geometric North-East Navigation Arrow framed by crisp viewfinder corners
    d: "M 14 32 L 14 14 L 32 14 M 68 86 L 86 86 L 86 68 M 28 72 L 72 28 M 42 28 L 72 28 L 72 58",
    anchorDesktop: [0.16, 0.72],
    anchorMobile: [0.14, 0.78],
    sizeDesktop: 92,
    sizeMobile: 52,
    strokeWidth: 1.3,
    baseAlpha: 0.085,
    pulseAlpha: 0.45,
    speed: 0.17,
    phase: 0.35,
    parallax: -10,
    rotateSpeed: 0.0,
    crimson: true,
  },
  {
    id: "swiss-compass-reticle",
    // Concentric orbital circle + 4 registration hairlines + inner diamond node
    d: "M 50 12 C 71 12, 88 29, 88 50 C 88 71, 71 88, 50 88 C 29 88, 12 71, 12 50 C 12 29, 29 12, 50 12 M 50 2 L 50 18 M 50 82 L 50 98 M 2 50 L 18 50 M 82 50 L 98 50 M 50 32 L 68 50 L 50 68 L 32 50 L 50 32",
    anchorDesktop: [0.87, 0.34],
    anchorMobile: [0.86, 0.27],
    sizeDesktop: 132,
    sizeMobile: 68,
    strokeWidth: 1.15,
    baseAlpha: 0.08,
    pulseAlpha: 0.42,
    speed: 0.11,
    phase: 0.62,
    parallax: -14,
    rotateSpeed: 0.045, // truthy flag: compass turns 90deg with scroll
    crimson: true,
  },
  {
    id: "code-brackets-icon",
    // Minimalist developer brackets </>
    d: "M 34 26 L 12 50 L 34 74 M 58 20 L 42 80 M 66 26 L 88 50 L 66 74",
    anchorDesktop: [0.85, 0.71],
    anchorMobile: [0.86, 0.78],
    sizeDesktop: 100,
    sizeMobile: 54,
    strokeWidth: 1.3,
    baseAlpha: 0.085,
    pulseAlpha: 0.44,
    speed: 0.15,
    phase: 0.82,
    parallax: 11,
    rotateSpeed: 0.0,
    crimson: true,
  },
  {
    id: "sanctuary-halo-crown",
    // Single calm architectural portal halo crowning above center Columns 4-9
    d: "M 12 72 C 12 20, 88 20, 88 72",
    anchorDesktop: [0.5, 0.5],
    anchorMobile: [0.5, 0.52],
    sizeDesktop: 560,
    sizeMobile: 320,
    strokeWidth: 0.9,
    baseAlpha: 0.045,
    pulseAlpha: 0.24,
    speed: 0.08,
    phase: 0.25,
    parallax: 5,
    rotateSpeed: 0.0,
    crimson: false,
  },
  {
    id: "upper-editorial-wave",
    // Sweeping horizontal Swiss ribbon arc crossing the upper third
    d: "M -4 26 C 24 22, 34 10, 50 13 C 68 16, 78 28, 104 20",
    anchorDesktop: [0.5, 0.5],
    anchorMobile: [0.5, 0.5],
    sizeDesktop: 1,
    sizeMobile: 1,
    strokeWidth: 1.05,
    baseAlpha: 0.05,
    pulseAlpha: 0.36,
    speed: 0.068,
    phase: 0.12,
    parallax: 10,
    rotateSpeed: 0.0,
    crimson: true,
    fullViewport: true,
  },
  {
    id: "lower-editorial-wave",
    // Counter-balanced lower Swiss ribbon arc framing bottom third
    d: "M 104 78 C 76 74, 66 86, 50 83 C 32 80, 22 68, -4 74",
    anchorDesktop: [0.5, 0.5],
    anchorMobile: [0.5, 0.5],
    sizeDesktop: 1,
    sizeMobile: 1,
    strokeWidth: 1.0,
    baseAlpha: 0.048,
    pulseAlpha: 0.32,
    speed: 0.056,
    phase: 0.58,
    parallax: -9,
    rotateSpeed: 0.0,
    crimson: false,
    fullViewport: true,
  },
  {
    id: "swiss-grid-rails",
    // Crisp architectural margin construction rails with subtle midpoint ticks
    d: "M 24 6 L 24 94 M 76 6 L 76 94 M 22.8 50 L 25.2 50 M 74.8 50 L 77.2 50",
    anchorDesktop: [0.5, 0.5],
    anchorMobile: [0.5, 0.5],
    sizeDesktop: 1,
    sizeMobile: 1,
    strokeWidth: 0.85,
    baseAlpha: 0.042,
    pulseAlpha: 0.16,
    speed: 0.06,
    phase: 0.45,
    parallax: 0,
    rotateSpeed: 0.0,
    crimson: false,
    fullViewport: true,
  },
];

/** Icons that pen-lift (wipe out) as the hero blurs; the rest persist as the page frame */
const WIPE_IDS = [
  "figma-pen-vector",
  "kinetic-arrow-frame",
  "swiss-compass-reticle",
  "code-brackets-icon",
];

interface PathPt {
  x: number;
  y: number;
}

/** Parses SVG `d` into distinct `M` subpaths so disconnected strokes never jump linearly */
function sampleSvgSubpaths(d: string, vb = 100, stepsPerSeg = 34): { pts: PathPt[]; prog: number[] }[] {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g) ?? [];
  const subpaths: PathPt[][] = [];
  let current: PathPt[] = [];
  let idx = 0;
  let cx = 0;
  let cy = 0;
  let cmd = "";

  const nextNum = () => parseFloat(tokens[idx++] ?? "0");
  const flush = () => {
    if (current.length >= 2) subpaths.push(current);
    current = [];
  };

  while (idx < tokens.length) {
    const t = tokens[idx];
    if (/^[a-zA-Z]$/.test(t)) {
      cmd = t;
      idx++;
    }

    if (cmd === "M" || cmd === "m") {
      flush();
      const nx = nextNum() + (cmd === "m" ? cx : 0);
      const ny = nextNum() + (cmd === "m" ? cy : 0);
      cx = nx;
      cy = ny;
      current.push({ x: cx / vb, y: cy / vb });
      cmd = cmd === "m" ? "l" : "L";
    } else if (cmd === "L" || cmd === "l") {
      const nx = nextNum() + (cmd === "l" ? cx : 0);
      const ny = nextNum() + (cmd === "l" ? cy : 0);
      const subSteps = 12;
      for (let s = 1; s <= subSteps; s++) {
        const u = s / subSteps;
        current.push({
          x: (cx + (nx - cx) * u) / vb,
          y: (cy + (ny - cy) * u) / vb,
        });
      }
      cx = nx;
      cy = ny;
    } else if (cmd === "C" || cmd === "c") {
      const rel = cmd === "c";
      const x1 = nextNum() + (rel ? cx : 0);
      const y1 = nextNum() + (rel ? cy : 0);
      const x2 = nextNum() + (rel ? cx : 0);
      const y2 = nextNum() + (rel ? cy : 0);
      const nx = nextNum() + (rel ? cx : 0);
      const ny = nextNum() + (rel ? cy : 0);
      for (let s = 1; s <= stepsPerSeg; s++) {
        const u = s / stepsPerSeg;
        const inv = 1 - u;
        const x =
          inv * inv * inv * cx +
          3 * inv * inv * u * x1 +
          3 * inv * u * u * x2 +
          u * u * u * nx;
        const y =
          inv * inv * inv * cy +
          3 * inv * inv * u * y1 +
          3 * inv * u * u * y2 +
          u * u * u * ny;
        current.push({ x: x / vb, y: y / vb });
      }
      cx = nx;
      cy = ny;
    } else {
      idx++;
    }
  }
  flush();

  // Unified sequential normalized progress across all subpaths in this icon
  // so multi-stroke SVG icons draw stroke-by-stroke like authentic SVG pen traces
  const lengths = subpaths.map((pts) => {
    let l = 0;
    for (let i = 1; i < pts.length; i++) {
      l += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }
    return l;
  });
  const totalLen = Math.max(lengths.reduce((a, b) => a + b, 0), 1e-4);

  let acc = 0;
  return subpaths.map((pts, sIdx) => {
    const prog: number[] = [];
    let localAcc = 0;
    for (let i = 0; i < pts.length; i++) {
      if (i > 0) {
        localAcc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      }
      prog.push((acc + localAcc) / totalLen);
    }
    acc += lengths[sIdx];
    return { pts, prog };
  });
}

function buildMultiSubpathRibbon(subpaths: { pts: PathPt[]; prog: number[] }[]): THREE.BufferGeometry {
  let totalVerts = 0;
  subpaths.forEach((sp) => {
    totalVerts += sp.pts.length * 2;
  });

  const positions = new Float32Array(totalVerts * 3);
  const dirs = new Float32Array(totalVerts * 2);
  const sides = new Float32Array(totalVerts);
  const progresses = new Float32Array(totalVerts);
  const indices: number[] = [];

  let vOffset = 0;
  subpaths.forEach(({ pts, prog }) => {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(n - 1, i + 1)];
      let tx = next.x - prev.x;
      let ty = -(next.y - prev.y); // convert SVG top-down Y to Three.js up-positive Y
      const len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;

      const base = vOffset + i * 2;
      for (let s = 0; s < 2; s++) {
        const vi = base + s;
        positions[vi * 3 + 0] = pts[i].x;
        positions[vi * 3 + 1] = pts[i].y;
        positions[vi * 3 + 2] = 0;
        dirs[vi * 2 + 0] = tx;
        dirs[vi * 2 + 1] = ty;
        sides[vi] = s === 0 ? -1 : 1;
        progresses[vi] = prog[i];
      }

      if (i < n - 1) {
        const a = base;
        const b = base + 1;
        const c = base + 2;
        const d = base + 3;
        indices.push(a, b, c, b, d, c);
      }
    }
    vOffset += n * 2;
  });

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("aDir", new THREE.BufferAttribute(dirs, 2));
  geom.setAttribute("aSide", new THREE.BufferAttribute(sides, 1));
  geom.setAttribute("aProgress", new THREE.BufferAttribute(progresses, 1));
  geom.setIndex(indices);
  return geom;
}

const SVG_ICON_VERT = /* glsl */ `
  attribute vec2 aDir;
  attribute float aSide;
  attribute float aProgress;

  uniform vec2 uResolution;
  uniform vec2 uAnchor;
  uniform vec2 uIconBoxSize;
  uniform float uWidth;
  uniform float uAngle;
  uniform float uParallax;
  uniform float uScroll;
  uniform vec2 uMouse;

  varying float vSide;
  varying float vProgress;
  varying vec2 vPx;

  void main() {
    vSide = aSide;
    vProgress = aProgress;

    // Normalized SVG coords centered around (0.5, 0.5)
    vec2 centered = vec2(position.x - 0.5, 0.5 - position.y);

    float cs = cos(uAngle);
    float sn = sin(uAngle);
    vec2 rotPos = vec2(
      centered.x * cs - centered.y * sn,
      centered.x * sn + centered.y * cs
    );
    vec2 rotDir = vec2(
      aDir.x * cs - aDir.y * sn,
      aDir.x * sn + aDir.y * cs
    );

    vec2 anchorPx = vec2(uAnchor.x * uResolution.x, (1.0 - uAnchor.y) * uResolution.y);
    anchorPx.x += uMouse.x * uParallax;
    anchorPx.y += uMouse.y * uParallax * 0.7 + (uScroll - 0.5) * uParallax * 1.6;

    vec2 screenPx = anchorPx + rotPos * uIconBoxSize;

    // Aspect-preserved screen tangent normalization
    vec2 pxDir = normalize(vec2(rotDir.x * uIconBoxSize.x, rotDir.y * uIconBoxSize.y) + vec2(1e-5));
    vec2 normal = vec2(-pxDir.y, pxDir.x);

    float halfPx = (uWidth * 0.5) + 0.6;
    vec2 finalPx = screenPx + normal * aSide * halfPx;
    vPx = finalPx;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPx, 0.0, 1.0);
  }
`;

const SVG_ICON_FRAG = /* glsl */ `
  uniform float uDraw;
  uniform float uErase;
  uniform float uTime;
  uniform float uBaseAlpha;
  uniform float uPulseAlpha;
  uniform float uSpeed;
  uniform float uPhase;
  uniform float uCrimson;
  uniform float uScrollBoost;
  uniform float uReduced;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  varying float vSide;
  varying float vProgress;
  varying vec2 vPx;

  void main() {
    const float TAIL = 0.05;

    // visible window [uErase, uDraw] with soft edges on both ends
    float headPos = uDraw * (1.0 + TAIL);
    float tailPos = uErase * (1.0 + TAIL);
    float vis = (1.0 - smoothstep(headPos - TAIL, headPos, vProgress))
              * smoothstep(tailPos - TAIL, tailPos, vProgress);
    if (vis <= 0.002) discard;

    float edge = 1.0 - smoothstep(0.32, 1.0, abs(vSide));

    // pen tip: crimson spark riding the draw head, only while drawing
    float live = smoothstep(0.0, 0.03, uDraw) * (1.0 - smoothstep(0.96, 1.0, uDraw));
    float tip = exp(-pow((vProgress - (headPos - TAIL * 0.6)) / 0.022, 2.0)) * live;

    // idle: a single slow sheen, only once fully drawn
    float settled = smoothstep(0.98, 1.0, uDraw)
                  * (1.0 - smoothstep(0.0, 0.05, uErase))
                  * (1.0 - uReduced);
    float head = fract(uTime * uSpeed * 0.5 + uPhase);
    float d = abs(vProgress - head);
    d = min(d, 1.0 - d);
    float sheen = exp(-pow(d / 0.07, 2.0)) * settled;

    // cursor proximity: strokes ink -> crimson near the pointer
    vec2 mousePx = (uMouse * 0.5 + 0.5) * uResolution;
    float hover = (1.0 - smoothstep(0.0, 220.0, distance(vPx, mousePx))) * settled;

    float glow = clamp(sheen * 0.55 + hover, 0.0, 1.0);
    float baseVis = uBaseAlpha * mix(0.7, 1.3, uScrollBoost);
    float alpha = (baseVis + glow * uPulseAlpha + tip * 0.9) * edge * vis;

    vec3 ink = vec3(0.05, 0.05, 0.06);
    vec3 crimson = vec3(0.851, 0.149, 0.149); // #d92626
    vec3 col = mix(ink, crimson, clamp(tip + glow * uCrimson, 0.0, 1.0));

    gl_FragColor = vec4(col, alpha);
  }
`;

const PORTRAIT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTRAIT_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uQuadSize;
  uniform vec2 uTexSize;
  uniform vec2 uObjPos;
  uniform float uZoom;
  uniform float uOriginTop;
  uniform float uReveal;
  uniform float uBlur;
  uniform float uGray;
  uniform float uWash;
  uniform float uSideFeather;
  uniform float uBottomFeather;
  uniform float uMobileScrim;
  uniform float uGlobalOpacity;

  varying vec2 vUv;

  vec2 getCoverUv(vec2 uv) {
    float quadAsp = uQuadSize.x / max(uQuadSize.y, 1.0);
    float texAsp = uTexSize.x / max(uTexSize.y, 1.0);
    vec2 texScale = vec2(1.0);
    if (quadAsp > texAsp) {
      texScale.y = texAsp / max(quadAsp, 0.001);
    } else {
      texScale.x = quadAsp / max(texAsp, 0.001);
    }
    vec2 pivot = mix(vec2(0.5, 0.5), vec2(0.5, 1.0), uOriginTop);
    vec2 zUv = (uv - pivot) / max(uZoom, 0.001) + pivot;
    vec2 anchor = vec2(uObjPos.x, 1.0 - uObjPos.y);
    return (zUv - anchor) * texScale + anchor;
  }

  vec3 sampleOpticBlur(vec2 baseUv, float blurAmt) {
    if (blurAmt <= 0.01) {
      return texture2D(uTex, clamp(baseUv, 0.002, 0.998)).rgb;
    }
    vec2 radius = vec2(0.022, 0.022 * (uTexSize.x / max(uTexSize.y, 1.0))) * blurAmt;
    vec3 acc = vec3(0.0);
    float golden = 2.39996323;
    for (int i = 0; i < 16; i++) {
      float fi = float(i);
      float r = sqrt((fi + 0.5) / 16.0);
      float theta = fi * golden;
      vec2 offset = vec2(cos(theta), sin(theta)) * r * radius;
      acc += texture2D(uTex, clamp(baseUv + offset, 0.002, 0.998)).rgb;
    }
    return acc / 16.0;
  }

  void main() {
    float insetTop = 0.16 * (1.0 - uReveal);
    float insetX = 0.12 * (1.0 - uReveal);
    if (vUv.x < insetX || vUv.x > 1.0 - insetX || vUv.y > 1.0 - insetTop) {
      discard;
    }

    vec2 texUv = getCoverUv(vUv);
    vec3 rgb = sampleOpticBlur(texUv, uBlur);
    rgb = clamp((rgb - 0.5) * 1.04 + 0.525, 0.0, 1.0);

    float luma = dot(rgb, vec3(0.299, 0.587, 0.114));
    float sculptural = mix(luma, smoothstep(0.05, 0.94, luma), 0.35);
    vec3 col = mix(rgb, vec3(sculptural), uGray);

    if (uMobileScrim > 0.005) {
      float scrimBand = smoothstep(0.50, 0.0, vUv.y);
      col = mix(col, vec3(0.0), scrimBand * 0.78 * uMobileScrim);
    }

    col = mix(col, vec3(1.0), uWash);

    float topMask = smoothstep(1.0, 0.88, vUv.y);
    float leftMask = mix(1.0, smoothstep(0.0, 0.075, vUv.x), uSideFeather);
    float rightMask = mix(1.0, smoothstep(1.0, 0.925, vUv.x), uSideFeather);
    float botMask = mix(1.0, smoothstep(0.0, 0.18, vUv.y), uBottomFeather);

    float alpha = topMask * leftMask * rightMask * botMask * uGlobalOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

export default function PinnedStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = prefersReducedMotion();
    let disposed = false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);

    // 1. Build Aspect-True Animated SVG Vector Icons
    const iconEntries: {
      spec: SvgIconSpec;
      geom: THREE.BufferGeometry;
      mat: THREE.ShaderMaterial;
      mesh: THREE.Mesh;
    }[] = [];

    const iconDrawState: Record<string, { val: number }> = {};

    SVG_ICONS.forEach((spec) => {
      const subpaths = sampleSvgSubpaths(spec.d, 100, 32);
      const geom = buildMultiSubpathRibbon(subpaths);
      iconDrawState[spec.id] = { val: reduced ? 1 : 0 };

      const mat = new THREE.ShaderMaterial({
        vertexShader: SVG_ICON_VERT,
        fragmentShader: SVG_ICON_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
          uAnchor: { value: new THREE.Vector2(...spec.anchorDesktop) },
          uIconBoxSize: { value: new THREE.Vector2(spec.sizeDesktop, spec.sizeDesktop) },
          uWidth: { value: spec.strokeWidth },
          uAngle: { value: 0 },
          uParallax: { value: spec.parallax },
          uScroll: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uDraw: { value: reduced ? 1 : 0 },
          uErase: { value: 0 },
          uTime: { value: 0 },
          uBaseAlpha: { value: spec.baseAlpha },
          uPulseAlpha: { value: spec.pulseAlpha },
          uSpeed: { value: spec.speed },
          uPhase: { value: spec.phase },
          uCrimson: { value: spec.crimson ? 1.0 : 0.0 },
          uScrollBoost: { value: 0 },
          uReduced: { value: reduced ? 1.0 : 0.0 },
        },
      });

      const mesh = new THREE.Mesh(geom, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 1;
      scene.add(mesh);
      iconEntries.push({ spec, geom, mat, mesh });
    });

    // 2. Build Pinned Hero Portrait Plane
    const portraitGeo = new THREE.PlaneGeometry(1, 1);
    const portraitMat = new THREE.ShaderMaterial({
      vertexShader: PORTRAIT_VERT,
      fragmentShader: PORTRAIT_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTex: { value: new THREE.Texture() },
        uQuadSize: { value: new THREE.Vector2(600, 700) },
        uTexSize: { value: new THREE.Vector2(1000, 1300) },
        uObjPos: { value: new THREE.Vector2(0.5, 0.12) },
        uZoom: { value: 1.0 },
        uOriginTop: { value: 0.0 },
        uReveal: { value: reduced ? 1.0 : 0.0 },
        uBlur: { value: 0.0 },
        uGray: { value: 0.0 },
        uWash: { value: 0.0 },
        uSideFeather: { value: 1.0 },
        uBottomFeather: { value: 0.0 },
        uMobileScrim: { value: 0.0 },
        uGlobalOpacity: { value: 1.0 },
      },
    });

    const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
    portraitMesh.frustumCulled = false;
    portraitMesh.renderOrder = 2;
    portraitMesh.visible = false;
    scene.add(portraitMesh);

    const revealObj = { val: reduced ? 1 : 0 };
    const settleZoom = { val: reduced ? 1 : 1.1 };

    let heroTex: THREE.Texture | null = null;
    let entranceStarted = false;

    const triggerEntrance = () => {
      if (disposed || entranceStarted || reduced) return;
      entranceStarted = true;

      gsap.to(revealObj, {
        val: 1,
        duration: 1.35,
        ease: MASK_EASE,
      });
      gsap.to(settleZoom, {
        val: 1,
        duration: 1.75,
        ease: "expo.out",
      });
      iconEntries.forEach((entry, idx) => {
        gsap.to(iconDrawState[entry.spec.id], {
          val: 1,
          duration: entry.spec.fullViewport ? 2.4 : 1.6,
          delay: 0.15 + idx * 0.14,
          ease: PRIME,
        });
      });
    };

    const onPreloaderExit = () => triggerEntrance();
    window.addEventListener("oneprime:preloader-exit", onPreloaderExit);

    // Failsafe if preloader already unmounted or took longer
    const failsafeTimer = window.setTimeout(triggerEntrance, 1900);

    const loader = new THREE.TextureLoader();
    loader.load("/images/figma/imgRectangle1.png", (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      const img = tex.image as HTMLImageElement | undefined;
      if (img?.naturalWidth && img?.naturalHeight) {
        portraitMat.uniforms.uTexSize.value.set(img.naturalWidth, img.naturalHeight);
      }
      portraitMat.uniforms.uTex.value = tex;
      heroTex = tex;
      portraitMesh.visible = true;
      document.documentElement.dataset.heroGl = "ready";
    });

    let anchorLeft = 0;
    let anchorDocTop = 0;
    let anchorW = 0;
    let anchorH = 0;
    let isMobile = false;

    const measureAnchor = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      isMobile = vw < 768;

      renderer.setSize(vw, vh, false);
      camera.left = 0;
      camera.right = vw;
      camera.top = vh;
      camera.bottom = 0;
      camera.updateProjectionMatrix();

      const scaleDesktop = Math.min(Math.max(vw / 1440, 0.72), 1.15);
      iconEntries.forEach((entry) => {
        const u = entry.mat.uniforms;
        u.uResolution.value.set(vw, vh);
        if (entry.spec.fullViewport) {
          u.uAnchor.value.set(0.5, 0.5);
          u.uIconBoxSize.value.set(vw, vh);
        } else if (isMobile) {
          u.uAnchor.value.set(...entry.spec.anchorMobile);
          u.uIconBoxSize.value.set(entry.spec.sizeMobile, entry.spec.sizeMobile);
        } else {
          u.uAnchor.value.set(...entry.spec.anchorDesktop);
          const s = entry.spec.sizeDesktop * scaleDesktop;
          u.uIconBoxSize.value.set(s, s);
        }
      });

      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>("[data-hero-portrait-anchor]")
      );
      const active = candidates.find((el) => {
        const style = window.getComputedStyle(el);
        return (
          style.display !== "none" &&
          el.offsetParent !== null &&
          el.getBoundingClientRect().width > 0
        );
      });

      if (active) {
        const r = active.getBoundingClientRect();
        anchorLeft = r.left;
        anchorDocTop = r.top + window.scrollY;
        anchorW = r.width;
        anchorH = r.height;
      } else {
        anchorW = isMobile ? vw : Math.min(vw * 0.46, 620);
        anchorH = isMobile ? vh * 0.77 : vh * 0.78;
        anchorLeft = (vw - anchorW) * 0.5;
        anchorDocTop = vh * 0.22;
      }
    };

    measureAnchor();
    const ro = new ResizeObserver(measureAnchor);
    ro.observe(document.documentElement);
    window.addEventListener("resize", measureAnchor, { passive: true });
    document.fonts?.ready
      .then(() => {
        if (!disposed) measureAnchor();
      })
      .catch(() => {});

    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      targetMouseX = (e.clientX / vw - 0.5) * 2;
      targetMouseY = -(e.clientY / vh - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let curScrollRatio = 0;
    let virtualTime = 0;
    let prevTs = performance.now();
    let prevScrollY = window.scrollY;
    let smoothVel = 0;
    const wipeEase = gsap.parseEase(PRIME);
    let rafId = 0;

    const renderLoop = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(renderLoop);

      const dt = Math.min((now - prevTs) / 1000, 0.05);
      prevTs = now;

      const sy = window.scrollY;
      const vh = Math.max(window.innerHeight, 1);
      const rawVel = (sy - prevScrollY) / Math.max(dt, 0.008);
      prevScrollY = sy;
      smoothVel += (Math.min(Math.abs(rawVel) / 1600, 1.5) - smoothVel) * 0.08;

      virtualTime += dt * (1 + smoothVel * 1.4);
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const targetProgress = Math.min(Math.max(sy / (vh * 0.72), 0), 1);
      curScrollRatio += (targetProgress - curScrollRatio) * (reduced ? 1 : 0.16);
      const easeProg = curScrollRatio * curScrollRatio * (3 - 2 * curScrollRatio);

      // Keep Hero portrait strictly locked at its exact initial place — ZERO scroll bounce or XY drift
      const curW = anchorW;
      const curH = anchorH;
      const curLeft = anchorLeft;
      const curTop = anchorDocTop;

      const quadCenterX = curLeft + curW * 0.5;
      const quadCenterY = vh - (curTop + curH * 0.5);

      portraitMesh.position.set(quadCenterX, quadCenterY, 0);
      portraitMesh.scale.set(Math.max(curW, 1), Math.max(curH, 1), 1);

      const u = portraitMat.uniforms;
      u.uQuadSize.value.set(Math.max(curW, 1), Math.max(curH, 1));
      u.uObjPos.value.set(0.5, isMobile ? 0.1 : 0.12);
      u.uOriginTop.value = isMobile ? 1.0 : 0.0;
      const baseZoom = isMobile ? 1.24 : 1.0;
      u.uZoom.value = baseZoom * settleZoom.val;
      u.uReveal.value = revealObj.val;

      u.uBlur.value = easeProg * 1.15;
      u.uGray.value = Math.min(easeProg * 1.25, 1.0);
      u.uWash.value = easeProg * 0.8;
      u.uSideFeather.value = isMobile ? easeProg : 1.0;
      u.uBottomFeather.value = easeProg;
      u.uMobileScrim.value = isMobile ? Math.max(0, 1.0 - curScrollRatio * 2.8) : 0.0;
      u.uGlobalOpacity.value = 1.0;

      const totalPageScroll =
        document.documentElement.scrollHeight > vh
          ? sy / (document.documentElement.scrollHeight - vh)
          : 0;

      iconEntries.forEach((entry) => {
        const lu = entry.mat.uniforms;
        lu.uTime.value = virtualTime;
        lu.uScroll.value = totalPageScroll;
        lu.uScrollBoost.value = easeProg;
        lu.uDraw.value = iconDrawState[entry.spec.id].val;
        lu.uAngle.value =
          !reduced && entry.spec.rotateSpeed ? easeProg * Math.PI * 0.5 : 0;
        const w = WIPE_IDS.indexOf(entry.spec.id);
        lu.uErase.value =
          w < 0 ? 0 : wipeEase(Math.min(Math.max((curScrollRatio - w * 0.1) / 0.55, 0), 1));
        lu.uMouse.value.set(mouseX, mouseY);
      });

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      window.clearTimeout(failsafeTimer);
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("oneprime:preloader-exit", onPreloaderExit);
      window.removeEventListener("resize", measureAnchor);
      window.removeEventListener("pointermove", onPointerMove);
      delete document.documentElement.dataset.heroGl;

      iconEntries.forEach((entry) => {
        scene.remove(entry.mesh);
        entry.geom.dispose();
        entry.mat.dispose();
      });
      scene.remove(portraitMesh);
      portraitGeo.dispose();
      portraitMat.dispose();
      heroTex?.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}