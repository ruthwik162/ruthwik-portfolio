// Everything the portfolio says about its owner, in one place. Facts only: the work, the places and the
// tools are the ones on the One Prime site. Lines marked "check" in portfolio-copy.md are still guesses.

export const NAME = "M. Nagaruthwik";
export const SHORT = "Ruthwik";

// TODO: your own address. This is the studio's placeholder, which is also still a TODO on One Prime
export const EMAIL = "hello@oneprimestudio.com";

// TODO: your real profile links
export const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/ruthwik.merugu" },
  { label: "LinkedIn", href: "#" },
  { label: "GitHub", href: "#" },
  { label: "One Prime Studio", href: "#" },
];

export const HOME = { city: "Hyderabad", zone: "Asia/Kolkata", coords: "17.38°N 78.48°E" };

/** the "Currently:" line under the corner labels */
export const CURRENTLY = "Teaching a flower to lean toward your cursor.";

export const WORDS = ["Pixels", "Physics", "Patience"];

export const PILLARS = [
  {
    name: "Look",
    text: "Interfaces and identities, designed in the browser so the first draft already scrolls, hovers and clicks.",
    tools: "Figma · Type · Identity",
  },
  {
    name: "Move",
    text: "GSAP, three.js and the odd shader. Movement that explains something, at sixty frames or not at all.",
    tools: "GSAP · three.js · GLSL",
  },
  {
    name: "Work",
    text: "Full-stack when the job needs it: dashboards, CRMs, booking flows. The boring parts, done carefully, so the pretty parts have something to stand on.",
    tools: "Next.js · Node · Databases",
  },
];

export const STEPS = [
  { name: "Listen", text: "You talk, I take notes, I ask the annoying questions. What has to be true on launch day?" },
  {
    name: "Sketch in code",
    text: "No forty-page deck. A rough version running in the browser early, so we argue about something real.",
  },
  {
    name: "Tune",
    text: "The part nobody bills for: the easing, the spacing, the hover nobody asked for. Measured against the reference, frame by frame.",
  },
  { name: "Ship & stay", text: "It goes live, I watch real people use it, I fix what they trip on. I don't vanish after launch." },
];

export type Project = {
  slug: string;
  title: string;
  line: string;
  tag: string;
  year: string;
  place: string;
  url?: string;
  /** 4:5 card and 16:10 cover */
  card: string;
  cover: string;
};

const W = "/images/work";

export const WORK: Project[] = [
  {
    slug: "jeeva",
    title: "Jeeva Multispeciality Hospital",
    line: "Hospital management software end to end, plus the website. Doctors use it all day, so it stays out of their way.",
    tag: "Software · Website",
    year: "2026",
    place: "Hanamkonda, Warangal",
    url: "https://www.jeevamultispecialityhospital.com/",
    card: `${W}/jeeva-card.webp`,
    cover: `${W}/jeeva-cover.webp`,
  },
  {
    slug: "maera",
    title: "Maéra Makeover & Academy",
    line: "A soft editorial website and the CRM behind it: bookings, billing, the shop. Then an app.",
    tag: "Website · CRM · App",
    year: "2026",
    place: "Uppal, Hyderabad",
    url: "https://www.maeraacademy.com/",
    card: `${W}/maera-card.webp`,
    cover: `${W}/maera-cover.webp`,
  },
  {
    slug: "netha",
    title: "Netha Silks & Co.",
    line: "An online store for Pochampally silk. The brief: six yards of handloom should look as good on a phone as in your hand.",
    tag: "Online store",
    year: "2026",
    place: "Bhoodan Pochampally",
    url: "https://www.nethasilksandco.com/",
    card: `${W}/netha-card.webp`,
    cover: `${W}/netha-cover.webp`,
  },
  {
    slug: "oneprime",
    title: "One Prime Studio",
    line: "The identity, the site and the launch films. Dither, goo headings, and a flower that follows your cursor.",
    tag: "Brand · Web · Motion",
    year: "2026",
    place: "Hyderabad",
    card: `${W}/site-card.webp`,
    cover: `${W}/own-cover.webp`,
  },
];

export const PRINCIPLES = [
  "If it doesn't feel right at quarter speed, it isn't right at full speed.",
  "Design in the browser. Mockups don't have hover states.",
  "Every animation explains something, or it goes.",
  "Measure the reference. Don't vibe it.",
  "Ship the small real thing, then make it beautiful.",
];

export const FOCUS = ["Interface design", "Creative front-end", "Motion & interaction", "WebGL & shaders", "Brand identity", "Full-stack builds"];

export const SKILLS = [
  { title: "Design", items: ["Figma", "Type & layout", "Identity systems", "Motion design"] },
  { title: "Code", items: ["Next.js", "React", "TypeScript", "GSAP", "three.js", "GLSL", "Remotion", "Node & databases"] },
];

/** places for the time-zone picker */
export const PLACES: { city: string; country: string; zone: string }[] = [
  { city: "Hyderabad", country: "India", zone: "Asia/Kolkata" },
  { city: "Bengaluru", country: "India", zone: "Asia/Kolkata" },
  { city: "Mumbai", country: "India", zone: "Asia/Kolkata" },
  { city: "Dubai", country: "UAE", zone: "Asia/Dubai" },
  { city: "Singapore", country: "Singapore", zone: "Asia/Singapore" },
  { city: "Tokyo", country: "Japan", zone: "Asia/Tokyo" },
  { city: "Sydney", country: "Australia", zone: "Australia/Sydney" },
  { city: "Auckland", country: "New Zealand", zone: "Pacific/Auckland" },
  { city: "London", country: "UK", zone: "Europe/London" },
  { city: "Berlin", country: "Germany", zone: "Europe/Berlin" },
  { city: "Paris", country: "France", zone: "Europe/Paris" },
  { city: "Amsterdam", country: "Netherlands", zone: "Europe/Amsterdam" },
  { city: "Stockholm", country: "Sweden", zone: "Europe/Stockholm" },
  { city: "Lagos", country: "Nigeria", zone: "Africa/Lagos" },
  { city: "Nairobi", country: "Kenya", zone: "Africa/Nairobi" },
  { city: "New York", country: "USA", zone: "America/New_York" },
  { city: "Toronto", country: "Canada", zone: "America/Toronto" },
  { city: "Chicago", country: "USA", zone: "America/Chicago" },
  { city: "Austin", country: "USA", zone: "America/Chicago" },
  { city: "San Francisco", country: "USA", zone: "America/Los_Angeles" },
  { city: "Mexico City", country: "Mexico", zone: "America/Mexico_City" },
  { city: "São Paulo", country: "Brazil", zone: "America/Sao_Paulo" },
];
