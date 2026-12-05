export interface Project {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  client: string;
  year: string;
  place: string;
  category: string;
  src: string;
  hero: string;
  aspect: string;
  tags: string[];
  summary: string;
  scope: string[];
  deliverables: string[];
  link?: string;
  story: { title: string; text: string }[];
}

export interface Capability {
  number: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  stack: string[];
}

export interface Pillar {
  number: string;
  title: string;
  lead: string;
  body: string;
}

export const PORTFOLIO_DATA = {
  profile: {
    name: "M. Nagaruthwik",
    shortName: "Ruthwik",
    title: "UI/UX Architect & Systems Engineer",
    roles: ["UI/UX Architecture", "Full-Stack Web", "Enterprise CRM / CMS", "Creative Motion & E-Commerce"],
    location: "Hyderabad · Warangal · Available Worldwide (Remote)",
    coordinates: "17.38° N 78.48° E",
    timezone: "UTC+5:30 (Global Availability)",
    status: "Active · Founder at One Prime Studio",
    portrait: "/images/nagaruthwik.png",
    creed: "Same person in Figma, same person in the terminal. No handoff loss.",
    bio: "I make websites that feel like one person made them. One person did. Designing interfaces in Figma and writing production code in the terminal, so what you approve on the call is what goes live.",
    extendedBio: [
      "I didn't plan to do both. I designed things, handed them over, and watched them come back slightly wrong: a menu that opened too fast, spacing that drifted 2px, a shadow that looked cheap. So I learned to build them myself.",
      "Now I don't hand anything over. From the first sketch to the last frame, nobody else in between.",
      "I've built hospital management software, a salon's CRM and its app, and an online store for a silk house. They're very different worlds, but the rule is the same: if it doesn't feel good to use, it isn't finished."
    ],
  },

  philosophy: [
    {
      number: "01",
      title: "The Covenant (Ship & Stay)",
      lead: "No bond breakings. I don't vanish after launch.",
      body: "I am fundamentally opposed to the transactional freelancer model where projects are closed abruptly, leaving founders with orphan code and broken workflows. It goes live, I watch real people use it, and I fix whatever they trip on.",
    },
    {
      number: "02",
      title: "The 300 Millisecond Rule",
      lead: "Where a product feels expensive or feels like a template.",
      body: "I care about the three hundred milliseconds after you click. Good motion is the kind you only miss once it's gone. I'll redo an easing curve until you can't see it anymore.",
    },
    {
      number: "03",
      title: "Future-Seeking Engineering",
      lead: "Engineered today for where you will stand tomorrow.",
      body: "Software is living infrastructure. Every database schema, component abstraction, and state tree is crafted with forward compatibility in mind, ensuring your engineering foundation easily accommodates future integrations and high-traffic surges.",
    },
    {
      number: "04",
      title: "Worldwide Asynchronous Velocity",
      lead: "While you sleep, the work keeps moving.",
      body: "Operating across global timezones from my dedicated remote studio, I collaborate directly with founders, CTOs, and product directors. You interact with the mind architecting and writing the code — eliminating bureaucracy, misinterpretation, and bloat.",
    },
  ],

  workingSteps: [
    { number: "01", name: "Listen", text: "You talk, I take notes, I ask the annoying questions. What has to be true on launch day?" },
    { number: "02", name: "Sketch in code", text: "No forty-page deck. A rough version running in the browser early, so we argue about something real." },
    { number: "03", name: "Tune", text: "The part nobody bills for: the easing, the spacing, the hover nobody asked for. Measured against reference frame by frame." },
    { number: "04", name: "Ship & stay", text: "It goes live, I watch real people use it, I fix what they trip on. I don't disappear after launch." },
  ],

  capabilities: [
    {
      number: "01",
      title: "Custom UI/UX Design Systems",
      tagline: "Designed in the browser so the first draft already scrolls, hovers and clicks.",
      description:
        "Bespoke, brand-defining digital interfaces built on systematic 4px rhythm, editorial typography, and high-conversion user psychology. Never off-the-shelf templates; every layout is custom-drawn.",
      deliverables: ["Design Systems & Token Architecture", "Figma Interactive Prototypes", "Micro-Interactions & Motion Choreography", "User Journey & Funnel Optimization"],
      stack: ["Figma", "Design Tokens", "GSAP Motion Specs", "Accessibility WCAG AAA"],
    },
    {
      number: "02",
      title: "Full-Stack Web Engineering",
      tagline: "High-concurrency, ultra-low latency modern web applications.",
      description:
        "Production-grade web systems built on modern Next.js and TypeScript ecosystems. Flawless server-side rendering, edge caching, and scalable REST / GraphQL APIs engineered for sub-second responses.",
      deliverables: ["Custom Next.js & React Architectures", "High-Performance Edge APIs", "Database Modeling & ORM Integration", "Resilient State Orchestration"],
      stack: ["Next.js (App Router)", "TypeScript", "Node.js", "Tailwind CSS v4", "PostgreSQL", "Drizzle / Prisma"],
    },
    {
      number: "03",
      title: "Custom Enterprise CRM & CMS",
      tagline: "Tailor-made operational brains powering internal company workflows.",
      description:
        "Enterprise-level internal management suites that replace fragmented SaaS tools. Built specifically for your operational pipelines: lead scoring, patient records, cohort admissions, and role-based access control.",
      deliverables: ["Role-Based Access Control (RBAC)", "Real-Time Pipeline Telemetry", "Automated Billing & Document Generation", "Custom Headless CMS Modeling"],
      stack: ["Custom RBAC", "WebSockets / Realtime", "Postgres", "Server Actions", "Sanity / Custom CMS"],
    },
    {
      number: "04",
      title: "Custom E-Commerce & Headless Storefronts",
      tagline: "Lightning-fast commerce experiences designed for maximum AOV and retention.",
      description:
        "Bespoke e-commerce architectures engineered for high-volume transactions. From luxury visual merchandising to complex cart logic and custom multi-currency checkout funnels.",
      deliverables: ["Headless Commerce Architecture", "Bespoke Cart & Checkout Logic", "Inventory & Warehouse Synchronization", "Performance & Core Web Vitals Optimization"],
      stack: ["Next.js Commerce", "Stripe Integration", "Redis Caching", "Custom Cart Engine"],
    },
    {
      number: "05",
      title: "Custom Shopify Engineering",
      tagline: "Bespoke Liquid & Hydrogen builds without template constraints.",
      description:
        "Deep custom Shopify theme engineering and custom private app development. Crafting unique sensory shopping journeys while preserving full Shopify merchant backend flexibility.",
      deliverables: ["Custom Liquid 2.0 Architectures", "Shopify Hydrogen Headless Stores", "Custom App & Webhook Integrations", "Conversion Rate Optimization (CRO)"],
      stack: ["Shopify Liquid", "Hydrogen", "Storefront API", "Shopify Functions"],
    },
    {
      number: "06",
      title: "Mobile App Development",
      tagline: "Fluid, native-feel cross-platform mobile products.",
      description:
        "Mobile experiences built for iOS and Android with 60fps animations, offline data persistence, instant biometric authentication, and cloud data synchronization.",
      deliverables: ["Cross-Platform Mobile Apps", "Gesture-Driven Native UI", "Offline-First Data Sync", "Push Notifications & Deep Linking"],
      stack: ["React Native / Expo", "Tailwind Mobile", "Offline SQLite", "Native Modules"],
    },
  ],

  projects: [
    {
      id: "okasa-designs",
      number: "01",
      title: "Okāsa Designs",
      subtitle: "Bespoke spatial interiors & architectural studio",
      client: "Okāsa Designs Studio",
      year: "2026",
      place: "Hyderabad",
      category: "Architectural Studio & Digital Experience",
      src: "/images/work/okasa-card.jpg",
      hero: "/images/work/okasa-sketch.png",
      aspect: "4/5",
      tags: ["Interior Architecture", "Luxury Spatial Design", "Next.js", "GSAP Motion"],
      summary:
        "A quiet, editorial digital space designed and engineered for Okāsa Designs: warm, restrained natural materials, real negative space, spatial planning, and residential interior flagships.",
      scope: [
        "Residential interiors, space planning, turnkey execution, and styling curation",
        "Restrained, warm editorial atmosphere with custom typography and smooth inertia scroll",
        "Directory showcase of architectural recognitions, residential villas, and design philosophies",
        "Minimalist interactive consultation booking and material inquiry flows"
      ],
      deliverables: ["Spatial Design Portfolio", "Architectural Identity", "Editorial Web Platform", "Interactive Inquiries"],
      link: "https://okasadesigns.vercel.app/",
      story: [
        { title: "The spatial philosophy", text: "Warm, restrained, natural materials and real negative space — no staged listing photography, no boho clutter." },
        { title: "The execution", text: "Residential interiors, space planning, turnkey execution and bespoke styling told as an editorial narrative." },
      ],
    },
    {
      id: "jeeva-hospital",
      number: "02",
      title: "Jeeva Multispeciality Hospital",
      subtitle: "Hospital management software end-to-end, plus website",
      client: "Jeeva Multispeciality Hospital",
      year: "2026",
      place: "Hanamkonda, Warangal",
      category: "Enterprise Hospital Software & Web",
      src: "/images/work/ipad/jeeva.webp",
      hero: "/images/work/4k/jeeva-1.webp",
      aspect: "4/5",
      tags: ["Hospital OS", "Clinical EHR", "Next.js", "OPD & Billing"],
      summary:
        "Both sides of a multispeciality hospital in Hanamkonda: the entire managing system behind it, sixteen departments and a panel of nineteen-plus consultants run from one place around one record for every patient, and the website in front of it.",
      scope: [
        "One record: every visit, prescription, scan and bill on one hospital ID",
        "The panel: nineteen-plus consultants with live slot booking instead of pooled queues",
        "Sixteen clinical departments from child care to neurosurgery with published ward rates",
        "24x7 emergency web portal and patient appointment booking engine"
      ],
      deliverables: ["Hospital Management Software", "Clinical Portal", "Consultant Scheduler", "Patient Billing System"],
      link: "https://www.jeevamultispecialityhospital.com/",
      story: [
        { title: "One record", text: "Every visit, prescription, scan and bill on one hospital ID, so a doctor reads a patient's history instead of asking for it." },
        { title: "The panel", text: "Each consultant with their specialty, days, OPD hours and fee, booked into live slots instead of a pooled queue." },
        { title: "The departments", text: "Sixteen departments under one roof, each with its consultants, rooms and published ward rates." },
      ],
    },
    {
      id: "maera-makeover",
      number: "03",
      title: "Maéra Makeover & Academy",
      subtitle: "Editorial aesthetic website & academy admissions",
      client: "Maéra Makeover & Academy",
      year: "2026",
      place: "Uppal, Hyderabad",
      category: "Luxury Aesthetic Brand & Academy",
      src: "/images/work/ipad/maera.webp",
      hero: "/images/work/4k/maera-1.webp",
      aspect: "4/5",
      tags: ["Editorial Web", "Academy Admissions", "Luxury Aesthetics", "Booking Flow"],
      summary:
        "An aesthetic website for Maéra's bridal, salon and academy work in Uppal, Hyderabad, with the academy's admissions built in. Told as an editorial in Maéra's own pink and serif.",
      scope: [
        "Bridal, HD and party makeovers, skin and hair rituals told with high editorial elegance",
        "Academy admissions: forty-five-day courses taught on live models with batch schedules",
        "Free career-counselling call booking a single tap away",
        "Integrated smoothly with the Maéra CRM managing the salon floor"
      ],
      deliverables: ["Editorial Brand Website", "Academy Admissions Portal", "Consultation Booking Flow", "Mobile Optimization"],
      link: "http://maeraacademy.com/",
      story: [
        { title: "The website", text: "Bridal, HD and party makeovers, skin and hair rituals, and the academy's certified courses." },
        { title: "The academy", text: "Forty-five-day courses taught on live models, weekday and weekend batches, and career counselling." },
      ],
    },
    {
      id: "one-prime-studio",
      number: "04",
      title: "One Prime Studio",
      subtitle: "Studio identity, WebGL bloom & motion engine",
      client: "One Prime Studio",
      year: "2026",
      place: "Hyderabad",
      category: "Brand Identity · WebGL · Motion",
      src: "/images/work/site-card.webp",
      hero: "/images/work/clients/own-1.webp",
      aspect: "4/5",
      tags: ["Brand Identity", "WebGL Shaders", "GSAP Motion", "Creative Engineering"],
      summary:
        "The studio's own identity, site and launch films: a mark that is a switch, a living WebGL bloom, dithered seams between sections, and one curve under every move.",
      scope: [
        "The mark: the 'o' of 'one' drawn as a switch, sized and spaced exactly as the letter would be",
        "The bloom: an x-ray cosmos drawn live by a shader that sways and leans toward your cursor",
        "The seams: sections hand over through Bayer-dithered squares",
        "Strict 60fps motion budget across all desktop and mobile viewports"
      ],
      deliverables: ["Brand Identity System", "Creative Web Development", "Interactive 3D Shaders", "Launch Motion Design"],
      link: "https://oneprimestudio.vercel.app/",
      story: [
        { title: "The mark", text: "The 'o' drawn as a switch, sized and spaced so it reads as a word first and a control second." },
        { title: "The curve", text: "Every move runs on one curve, 0.87, 0, 0.13, 1, held to sixty frames a second." },
      ],
    },
    {
      id: "netha-silks",
      number: "05",
      title: "Netha Silks & Co.",
      subtitle: "Handloom weavers online store since 1987",
      client: "Netha Silks & Co.",
      year: "2026",
      place: "Bhoodan Pochampally, Telangana",
      category: "Handloom Luxury E-Commerce & Shopify",
      src: "/images/work/netha-card.webp",
      hero: "/images/work/4k/netha-1.webp",
      aspect: "4/5",
      tags: ["Heritage Handloom", "Custom Shopify", "Pochampally Silk", "High-Conversion CRO"],
      summary:
        "The online store designed and built for handloom weavers in Bhoodan Pochampally, Telangana, weaving since 1987: every saree woven by hand, on one loom, by one weaver, now browsed, wishlisted and bought online. Handloom should look as good on a phone as in your hand.",
      scope: [
        "Artisanal heritage storytelling before the shopping experience opens",
        "Eight handloom silk series: Paithani, Patola, Tussar, Banarasi, Chanderi, Kanchipuram, Mysore, and Organza",
        "New arrivals with fabric weight, loom location, artisan attribution, and real-time inventory",
        "High-performance cart drawer with custom drape viewfinders and seamless checkout"
      ],
      deliverables: ["Custom E-Commerce Store", "Shopify Liquid Architecture", "Merchandising System", "Mobile Optimization"],
      link: "https://www.nethasilksandco.com/",
      story: [
        { title: "The heritage", text: "Handloom weavers since 1987: one loom, one weaver, several weeks for a saree." },
        { title: "The collections", text: "Eight silks, each its own series: Paithani, Patola, Tussar, Banarasi, and more." },
      ],
    },
    {
      id: "maera-crm",
      number: "06",
      title: "Maéra Salon CRM & Operations",
      subtitle: "Floor bookings, billing, students & automated invoices",
      client: "Maéra Group",
      year: "2026",
      place: "Uppal, Hyderabad",
      category: "Enterprise CRM & Billing Engine",
      src: "/images/work/ipad/crm.webp",
      hero: "/images/work/clients/maera-dash.jpg",
      aspect: "4/5",
      tags: ["Custom CRM", "Real-Time Diary", "Automated Billing", "Student Batches"],
      summary:
        "The CRM that runs Maéra's floor behind the website: the day's bookings for every artist and chair, every client and their history, the academy's students and batches, and the invoice raised from the appointment itself.",
      scope: [
        "Day calendar for every artist and chair: who is in, when, and for what",
        "Client lifetime history: treatments, spending, and VIP recognition at the front desk",
        "Academy student attendance, session tracking, and module progress",
        "Live financial dashboard of daily takings and automated tax invoice generation"
      ],
      deliverables: ["Operational Salon CRM", "Artist Diary & Calendar", "Student Batch Management", "Tax Invoicing Engine"],
      story: [
        { title: "The day", text: "A day calendar for every artist and every chair: the whole floor in one view." },
        { title: "The money", text: "A dashboard of the day's takings, and tax invoices raised from the appointment itself." },
      ],
    },
  ],
};
