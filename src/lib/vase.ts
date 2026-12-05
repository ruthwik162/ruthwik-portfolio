// The hero's still life as points: a white vase with two open flowers, five buds, their stems and a few
// leaves, laid out after the reference photograph (the vase low and centred, one flower high at the left,
// one lower at the right, the buds climbing to the top right). Model units: the whole thing stands from
// y = -1 (the vase's foot) to y = 1 (the highest bud), centred on x = 0, facing +z.
//
// Every point carries where it is, the way its surface faces (for the light), and four numbers: when it
// arrives in the entrance (0..0.75, low parts first, so the still life grows from the foot up), whether it
// is an edge (a contour, drawn darker), how much it sways (nothing at the vase, most at the flower heads),
// and whether its surface is two-sided (petals and leaves, lit from either side).

type V = [number, number, number];
type Pt = { p: V; n: V; order: number; edge: number; sway: number; two: number };

const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, s: number): V => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** a frame whose third axis is `f`: local (x, y, z) to world */
const frame = (f: V) => {
  const z = norm(f);
  const up: V = Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
  const x = norm(cross(up, z));
  const y = cross(z, x);
  return (l: V): V => add(add(mul(x, l[0]), mul(y, l[1])), mul(z, l[2]));
};

/** sways with the air: nothing at the vase's mouth, most at the top */
const swayAt = (y: number) => clamp01((y + 0.25) / 1.25) ** 1.4;

/* ---------- the vase: a surface of revolution ---------- */

const VASE_FOOT = -1;
const VASE_H = 0.75;
/** its profile, radius against height (0 at the foot, 1 at the lip), after the photograph */
const PROFILE: [number, number][] = [
  [0, 0.15],
  [0.1, 0.19],
  [0.28, 0.222],
  [0.5, 0.2],
  [0.72, 0.13],
  [0.88, 0.076],
  [0.96, 0.072],
  [1, 0.084],
];
const radius = (h: number) => {
  let i = 0;
  while (i < PROFILE.length - 2 && h > PROFILE[i + 1][0]) i++;
  // Catmull-Rom through the profile's points
  const p0 = PROFILE[Math.max(0, i - 1)];
  const p1 = PROFILE[i];
  const p2 = PROFILE[i + 1];
  const p3 = PROFILE[Math.min(PROFILE.length - 1, i + 2)];
  const t = (h - p1[0]) / (p2[0] - p1[0]);
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
};
const MOUTH_Y = VASE_FOOT + VASE_H;

function vasePoint(): Pt {
  const lip = Math.random() < 0.07;
  const foot = !lip && Math.random() < 0.05;
  let h = lip ? 1 : foot ? 0 : 0;
  if (!lip && !foot) {
    // even over the surface: the wider the belly, the more points
    for (;;) {
      h = Math.random();
      if (Math.random() < radius(h) / 0.23) break;
    }
  }
  const r = radius(h);
  const a = rnd(0, Math.PI * 2);
  const dr = (radius(Math.min(1, h + 0.005)) - radius(Math.max(0, h - 0.005))) / (0.01 * VASE_H);
  const n = norm([Math.cos(a), -dr, Math.sin(a)]);
  return {
    p: [Math.cos(a) * r, VASE_FOOT + h * VASE_H, Math.sin(a) * r],
    n: lip ? [0, 1, 0] : n,
    order: h * 0.22 + rnd(0, 0.06),
    edge: lip || foot ? 1 : 0,
    sway: 0,
    two: 0,
  };
}

/* ---------- stems: curves from the vase's mouth to each head ---------- */

type Stem = { a: V; c: V; b: V };
const bez = (s: Stem, t: number): V => {
  const u = 1 - t;
  return add(add(mul(s.a, u * u), mul(s.c, 2 * u * t)), mul(s.b, t * t));
};

function stemPoint(s: Stem): Pt {
  const t = Math.random();
  const c = bez(s, t);
  const tan = norm(sub(bez(s, Math.min(1, t + 0.01)), bez(s, Math.max(0, t - 0.01))));
  const f = frame(tan);
  const a = rnd(0, Math.PI * 2);
  const n = f([Math.cos(a), Math.sin(a), 0]);
  return { p: add(c, mul(n, 0.0055)), n, order: 0.2 + t * 0.3, edge: 0.8, sway: swayAt(c[1]), two: 0 };
}

/* ---------- open flowers: two rings of cupped petals and the stamens ---------- */

type Flower = { at: V; face: V; size: number; turn: number };

function petal(fl: Flower, ring: number, i: number, u: number, v: number): V {
  const count = ring === 0 ? PETALS[0] : PETALS[1];
  const ang = (i / count) * Math.PI * 2 + fl.turn + (ring === 1 ? Math.PI / 4 : 0) + Math.sin(i * 7.3) * 0.12;
  const L = fl.size * (ring === 0 ? 1 : 0.64) * (1 + Math.sin(i * 3.1) * 0.06);
  const W = fl.size * (ring === 0 ? 0.92 : 0.78);
  const cup = ring === 0 ? 0.3 : 0.72;
  // round, broad petals: an oval narrowing to the centre, wide and round at the tip
  const o = (u - 0.55) / 0.55;
  const shape = Math.sqrt(Math.max(0, 1 - o * o));
  const d: V = [Math.cos(ang), Math.sin(ang), 0];
  const q: V = [-Math.sin(ang), Math.cos(ang), 0];
  const across = v * (W / 2) * shape;
  // cupped toward the viewer along its length, a little hollow across it, a soft ruffle at the edge
  const lift = cup * L * u * u - 0.12 * L * v * v * u + 0.035 * L * Math.sin(v * 3 + i) * u;
  const local = add(add(mul(d, u * L), mul(q, across)), [0, 0, lift]);
  return add(fl.at, frame(fl.face)(local));
}

/** petals in the outer ring and the inner one */
const PETALS = [5, 4];

function flowerPoint(fl: Flower): Pt {
  const pick = Math.random();
  const f = frame(fl.face);
  if (pick < 0.07) {
    // the stamens: fine filaments from the centre, each with its anther
    const a = rnd(0, Math.PI * 2);
    const tilt = rnd(0.25, 0.75);
    const len = fl.size * rnd(0.16, 0.27);
    const dir = norm([Math.cos(a) * Math.sin(tilt), Math.sin(a) * Math.sin(tilt), Math.cos(tilt)]);
    const anther = Math.random() < 0.35;
    const t = anther ? 1 : Math.random();
    const p = add(fl.at, f(mul(dir, len * t + fl.size * 0.03)));
    return { p, n: f(dir), order: 0.48 + rnd(0, 0.05), edge: anther ? 1 : 0.7, sway: swayAt(p[1]), two: 1 };
  }
  const ring = Math.random() < 0.6 ? 0 : 1;
  const i = Math.floor(Math.random() * PETALS[ring]);
  const contour = Math.random() < 0.22;
  const u = contour ? Math.random() : Math.sqrt(Math.random()) * 0.98;
  const v = contour ? (Math.random() < 0.5 ? -1 : 1) : rnd(-1, 1);
  const p = petal(fl, ring, i, u, v);
  const pu = sub(petal(fl, ring, i, Math.min(1, u + 0.01), v), petal(fl, ring, i, Math.max(0, u - 0.01), v));
  const pv = sub(petal(fl, ring, i, u, Math.min(1, v + 0.01)), petal(fl, ring, i, u, Math.max(-1, v - 0.01)));
  let n = norm(cross(pu, pv));
  if (dot(n, fl.face) < 0) n = mul(n, -1);
  const order = 0.5 + (ring === 0 ? 0.07 : 0) + u * 0.12 + rnd(0, 0.04);
  return { p, n, order, edge: contour ? 1 : 0, sway: swayAt(p[1]), two: 1 };
}

/* ---------- buds: closed, pointed, three petals folded round each other ---------- */

type Bud = { at: V; axis: V; len: number; wide: number };

function budPoint(b: Bud): Pt {
  const f = frame(b.axis);
  const phi = Math.random();
  const th = rnd(0, Math.PI * 2);
  const r = b.wide * Math.sin(Math.PI * Math.min(1, phi * 0.92 + 0.08)) ** 0.75 * (1 - 0.3 * phi);
  const local: V = [Math.cos(th) * r, Math.sin(th) * r, (phi - 0.35) * b.len];
  const seam = Math.abs(((th / (Math.PI * 2)) * 3 + phi * 0.4) % 1 - 0.5) > 0.47;
  const p = add(b.at, f(local));
  return { p, n: f(norm([Math.cos(th), Math.sin(th), 0.25])), order: 0.5 + phi * 0.12 + rnd(0, 0.05), edge: seam ? 1 : 0, sway: swayAt(p[1]), two: 0 };
}

/* ---------- leaves: long and narrow, with a midrib ---------- */

type Leaf = { base: V; tip: V; wide: number };

function leafPoint(l: Leaf): Pt {
  const axis = sub(l.tip, l.base);
  const len = Math.hypot(axis[0], axis[1], axis[2]);
  const d = norm(axis);
  const side = norm(cross(d, [0, 0, 1]));
  const n = norm(cross(side, d));
  const u = Math.random();
  const rib = Math.random() < 0.18;
  const contour = !rib && Math.random() < 0.3;
  const v = rib ? 0 : contour ? (Math.random() < 0.5 ? -1 : 1) : rnd(-1, 1);
  const w = l.wide * Math.sin(Math.PI * u) ** 0.8;
  const p = add(add(add(l.base, mul(d, u * len)), mul(side, v * w)), mul(n, 0.04 * len * Math.sin(Math.PI * u) - 0.02 * v * v * len));
  return { p, n, order: 0.4 + u * 0.12, edge: rib || contour ? 1 : 0, sway: swayAt(p[1]), two: 1 };
}

/* ---------- the arrangement ---------- */

const FLOWERS: Flower[] = [
  { at: [-0.24, 0.49, 0.06], face: [-0.32, 0.42, 1], size: 0.29, turn: 0.3 },
  { at: [0.22, 0.09, 0.1], face: [0.18, 0.28, 1], size: 0.28, turn: 1.1 },
];
const BUDS: Bud[] = [
  { at: [0.25, 0.9, 0], axis: [0.25, 1, 0.1], len: 0.17, wide: 0.06 },
  { at: [0.08, 0.78, -0.04], axis: [-0.1, 1, 0], len: 0.15, wide: 0.055 },
  { at: [0.42, 0.7, 0.02], axis: [0.85, 0.5, 0.1], len: 0.16, wide: 0.058 },
  { at: [0.29, 0.45, 0.05], axis: [0.6, 0.6, 0.3], len: 0.15, wide: 0.055 },
  { at: [-0.47, 0.02, 0.03], axis: [-1, 0.25, 0.15], len: 0.16, wide: 0.058 },
];
const mouth = (x: number, z = 0): V => [x, MOUTH_Y + 0.01, z];
const STEMS: Stem[] = [
  { a: mouth(-0.03), c: [-0.08, 0.1, 0.02], b: [-0.24, 0.44, 0.04] },
  { a: mouth(0.01), c: [0.06, -0.12, 0.04], b: [0.21, 0.05, 0.08] },
  { a: mouth(0.03, -0.01), c: [0.06, 0.4, -0.02], b: [0.22, 0.82, 0] },
  { a: mouth(0.0, -0.02), c: [0.03, 0.3, -0.03], b: [0.085, 0.71, -0.04] },
  { a: mouth(0.035), c: [0.12, 0.42, 0.01], b: [0.36, 0.67, 0.02] },
  { a: mouth(0.02, 0.01), c: [0.14, 0.2, 0.03], b: [0.25, 0.41, 0.04] },
  { a: mouth(-0.035, 0.01), c: [-0.16, -0.05, 0.02], b: [-0.42, 0.0, 0.03] },
];
const LEAVES: Leaf[] = [
  { base: [-0.11, -0.12, 0.02], tip: [-0.22, 0.12, 0.05], wide: 0.035 },
  { base: [-0.09, -0.15, 0.03], tip: [-0.3, -0.12, 0.06], wide: 0.03 },
  { base: [0.04, -0.05, 0.03], tip: [0.12, 0.13, 0.05], wide: 0.03 },
];

/** n points over the whole still life, as the attributes the cloud's shader reads */
export function stillLife(n: number) {
  const pos = new Float32Array(n * 3);
  const nrm = new Float32Array(n * 3);
  const info = new Float32Array(n * 4);
  // how the points are shared out: the vase, the two flowers, the buds, the stems, the leaves
  const parts: [number, () => Pt][] = [
    [0.22, vasePoint],
    ...FLOWERS.map((f) => [0.2, () => flowerPoint(f)] as [number, () => Pt]),
    ...BUDS.map((b) => [0.024, () => budPoint(b)] as [number, () => Pt]),
    ...STEMS.map((s) => [0.017, () => stemPoint(s)] as [number, () => Pt]),
    ...LEAVES.map((l) => [0.02, () => leafPoint(l)] as [number, () => Pt]),
  ];
  const total = parts.reduce((s, [w]) => s + w, 0);
  for (let i = 0; i < n; i++) {
    let pick = Math.random() * total;
    let k = 0;
    while (pick > parts[k][0] && k < parts.length - 1) pick -= parts[k++][0];
    const pt = parts[k][1]();
    pos.set(pt.p, i * 3);
    nrm.set(pt.n, i * 3);
    info.set([pt.order, pt.edge, pt.sway, pt.two], i * 4);
  }
  return { pos, nrm, info };
}
