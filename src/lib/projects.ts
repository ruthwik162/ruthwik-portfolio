// The projects in full, for the cards in Recent work and the project sheet each opens. Facts only, as One Prime's own
// case pages state them (src/lib/work.ts in the studio), reworded without em dashes. `hero` is a 4K capture
// of the live site when there is one (3840 x 2400), else the studio's own capture.

export type Shot = { src: string; alt: string; ratio: "16/10" | "4/5" | "900/580" };

export type Project = {
  slug: string;
  n: string;
  title: string;
  tag: string;
  year: string;
  place: string;
  url?: string;
  /** the 4:5 card: an iPad capture, cropped to 4:5 */
  card: string;
  /** the wide picture at the top of the sheet */
  hero: string;
  scope: string[];
  summary: string;
  story: { title: string; text: string }[];
  shots: Shot[];
};

const C = "/images/work/clients";
const K = "/images/work/4k";
const I = "/images/work/ipad";

export const PROJECTS: Project[] = [
  {
    slug: "jeeva",
    n: "01",
    title: "Jeeva Multispeciality Hospital",
    tag: "Hospital software · Website",
    year: "2026",
    place: "Hanamkonda, Warangal",
    url: "https://www.jeevamultispecialityhospital.com/",
    card: `${I}/jeeva.webp`,
    hero: `${K}/jeeva-1.webp`,
    scope: ["Hospital management software", "Website", "Product design", "Engineering"],
    summary:
      "Both sides of a multispeciality hospital in Hanamkonda: the entire managing system behind it, sixteen departments and a panel of nineteen-plus consultants run from one place around one record for every patient, and the website in front of it.",
    story: [
      { title: "One record", text: "Every visit, prescription, scan and bill on one hospital ID, so a doctor reads a patient's history instead of asking for it, even years later." },
      { title: "The panel", text: "Each consultant with their specialty, days, OPD hours and fee, booked into live slots instead of a pooled queue." },
      { title: "The departments", text: "Sixteen departments under one roof, from child care to neurosurgery, each with its consultants, its rooms and its published ward rates." },
      { title: "The website", text: "The site too, so the front door and the system behind it are one design: find a doctor, pick a live slot, see every room's price, or call the 24×7 emergency line." },
    ],
    shots: [
      { src: `${K}/jeeva-2.webp`, alt: "Jeeva's site further down, captured at 4K", ratio: "16/10" },
      { src: `${C}/jeeva-2.webp`, alt: "Jeeva on a phone: one building, one record, one ID for life", ratio: "4/5" },
      { src: `${C}/jeeva-3.webp`, alt: "Jeeva's departments, each with its consultants", ratio: "16/10" },
      { src: `${C}/jeeva-4.webp`, alt: "Jeeva on a phone: find a doctor, book, rooms and prices, emergency", ratio: "4/5" },
    ],
  },
  {
    slug: "maera",
    n: "02",
    title: "Maéra Makeover & Academy",
    tag: "Website · Academy",
    year: "2026",
    place: "Uppal, Hyderabad",
    url: "https://www.maeraacademy.com/",
    card: `${I}/maera.webp`,
    hero: `${K}/maera-1.webp`,
    scope: ["Website", "Academy admissions", "Booking", "App"],
    summary:
      "An aesthetic website for Maéra's bridal, salon and academy work in Uppal, Hyderabad, with the academy's admissions built in. The CRM that runs the floor behind it is the next case, and now there is an app.",
    story: [
      { title: "The website", text: "Bridal, HD and party makeovers, skin and hair rituals, and the academy's certified courses, told as an editorial in Maéra's own pink and serif." },
      { title: "The academy", text: "Forty-five-day courses taught on live models, weekday and weekend batches, and a free career-counselling call a tap away: admissions are the site's other job." },
    ],
    shots: [
      { src: `${K}/maera-2.webp`, alt: "Maéra's site further down, captured at 4K", ratio: "16/10" },
      { src: `${C}/maera-2.webp`, alt: "Maéra's site on a phone: the studio's welcome and its booking button", ratio: "4/5" },
      { src: `${C}/maera-4.webp`, alt: "Maéra's academy on a phone: 45 days, live-model practice, certification", ratio: "4/5" },
    ],
  },
  {
    slug: "crm",
    n: "03",
    title: "Maéra CRM",
    tag: "CRM · Booking · Billing",
    year: "2026",
    place: "Uppal, Hyderabad",
    card: `${I}/crm.webp`,
    hero: `${C}/maera-dash.jpg`,
    scope: ["CRM", "Booking", "Billing", "Attendance", "Academy", "Reports"],
    summary:
      "The CRM that runs Maéra's floor behind the website: the day's bookings for every artist and chair, every client and their history, the academy's students and batches, and the invoice raised from the appointment itself.",
    story: [
      { title: "The day", text: "A day calendar for every artist and every chair: who is in, when, and for what, the whole floor in one view." },
      { title: "The clients", text: "Every guest with their visits, their treatments and what they have spent, so regulars and VIPs are known at the desk." },
      { title: "The academy", text: "Courses and their modules, batches, sessions and each student's attendance, kept next to the salon instead of in a notebook." },
      { title: "The money", text: "A dashboard of the day's takings, and tax invoices raised from the appointment itself, with reminders that go out to clients on their own." },
    ],
    shots: [
      { src: `${I}/crm-salon.webp`, alt: "Maéra CRM on an iPad: the salon's bookings and diary", ratio: "4/5" },
      { src: `${I}/crm-clients.webp`, alt: "Maéra CRM on an iPad: clients, their visits and lifetime value", ratio: "4/5" },
      { src: `${C}/maera-cal.jpg`, alt: "Maéra CRM's calendar: each artist's day", ratio: "900/580" },
      { src: `${I}/crm-billing.webp`, alt: "Maéra CRM on an iPad: billing, outstanding and collected", ratio: "4/5" },
    ],
  },
  {
    slug: "netha",
    n: "04",
    title: "Netha Silks & Co.",
    tag: "Online store",
    year: "2026",
    place: "Bhoodan Pochampally, Telangana",
    url: "https://www.nethasilksandco.com/",
    card: "/images/work/netha-card.webp",
    hero: `${K}/netha-1.webp`,
    scope: ["E-commerce", "Website design", "Engineering", "Catalogue"],
    summary:
      "The online store designed and built for handloom weavers in Bhoodan Pochampally, Telangana, weaving since 1987: every saree woven by hand, on one loom, by one weaver, now browsed, wishlisted and bought online.",
    story: [
      { title: "The heritage", text: "Handloom weavers since 1987: one loom, one weaver, several weeks for a saree. The site opens on that story before it opens the shop." },
      { title: "The collections", text: "Eight silks, each its own series: Paithani, Patola, Tussar, Banarasi, Chanderi, Kanchipuram, Mysore and Organza." },
      { title: "The shop", text: "New arrivals with their silk, their name and their price, a wishlist, an account and a bag, from the loom to the doorstep." },
    ],
    shots: [
      { src: `${K}/netha-2.webp`, alt: "Netha Silks further down, captured at 4K", ratio: "16/10" },
      { src: `${C}/netha-2.webp`, alt: "Netha Silks on a phone: the Banarasi silk series", ratio: "4/5" },
      { src: `${C}/netha-3.webp`, alt: "Netha Silks' new arrivals, each with its silk, name and price", ratio: "16/10" },
      { src: `${C}/netha-4.webp`, alt: "Netha Silks on a phone: the collection, heritage and craftsmanship", ratio: "4/5" },
    ],
  },
  {
    slug: "oneprime",
    n: "05",
    title: "One Prime Studio",
    tag: "Brand · Web · Motion",
    year: "2026",
    place: "Hyderabad",
    card: "/images/work/site-card.webp",
    hero: `${C}/own-1.webp`,
    scope: ["Identity", "Website", "WebGL", "Launch films"],
    summary:
      "The studio's own identity, site and launch films: a mark that is a switch, a living WebGL bloom, dithered seams between sections, and one curve, 0.87, 0, 0.13, 1, under every move.",
    story: [
      { title: "The mark", text: "The “o” of “one” drawn as a switch, sized and spaced exactly as the letter would be, so it reads as a word first and a control second." },
      { title: "The bloom", text: "An x-ray cosmos drawn live by a shader. It sways, breathes and leans toward your cursor, a picture that behaves like a living thing." },
      { title: "The seams", text: "Sections don't cut, they hand over: the next colour arrives through the current one as Bayer-dithered squares." },
      { title: "The curve", text: "Every move runs on one curve, and the whole site is held to sixty frames a second." },
    ],
    shots: [
      { src: `${C}/own-4.webp`, alt: "The One Prime home page on a phone", ratio: "4/5" },
      { src: `${C}/own-2.webp`, alt: "The services: white cards over the poppy, carried by the scroll", ratio: "16/10" },
      { src: `${C}/own-3.webp`, alt: "The about page's globe, drawing the line from Hyderabad", ratio: "16/10" },
    ],
  },
];
