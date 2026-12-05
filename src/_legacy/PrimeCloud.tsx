"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import { stillLife } from "@/lib/vase";

/*
 * The hero's object, a swarm of navy sequins, full screen and held still behind the page: the hero is
 * see-through and scrolls away over it, and About (white) slides over it (it lives under the smoothed layer).
 *
 *   at rest   a still life after the photograph: a white vase, two open flowers, five buds, their stems and
 *             a few leaves (lib/vase.ts). The flowers sway in a slow air.
 *   scrolled  as the hero's type scrolls away, the bouquet flows into a bloom of eleven discs on one ring,
 *             each turned a little further than the last; scrolled back, it flows home. Each flake leaves in
 *             its own moment and travels on a curving path through the noise, as a swarm does.
 *
 * Every point is a small flat sequin: it lies mostly along its surface but tumbles a little on its own, so it
 * shows as a circle or a sliver as it turns, and it glints when it turns to the light. The surfaces are lit
 * from above and to the right (a face turned to the light thins, one turned from it fills in) and their
 * edges and outlines stay drawn. A few strays float free round the shape.
 *
 * The entrance: a fine dust over the whole screen gathers on a swirl, low parts first, so the still life
 * grows from the foot up while it turns to face you.
 *
 * Alive: every flake circles its place and drifts through 3D noise, the cloud swirls away from the cursor,
 * a click sends a ripple, a drag turns it and a spring brings it back, and a fast scroll makes it breathe
 * out. All of it is in the vertex shader; the points are uploaded once. It draws only until the hero has
 * scrolled away. `state.intro` (0..1) is tweened by the hero.
 */

type State = { intro: number };

/** the object's caption in the hero: the long one beside it on wide screens, the short one on phones */
export const FIGURE = {
  title: "Fig. 01, white flowers",
  long: "A vase, two flowers open and five in bud, in sequins. Drag to turn it; scroll and it becomes a bloom.",
  short: "Drag to turn it.",
};

const DISCS = 11;

const NOISE = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`;

const VERT = /* glsl */ `
  uniform float uTime, uIntro, uMorph, uPt, uAspect, uMouseOn, uRippleT, uDist, uScale, uVel, uSpin;
  uniform vec2 uMouse, uRippleAt, uOff, uField;
  uniform mat3 uRotA, uRotB;
  attribute vec3 aNormal; // the still life: the way its surface faces
  attribute vec4 aInfo;   // the still life: when it arrives, whether it is an edge, how much it sways, two-sided
  attribute vec4 aShape;  // the bloom: which disc, where on it (x, y on the unit disc), which part (0 front, 1 back, 2 rim)
  attribute vec4 aRand;   // a random, size, phase, another random (under 0.035: a stray flake)
  attribute vec3 aSeed;   // where it waits in the dust before the entrance, -1..1 on each axis
  varying float vAlpha;
  varying vec2 vAxis;
  varying float vSquash;

  ${NOISE}

  // the light, from above, right and in front, and the half-way vector for the glints
  const vec3 LIGHT = vec3(0.4467, 0.7444, 0.4963);
  const vec3 HALF = vec3(0.2582, 0.4303, 0.865);

  float smoother(float k) { return k * k * k * (k * (k * 6.0 - 15.0) + 10.0); }

  void main() {
    float t = uTime;
    float ph = aRand.z * 6.28318;
    float w = 0.6 + aRand.x * 0.8;

    // the still life: the flowers and their stems sway in a slow air, the vase holds still
    vec3 bodyA = position;
    float sway = aInfo.z;
    bodyA.x += sin(t * 0.62 + bodyA.y * 1.7) * 0.014 * sway;
    bodyA.z += cos(t * 0.5 + bodyA.y * 1.3) * 0.01 * sway;

    // the bloom: a disc on the ring at th, its long axis pointing out from the centre, turned about that
    // axis by phi, which goes a full turn round the ring while a slow wave runs round it
    const float DISCS = ${DISCS}.0;
    float layer = aShape.w;
    float rimB = step(1.5, layer);
    float th = aShape.x / DISCS * 6.28318 + uSpin;
    float phi = th + 0.9 + 0.3 * sin(th - t * 0.55);
    vec3 rad = vec3(cos(th), sin(th), 0.0);
    vec3 bx = cos(phi) * vec3(-sin(th), cos(th), 0.0) + sin(phi) * vec3(0.0, 0.0, 1.0);
    vec3 discN = cross(rad, bx);
    float side = layer < 0.5 ? 1.0 : (layer < 1.5 ? -1.0 : aRand.w * 2.0 - 1.0);
    vec3 bodyB = rad * 0.62 + (rad * aShape.y + bx * aShape.z) * 0.35 + discN * side * 0.0175;
    vec3 nB = discN * (layer > 0.5 && layer < 1.5 ? -1.0 : 1.0);

    // a swarm, never quite still: every flake circles its place, and drifts through slow noise
    vec3 life = vec3(sin(t * w + ph), cos(t * w * 0.83 + ph * 1.7), sin(t * w * 0.61 + ph * 2.3)) * 0.006;
    vec3 qa = bodyA * 3.0;
    life += vec3(snoise(qa + vec3(t * 0.12, 0.0, 0.0)), snoise(qa + vec3(0.0, t * 0.12, 5.0)), snoise(qa + vec3(2.0, 7.0, t * 0.12))) * 0.006;
    vec3 worldA = uRotA * (bodyA + life) * uScale + vec3(uOff, 0.0);
    vec3 worldB = uRotB * (bodyB + life) * uScale + vec3(uOff, 0.0);

    // the change, with the scroll: each flake leaves the bouquet in its own moment and flows to its disc on a
    // curving path, lifted and swirled through the noise on the way, as a swarm does
    float m = smoother(clamp((uMorph - aRand.x * 0.4) / 0.6, 0.0, 1.0));
    vec3 flow = vec3(snoise(aSeed * 1.5 + vec3(0.0, t * 0.1, 0.0)), snoise(aSeed * 1.5 + vec3(3.0, t * 0.1, 1.0)), snoise(aSeed * 1.5 + vec3(6.0, 2.0, t * 0.1)));
    vec3 target = mix(worldA, worldB, m) + (flow * 0.55 + vec3(0.0, 0.2, 0.0)) * sin(m * 3.14159) * uScale;
    vec3 face = normalize(mix(uRotA * aNormal, uRotB * nB, m) + 1e-4);
    float rim = mix(aInfo.y, rimB, m);
    float two = mix(aInfo.w, 0.0, m);

    // a few strays float free round the shape, as loose sequins do: each in its own direction, turning
    // slowly round the upright and bobbing a little
    float stray = step(aRand.w, 0.035);
    vec3 sd = normalize(aSeed + 1e-3);
    float sa = t * 0.06 * (0.5 + aRand.x);
    sd.xz = vec2(sd.x * cos(sa) - sd.z * sin(sa), sd.x * sin(sa) + sd.z * cos(sa));
    sd.y += sin(t * 0.3 + ph) * 0.06;
    float sr = 1.1 + aRand.x * 0.45;
    target = mix(target, vec3(uOff, 0.0) + sd * vec3(1.0, 0.95, 0.6) * sr * uScale, stray);

    // the entrance: the dust gathers on a swirl that unwinds as it lands, low parts first, so the still
    // life grows from the foot up (the latest order is 0.75: everything has landed when the clock reaches 1)
    float e = smoother(clamp((uIntro * 1.25 - 0.1 - aInfo.x) / 0.4, 0.0, 1.0));
    vec3 dust = aSeed * vec3(uField, 1.6);
    dust += vec3(snoise(aSeed * 2.0 + vec3(t * 0.08)), snoise(aSeed * 2.0 + vec3(4.0, 1.0, t * 0.08)), 0.0) * 0.18;
    vec3 p = mix(dust, target, e);
    float sw = (1.0 - e) * 1.7;
    vec2 rel = p.xy - uOff;
    p.xy = uOff + vec2(rel.x * cos(sw) - rel.y * sin(sw), rel.x * sin(sw) + rel.y * cos(sw));

    vec3 dir = normalize(aSeed + 1e-3);
    // a fast scroll breathes it out
    p += dir * uVel * 0.05 * uScale;

    // the ripple from a click, measured on screen
    vec4 c0 = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    float age = uTime - uRippleT;
    float ring = length((c0.xy / c0.w - uRippleAt) * vec2(uAspect, 1.0)) - age * 1.3;
    p += dir * exp(-ring * ring * 36.0) * exp(-age * 1.4) * 0.1 * uScale;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);

    // the cloud swirls away round the cursor
    vec4 c = projectionMatrix * mv;
    vec2 d = (c.xy / c.w - uMouse) * vec2(uAspect, 1.0);
    float f = uMouseOn * smoothstep(0.28, 0.0, length(d));
    vec2 nd = normalize(d + 1e-5);
    mv.xy += (nd * 0.75 + vec2(-nd.y, nd.x) * 0.6) * f * 0.14;
    mv.z += f * 0.1;

    gl_Position = projectionMatrix * mv;

    // the light on the body: a face turned to the light thins, one turned from it fills in; a face turned from
    // you all but goes (it is behind its body), unless it is a petal or a leaf; edges and outlines stay drawn
    float lit = smoothstep(0.05, 0.95, max(dot(face, LIGHT), 0.0));
    lit = mix(lit, max(lit, smoothstep(0.05, 0.95, max(dot(-face, LIGHT), 0.0))), two);
    float toward = mix(smoothstep(-0.15, 0.25, face.z), 1.0, two);
    float outline = smoothstep(0.72, 0.97, 1.0 - abs(face.z)) * (1.0 - two) * (1.0 - m);
    float a = mix(mix(mix(0.62, 0.95, m), mix(0.1, 0.3, m), lit) * mix(0.1, 1.0, toward), 0.92, max(rim, outline));
    a = mix(a, 0.5, stray);

    // every flake is a little flat sequin: it lies mostly along its surface but tumbles a little on its own,
    // so on screen it is a circle or a sliver as it turns, and it glints when it turns to the light
    vec3 tumble = normalize(vec3(sin(t * 0.7 * w + ph), cos(t * 0.9 * w + ph * 1.3), sin(t * 0.5 * w + ph * 2.1)));
    vec3 flake = normalize(mix(face, tumble, mix(0.35, 1.0, stray)));
    flake *= sign(flake.z + 1e-4);
    vSquash = max(flake.z, 0.2);
    vAxis = length(flake.xy) > 1e-3 ? normalize(flake.xy) : vec2(1.0, 0.0);
    float glint = pow(max(dot(flake, HALF), 0.0), 64.0);
    a = max(a, glint * 0.85);

    // sizes close to one another, so the still life stays clean; a glint swells a flake a little
    float size = mix(1.1, 1.65, (aRand.y - 0.7) / 0.9) * (1.0 + (1.0 - e) * 0.4) * (1.0 + f * 0.4) * (1.0 + glint * 0.45);
    gl_PointSize = uPt * size * (1.75 * uDist / -mv.z);
    vAlpha = mix(0.5, a, e) * smoothstep(0.0, 0.1, uIntro);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  varying vec2 vAxis;
  varying float vSquash;
  void main() {
    // the sequin seen at its angle: a disc squashed along the way it is tilted
    vec2 c = gl_PointCoord - 0.5;
    c.y = -c.y;
    float u = dot(c, vAxis) / vSquash;
    float v = dot(c, vec2(-vAxis.y, vAxis.x));
    float r = length(vec2(u, v));
    float a = smoothstep(0.5, 0.42, r) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

/** for every point, whatever the object: its randoms, and where it waits in the dust */
function extras(n: number) {
  const rand = new Float32Array(n * 4);
  const seed = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    rand.set([Math.random(), 0.7 + Math.random() * 0.9, Math.random(), Math.random()], i * 4);
    seed.set([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], i * 3);
  }
  return { rand, seed };
}

/** the points of every disc: faces sampled evenly over the unit disc, the rims dense round its edge */
function bloom(n: number) {
  const shape = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const k = i % DISCS;
    const pick = Math.random();
    const layer = pick < 0.4 ? 0 : pick < 0.64 ? 1 : 2;
    const a = Math.random() * Math.PI * 2;
    const r = layer === 2 ? 1 : Math.sqrt(Math.random()) * 0.985;
    shape.set([k, Math.cos(a) * r, Math.sin(a) * r, layer], i * 4);
  }
  return shape;
}

const subscribe = () => () => {};

export default function PrimeCloud({ state }: { state: { current: State } }) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  if (!mounted) return null;
  return createPortal(<Layer state={state} />, document.body);
}

function Layer({ state }: { state: { current: State } }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    const canvasBox = el?.querySelector<HTMLElement>("[data-canvas]");
    if (!el || !canvasBox) return;
    const still = prefersReducedMotion();
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    const px = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(px);
    renderer.setClearColor(0xffffff, 0);
    renderer.domElement.className = "block h-full w-full";
    canvasBox.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.set(0, 0, 6);

    // few enough that every sequin reads on its own
    const N = phone ? 11000 : 18000;
    const geo = new THREE.BufferGeometry();
    // each point has a place in both shapes: in the still life, and on a disc of the bloom
    const life = stillLife(N);
    geo.setAttribute("position", new THREE.BufferAttribute(life.pos, 3));
    geo.setAttribute("aNormal", new THREE.BufferAttribute(life.nrm, 3));
    geo.setAttribute("aInfo", new THREE.BufferAttribute(life.info, 4));
    geo.setAttribute("aShape", new THREE.BufferAttribute(bloom(N), 4));
    const more = extras(N);
    geo.setAttribute("aRand", new THREE.BufferAttribute(more.rand, 4));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(more.seed, 3));
    const uniforms = {
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uMorph: { value: 0 },
      uPt: { value: px },
      uAspect: { value: 1 },
      uDist: { value: 6 },
      uScale: { value: 1 },
      uOff: { value: new THREE.Vector2() },
      uField: { value: new THREE.Vector2(1, 1) },
      uSpin: { value: 0 },
      uVel: { value: 0 },
      uRotA: { value: new THREE.Matrix3() },
      uRotB: { value: new THREE.Matrix3() },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uMouseOn: { value: 0 },
      uRippleAt: { value: new THREE.Vector2(9, 9) },
      uRippleT: { value: -100 },
      uColor: { value: new THREE.Color(0x08064e) },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const cloud = new THREE.Points(geo, mat);
    cloud.frustumCulled = false;
    scene.add(cloud);

    // where the hero keeps the object: its frame, measured against the hero's own top
    const hero = document.getElementById("top");
    const frame = hero?.querySelector<HTMLElement>("[data-cloud-frame]");
    let W = 1;
    let H = 1;
    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      uniforms.uAspect.value = camera.aspect;
      uniforms.uPt.value = px * gsap.utils.clamp(0.85, 1.6, Math.sqrt(H / 900));
      const worldH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(15));
      const perPx = worldH / H;
      // the object: inside its frame, clear of the notes either side on anything wider than a phone
      const f = frame?.getBoundingClientRect();
      const top = f && hero ? f.top - hero.getBoundingClientRect().top : H * 0.15;
      const fh = f?.height ?? H * 0.6;
      const across = W < 768 ? 0.86 : W < 1100 ? 0.46 : 0.5;
      const objPx = Math.min(fh * 0.92, W * across);
      uniforms.uScale.value = (objPx / 2) * perPx;
      uniforms.uOff.value.set(0, (H / 2 - (top + fh / 2)) * perPx);
      // the dust waits over the whole screen
      uniforms.uField.value.set((worldH / 2) * camera.aspect, worldH / 2);
    };
    const ro = new ResizeObserver(size);
    ro.observe(document.documentElement);
    if (frame) ro.observe(frame);
    size();

    // the pointer, in the screen's own -1..1
    const mouse = { x: 9, y: 9, sx: 9, sy: 9, on: 0, want: 0 };
    const local = (e: PointerEvent) => {
      mouse.x = (e.clientX / W) * 2 - 1;
      mouse.y = -((e.clientY / H) * 2 - 1);
      if (mouse.sx > 5) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
      }
    };

    // how fast the page is moving
    let vel = 0;

    // drag the object (from the hero, not from its links) to turn it; a spring brings it back when let go
    const bend = { x: 0, y: 0, vx: 0, vy: 0 };
    const drag = { down: false, x: 0, y: 0, moved: 0, id: -1 };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest?.("[data-cloud-drag]") || t.closest("a,button,input,textarea,[role=button]")) return;
      drag.down = true;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved = 0;
      local(e);
      mouse.want = 1;
    };
    const onMove = (e: PointerEvent) => {
      local(e);
      if (e.pointerType === "mouse") mouse.want = 1;
      if (!drag.down) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      bend.y += dx * 0.007;
      bend.x += dy * 0.007;
      bend.vx = dy * 0.4;
      bend.vy = dx * 0.4;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag.down) return;
      drag.down = false;
      if (drag.moved < 6) {
        uniforms.uRippleAt.value.set(mouse.x, mouse.y);
        uniforms.uRippleT.value = uniforms.uTime.value;
      }
      if (e.pointerType !== "mouse") mouse.want = 0;
    };
    const onLeave = () => (mouse.want = 0);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    const triggers: ScrollTrigger[] = [];
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => (vel = gsap.utils.clamp(-1, 1, self.getVelocity() / 4000)),
      }),
    );
    // how far the bouquet has turned into the bloom: over the first half of the hero's way out
    let target = 0;
    let morph = 0;
    if (hero)
      triggers.push(
        ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          end: "bottom top",
          onUpdate: (self) => (target = gsap.utils.clamp(0, 1, (self.progress - 0.04) / 0.5)),
          onRefresh: (self) => (target = gsap.utils.clamp(0, 1, (self.progress - 0.04) / 0.5)),
        }),
      );

    const eul = new THREE.Euler();
    const m4 = new THREE.Matrix4();
    let spin = 0;
    let breath = 0;
    let last = performance.now();
    let time = 0;
    const frameFn = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      uniforms.uTime.value = time;
      const intro = state.current.intro;
      uniforms.uIntro.value = intro;

      morph += (target - morph) * (1 - Math.exp(-dt * 3.5));
      uniforms.uMorph.value = morph;
      breath += (Math.abs(vel) - breath) * (1 - Math.exp(-dt * 3));
      vel *= Math.exp(-dt * 4);
      uniforms.uVel.value = still ? 0 : breath;

      const k = 1 - Math.exp(-dt * 7);
      mouse.on += (mouse.want - mouse.on) * (1 - Math.exp(-dt * 4));
      if (mouse.sx < 5) {
        mouse.sx += (mouse.x - mouse.sx) * k;
        mouse.sy += (mouse.y - mouse.sy) * k;
      }
      uniforms.uMouseOn.value = mouse.on;
      uniforms.uMouse.value.set(mouse.sx, mouse.sy);

      // a spring brings it back to its pose (a little past, then home)
      if (!drag.down) {
        const stiff = 26;
        const damp = 7;
        bend.vx += (-stiff * bend.x - damp * bend.vx) * dt;
        bend.vy += (-stiff * bend.y - damp * bend.vy) * dt;
        bend.x += bend.vx * dt;
        bend.y += bend.vy * dt;
      }
      // the discs travel slowly round the ring
      if (!still) spin += dt * 0.08;
      uniforms.uSpin.value = spin;
      // the poses: swaying slowly, leaning toward the pointer. In the entrance the still life turns round
      // about its own upright to face you; the bloom sits a little tilted
      const rest = 1 - intro;
      const lean = mouse.on;
      eul.set(
        0.05 + Math.sin(time * 0.21) * 0.025 + bend.x * 0.5 + mouse.sy * -0.05 * lean,
        Math.sin(time * 0.17) * 0.22 + bend.y + mouse.sx * 0.22 * lean + rest * -1.3,
        0,
      );
      uniforms.uRotA.value.setFromMatrix4(m4.makeRotationFromEuler(eul));
      eul.set(
        -0.22 + Math.sin(time * 0.21) * 0.06 + bend.x + mouse.sy * -0.1 * lean,
        0.16 + Math.sin(time * 0.17) * 0.09 + bend.y + mouse.sx * 0.14 * lean,
        0,
      );
      uniforms.uRotB.value.setFromMatrix4(m4.makeRotationFromEuler(eul));
      renderer.render(scene, camera);
    };

    // draws only until the hero has scrolled away (About is white and covers it)
    let running = false;
    const run = (on: boolean) => {
      el.style.visibility = on ? "visible" : "hidden";
      if (on === running) return;
      running = on;
      if (on) {
        last = performance.now();
        gsap.ticker.add(frameFn);
      } else gsap.ticker.remove(frameFn);
    };
    const gate = hero ? ScrollTrigger.create({ trigger: hero, start: "bottom top", end: "max", onToggle: (self) => run(!self.isActive) }) : null;
    if (gate) triggers.push(gate);
    run(!gate?.isActive);

    return () => {
      run(false);
      triggers.forEach((t) => t.kill());
      ro.disconnect();
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [state]);

  return (
    <div ref={box} aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div data-canvas className="absolute inset-0" />
    </div>
  );
}
