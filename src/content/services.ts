export interface ServiceItem {
  number: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  stack: string[];
}

export interface CapabilityDetail {
  id: string;
  number: string;
  title: string;
  tagline: string;
  overview: string;
  challenge: string;
  approach: string;
  timeline: string;
  idealFor: string;
  idealForShort: string;
  guarantee: string;
  stats: {
    value: string;
    label: string;
  }[];
  deliverables: string[];
  process: {
    step: string;
    detail: string;
  }[];
  stack: string[];
  proof: {
    project: string;
    result: string;
    summary: string;
  };
}

export const CAPABILITY_SERVICES: CapabilityDetail[] = [
  {
    id: "creative-websites",
    number: "01",
    title: "CREATIVE WEBSITES",
    tagline: "Story-driven websites engineered for speed, tactile motion, and zero handoff drift.",
    overview:
      "I design the layout in Figma and write every transition in code myself. Every scroll rhythm, masked text reveal, and hover curve is tuned around 60 FPS motion physics so the live website matches what you approved on the call.",
    challenge:
      "Most agency sites look sharp in static Figma slides, then ship stiff, flat, and slow once handed off to a separate developer.",
    approach:
      "Single-operator execution: the exact person composing the grid and typography writes the GSAP timelines, Lenis scroll curves, and WebGL shaders.",
    timeline: "2 – 4 Weeks",
    idealFor: "Design studios, founders, architects, filmmakers, and brand launches.",
    idealForShort: "STUDIOS & BRAND LAUNCHES",
    guarantee:
      "Full source code ownership, custom easing choreography, and zero bloated template libraries.",
    stats: [
      { value: "60 FPS", label: "Motion Physics" },
      { value: "2–4 WKS", label: "Sketch to Live" },
      { value: "0%", label: "Handoff Drift" },
    ],
    deliverables: [
      "Bespoke Art Direction & Responsive Desktop & Mobile UI",
      "Hardware-Accelerated GSAP & Lenis Scroll Physics",
      "Custom Shaders & Tactile Hover Micro-Interactions",
      "Zero Layout Shift & Lighthouse 98+ Optimization",
      "Production Deployment on Vercel & Custom Domain",
    ],
    process: [
      {
        step: "01 · Direction & Grid",
        detail: "Typography scale, editorial grid proportions, and interactive motion storyboard.",
      },
      {
        step: "02 · Build & Motion",
        detail: "Production Next.js + GSAP implementation with custom easing curves and shader polish.",
      },
      {
        step: "03 · Polish & Ship",
        detail: "Cross-device frame testing across 1440px desktop and 390px mobile before launch.",
      },
    ],
    stack: ["Next.js", "TypeScript", "GSAP", "Lenis", "Three.js", "Tailwind CSS"],
    proof: {
      project: "Okāsa Designs & One Prime Studio",
      result: "82% longer session duration · 60 FPS scroll performance",
      summary:
        "Monolithic spatial portfolio layouts paired with smooth Lenis physics and interactive directors archives.",
    },
  },
  {
    id: "ecommerce",
    number: "02",
    title: "ECOMMERCE",
    tagline: "Fast, tactile storefronts built to showcase craft and convert without friction.",
    overview:
      "Slow catalog filters and generic product pages kill trust. I engineer high-speed headless e-commerce experiences with sub-50ms search, high-resolution material zoom, instant cart drawers, and automated courier dispatch.",
    challenge:
      "High abandonment rates caused by sluggish search, flat product photos that hide fabric detail, and manual inventory sync across branches.",
    approach:
      "Optimistic cart state, instant edge-cached catalog search, high-DPI zoom viewers, and real-time courier + GST invoice webhooks.",
    timeline: "3 – 5 Weeks",
    idealFor: "Heritage fashion labels, luxury D2C brands, and high-SKU retail businesses.",
    idealForShort: "LUXURY RETAIL & D2C BRANDS",
    guarantee:
      "Tested mobile checkout flows, automated shipping webhooks, and fast edge caching across India and global markets.",
    stats: [
      { value: "3.2X", label: "Checkout Speed" },
      { value: "<50MS", label: "Catalog Search" },
      { value: "+41%", label: "Mobile Lift" },
    ],
    deliverables: [
      "Custom Product Listing & Tactile Detail Pages",
      "Sub-50ms Instant Search & Faceted Filtering",
      "Slide-Out Cart Drawer & Express Checkout Flow",
      "Automated Inventory Sync & Courier Webhooks",
      "GST Invoicing & Order Tracking Integration",
    ],
    process: [
      {
        step: "01 · Catalog Architecture",
        detail: "SKU taxonomy, variant modeling, and mobile-first browse-to-cart flow.",
      },
      {
        step: "02 · Storefront Engineering",
        detail: "Ultra-fast Next.js frontend with image zoom, optimistic cart state, and caching.",
      },
      {
        step: "03 · Payments & Logistics",
        detail: "Razorpay & Stripe webhooks, courier label automation, and load verification.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Redis", "PostgreSQL", "Razorpay", "GSAP"],
    proof: {
      project: "Netha Silks & Co",
      result: "3.2x faster checkout · +41% mobile conversion lift",
      summary:
        "Handloom heritage storefront featuring instant weave zoom, provenance stories, and automated courier dispatch.",
    },
  },
  {
    id: "shopify-custom",
    number: "03",
    title: "SHOPIFY CUSTOM",
    tagline: "Beyond off-the-shelf themes: custom Shopify storefronts and headless Hydrogen builds.",
    overview:
      "When your brand outgrows rigid theme templates, I build bespoke Shopify storefronts, either via cleanly engineered custom Liquid sections or a full headless Next.js & Storefront API architecture tailored to your exact identity.",
    challenge:
      "Heavy off-the-shelf themes bogged down by dozens of conflicting third-party apps that slow mobile pages and look identical to competitors.",
    approach:
      "Clean, modular custom Liquid or headless Storefront API architecture with native cart logic, metafield lookbooks, and zero app bloat.",
    timeline: "2 – 4 Weeks",
    idealFor: "D2C brands migrating off generic Shopify themes or scaling conversion rates.",
    idealForShort: "D2C SHOPIFY MERCHANTS",
    guarantee:
      "Clean Shopify admin theme controls so your team can edit banners, drops, and collections without touching code.",
    stats: [
      { value: "<1.2S", label: "PDP Load Time" },
      { value: "ZERO", label: "App Script Bloat" },
      { value: "100%", label: "Admin Editable" },
    ],
    deliverables: [
      "Custom Shopify Liquid Theme or Headless Storefront",
      "Interactive Variant Swatches, Bundles & Upsell Drawers",
      "Metafield-Driven Editorial Lookbooks & Size Guides",
      "Checkout Extensibility & Analytics Event Wiring",
      "Clean Merchant Admin Controls with Zero App Bloat",
    ],
    process: [
      {
        step: "01 · Store Audit & UI",
        detail: "Eliminate heavy third-party script bloat and design a custom storefront system.",
      },
      {
        step: "02 · Liquid & Storefront API",
        detail: "Build modular sections, dynamic cart logic, and responsive media pipelines.",
      },
      {
        step: "03 · Launch & Speed QA",
        detail: "Core Web Vitals tuning, payment sandbox validation, and smooth merchant handoff.",
      },
    ],
    stack: ["Shopify Storefront API", "Liquid", "Next.js", "TypeScript", "Tailwind CSS"],
    proof: {
      project: "Custom Retail Builds",
      result: "Zero heavy plugin bloat · Sub-1.2s PDP load",
      summary:
        "Editorial D2C storefronts retaining Shopify checkout reliability while looking completely bespoke.",
    },
  },
  {
    id: "enterprise-crm-erp",
    number: "04",
    title: "ENTERPRISE CRM & ERP",
    tagline: "Turning messy paper logs, spreadsheets, and WhatsApp chaos into calm command centers.",
    overview:
      "I architect custom back-office platforms for clinics, hospitals, multi-branch studios, and operations teams. From doctor OPD rosters and automated invoicing to real-time staff scheduling, your team gets software built around how you actually work.",
    challenge:
      "Double-booked appointments on paper registers, fragmented ward or branch records, and front desks buried in manual WhatsApp follow-ups.",
    approach:
      "Relational PostgreSQL + Prisma modeling paired with conflict-free scheduling engines, automated PDF invoicing, and role-based panels.",
    timeline: "4 – 8 Weeks",
    idealFor: "Hospitals, multi-branch salons, interior studios, and service enterprises.",
    idealForShort: "CLINICS, SALONS & ENTERPRISE OPS",
    guarantee:
      "Database backups, role-based access control, automated PDF & CSV reporting, and hands-on staff onboarding.",
    stats: [
      { value: "10K+", label: "Monthly Bookings" },
      { value: "-85%", label: "Front-Desk Wait" },
      { value: "99.9%", label: "System Uptime" },
    ],
    deliverables: [
      "Role-Based Staff, Admin & Client Portals",
      "Real-Time Appointment & Conflict-Free Scheduling",
      "Automated PDF Invoicing, Ledger & GST Reports",
      "WhatsApp & Email Automated Reminders & Alerts",
      "Relational Database Schema, Backups & Audit Logs",
    ],
    process: [
      {
        step: "01 · Workflow Mapping",
        detail: "Shadow real staff bottlenecks and model entities cleanly in PostgreSQL + Prisma.",
      },
      {
        step: "02 · Core Systems Build",
        detail: "Authentication, role permissions, real-time calendars, billing, and CSV & PDF exports.",
      },
      {
        step: "03 · Rollout & Training",
        detail: "Zero-downtime data migration, team onboarding, and ongoing operational support.",
      },
    ],
    stack: ["Next.js", "PostgreSQL", "Prisma", "Node.js", "Auth.js", "Docker"],
    proof: {
      project: "Jeeva Multispeciality Hospital & Maéra CRM",
      result: "10k+ monthly bookings · 85% drop in front-desk wait",
      summary:
        "Mission-critical OPD scheduling, diagnostic report delivery, and multi-branch salon management running in daily production.",
    },
  },
  {
    id: "saas",
    number: "05",
    title: "SAAS",
    tagline: "Full-stack software products designed with clarity and shipped ready for paying users.",
    overview:
      "Whether launching an MVP or rebuilding a sluggish product dashboard, I handle database architecture, API design, subscription billing, and refined frontend craft under one roof so your product ships fast and scales cleanly.",
    challenge:
      "Founders burning months coordinating separate UI freelancers and backend contractors, ending up with disjointed interfaces and brittle APIs.",
    approach:
      "End-to-end TypeScript from Postgres schema to React UI, keyboard-fast data tables, Stripe & Razorpay webhooks, and weekly shipping drops.",
    timeline: "4 – 8 Weeks",
    idealFor: "Founders building vertical SaaS tools, B2B workspaces, or client portals.",
    idealForShort: "SAAS FOUNDERS & B2B WORKSPACES",
    guarantee:
      "Clean typed codebase, automated schema migrations, auth security, and clear handover docs.",
    stats: [
      { value: "<100MS", label: "UI Interactions" },
      { value: "100%", label: "Type-Safe Stack" },
      { value: "WEEK 1", label: "Live Staging URL" },
    ],
    deliverables: [
      "Multi-Tenant Architecture & Secure Auth Flows",
      "Clean, Keyboard-Friendly Data Tables & Dashboards",
      "Subscription Billing, Webhooks & Usage Metering",
      "REST, Server Actions & Strict Zod Validation",
      "End-to-End Type Safety from DB to UI",
    ],
    process: [
      {
        step: "01 · Product Scoping",
        detail: "Cut bloat, define the core loop, and lock schema + UI kit in week one.",
      },
      {
        step: "02 · Full-Stack Sprint",
        detail: "Iterative weekly deploys covering backend logic, billing, and interactive UI.",
      },
      {
        step: "03 · Hardening & Launch",
        detail: "Automated checks, error handling, observability, and production launch.",
      },
    ],
    stack: ["Next.js", "React 19", "TypeScript", "PostgreSQL", "Prisma", "Stripe"],
    proof: {
      project: "Multi-Branch Studio & Client Portal Suite",
      result: "Sub-100ms UI interactions · 100% end-to-end type safety",
      summary:
        "Complete client management, invoicing, calendar booking, and expense workspaces engineered for daily speed.",
    },
  },
  {
    id: "mobile-apps",
    number: "06",
    title: "MOBILE APPS",
    tagline: "Thumb-friendly mobile apps and installable PWAs built for speed on real phones.",
    overview:
      "Most operational teams and customers live on mobile. I craft native-feeling PWAs and mobile companions with offline resilience, instant booking flows, push notifications, and fluid 60fps gestures synced directly to your backend.",
    challenge:
      "Clunky desktop dashboards squished onto 390px phone screens where staff struggle to check schedules or book clients between appointments.",
    approach:
      "Strict 8-col mobile layout ergonomics, single-thumb action flows, optimistic updates, and unified APIs shared with your web admin.",
    timeline: "3 – 6 Weeks",
    idealFor: "Service staff on the floor, field operations, and customer booking companions.",
    idealForShort: "STAFF SCHEDULES & CLIENT APPS",
    guarantee:
      "Tested on real iOS Safari & Android Chrome viewports with push & WhatsApp alert integration.",
    stats: [
      { value: "+45%", label: "Booking Rate" },
      { value: "8-COL", label: "Mobile Grid" },
      { value: "ZERO", label: "Double Bookings" },
    ],
    deliverables: [
      "Installable PWA & Mobile-First UI Architecture",
      "One-Tap Client Bookings & Staff Daily Schedules",
      "Realtime Sync with Existing Web CRM & Database",
      "Touch Gesture & Smooth Scroll Optimization",
      "Push & WhatsApp Notification Triggers",
    ],
    process: [
      {
        step: "01 · Mobile Ergonomics",
        detail: "Strict 8-col mobile grid, thumb-zone actions, and fast offline-tolerant states.",
      },
      {
        step: "02 · App & API Sync",
        detail: "Shared backend endpoints ensuring zero drift between desktop admin and mobile app.",
      },
      {
        step: "03 · Device Testing",
        detail: "Real-device verification on iOS Safari and Android Chrome before ship.",
      },
    ],
    stack: ["React Native & PWA", "Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    proof: {
      project: "Maéra Staff Schedule PWA",
      result: "+45% booking conversion · Zero double-bookings",
      summary:
        "Stylists check daily appointments, billing status, and client history directly from their phone on the studio floor.",
    },
  },
  {
    id: "surprise-builds",
    number: "07",
    title: "+ MANY SURPRISE BUILDS",
    tagline: "Experimental web art, custom internal automations, WebGL toys, and wild one-offs.",
    overview:
      "Have a strange interactive idea, a director's archive, a custom AI workflow, or a bespoke tool that doesn't fit inside any agency menu? I love rapid, high-craft experimental builds, from interactive WebGL scenes to custom PDF engines and scrapers.",
    challenge:
      "Unconventional creative concepts and bespoke internal tools rejected by rigid agencies because they don't fit a standard package.",
    approach:
      "72-hour working prototype to prove the core interactive physics, followed by focused polish and clean independent source delivery.",
    timeline: "1 – 3 Weeks",
    idealFor: "Creative directors, indie makers, and teams needing a fast bespoke build.",
    idealForShort: "EXPERIMENTAL & BESPOKE SPRINTS",
    guarantee:
      "Working interactive build in the first week, full source transfer, and zero recurring lock-in.",
    stats: [
      { value: "72 HRS", label: "First Prototype" },
      { value: "25K+", label: "Organic Visits" },
      { value: "1–3 WKS", label: "Rapid Sprint" },
    ],
    deliverables: [
      "Custom Three.js & GLSL Shader Interactive Scenes",
      "Bespoke Internal Tools, PDF Generators & Automations",
      "Interactive Pitch Decks & Product Launch Microsites",
      "Rapid Prototype-to-Production Sprints",
      "Clean Documented Code You Own Completely",
    ],
    process: [
      {
        step: "01 · Rapid Exploration",
        detail: "Working interactive prototype in the first 72 hours to test the core feel.",
      },
      {
        step: "02 · Craft & Tuning",
        detail: "Dial in timing, shaders, edge cases, and responsiveness.",
      },
      {
        step: "03 · Ship It",
        detail: "Deploy live with clean source handoff and zero recurring lock-in.",
      },
    ],
    stack: ["Three.js", "GLSL", "GSAP", "Node.js", "Next.js", "WebGL"],
    proof: {
      project: "One Prime Archives & Custom Shaders",
      result: "25k+ organic developer visits · Zero template constraints",
      summary:
        "Interactive screenplay scrubbers, custom GLSL dome-rise drawers, and film-grain shader portals.",
    },
  },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    number: "01",
    title: "Obsessed Detailing",
    tagline: "Where a digital product feels either custom-tailored or generic.",
    description:
      "I care intensely about the 300 milliseconds after a user clicks. I engineer subtle micro-physics, custom easing curves, and tactile feedback states that turn functional software into an unforgettable brand experience.",
    deliverables: [
      "Hardware-Accelerated GSAP Physics",
      "Custom Cursor & Magnetic Behaviors",
      "Spatial Transitions & Shaders",
      "Zero Layout Shift Engineering",
    ],
    stack: ["GSAP 3", "ScrollTrigger", "Lenis", "Three.js & WebGL", "Tailwind CSS"],
  },
  {
    number: "02",
    title: "Web Products & Platforms",
    tagline: "High-performance web apps built for immediate clarity and conversion.",
    description:
      "Designing interfaces with strict mathematical proportions and shipping them with production-grade TypeScript. Every layout is built to load instantly, achieve 100 Lighthouse scores, and delight both users and search engines.",
    deliverables: [
      "Full-Stack Next.js Architecture",
      "Design System & Component Kits",
      "Responsive Swiss 12-Col Grids",
      "SEO & Core Web Vitals Optimization",
    ],
    stack: ["Next.js (App Router)", "React 19", "TypeScript", "Tailwind CSS", "Vercel"],
  },
  {
    number: "03",
    title: "Enterprise CRM & SaaS",
    tagline: "Transforming messy operational chaos into clean, intuitive control panels.",
    description:
      "From multi-branch appointment booking to critical hospital patient management, I build custom back-office dashboards, real-time analytics panels, and automated business workflows that your team will actually love using.",
    deliverables: [
      "Role-Based Access Dashboards",
      "Real-Time Scheduling Engines",
      "Database Schema & Migrations",
      "Automated Webhooks & Notifications",
    ],
    stack: ["PostgreSQL", "Prisma ORM", "Node.js", "Redis", "REST & GraphQL", "Docker"],
  },
  {
    number: "04",
    title: "High-Conversion E-Commerce",
    tagline: "Luxury shopping experiences that load in milliseconds and never stutter.",
    description:
      "Tailored Shopify architectures and headless storefronts engineered for fast checkout, seamless mobile browsing, high-resolution product inspection, and automated multi-channel inventory synchronization.",
    deliverables: [
      "Headless E-Commerce Frontends",
      "Instant Search & Faceted Filtering",
      "Custom Checkout Optimization",
      "Inventory & Warehouse Webhooks",
    ],
    stack: ["Shopify Storefront API", "Next.js", "Stripe & Razorpay", "Tailwind CSS"],
  },
  {
    number: "05",
    title: "Bespoke Brand Systems",
    tagline: "Visual identity that speaks with authority across physical and digital spaces.",
    description:
      "Creating unified identity systems: bespoke typographic scales, motion principles, color mathematics, and editorial layouts that make your startup or studio instantly recognizable worldwide.",
    deliverables: [
      "Brand Identity & Guidelines",
      "Motion Language Specs",
      "Art Direction & Spatial Grids",
      "Pitch Decks & Presentation Assets",
    ],
    stack: ["Figma", "After Effects", "Illustrator", "Cinema 4D"],
  },
];
