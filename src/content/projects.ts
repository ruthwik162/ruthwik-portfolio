export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: "SaaS & ERP" | "E-Commerce" | "Web Experience" | "Spatial Design";
  year: string;
  client: string;
  aspect: "4/5" | "16/10";
  image: string;
  liveUrl?: string;
  summary: string;
  problem: string;
  solution: string;
  stack: string[];
  deliverables: string[];
  metrics: string[];
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: "maera-cosmetics",
    number: "01",
    title: "Maéra Makeover & Academy",
    subtitle: "Luxury Salon Ecosystem, Booking Portal & Enterprise Staff CRM",
    category: "SaaS & ERP",
    year: "2025 – 2026",
    client: "Maéra Luxury Group",
    aspect: "4/5",
    image: "/images/work/maera-editorial.jpg",
    liveUrl: "http://maeraacademy.com/",
    summary: "Complete multi-branch operational transformation: brand website, customer reservation app, and automated back-office CRM managing stylist scheduling, inventory tracking, and client retention.",
    problem: "Staff missed double-booked slots on paper logs, while high-value bridal clients abandoned slow, disjointed WhatsApp inquiries.",
    solution: "Engineered a unified Next.js web application linked to a real-time reactive scheduling engine with automated WhatsApp reminders and zero-drift UI.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL", "GSAP"],
    deliverables: ["Brand Identity & Web Portal", "Multi-branch CRM System", "Staff Schedule PWA", "Client Booking Engine"],
    metrics: ["+45% booking conversion", "Zero double-bookings", "Under 1.1s load time"],
  },
  {
    id: "okasa-designs",
    number: "02",
    title: "Okāsa Designs",
    subtitle: "High-End Architectural Interior Studio & Spatial Exhibition",
    category: "Spatial Design",
    year: "2025",
    client: "Okāsa Architecture Studio",
    aspect: "4/5",
    image: "/images/work/okasa-editorial.jpg",
    liveUrl: "https://okasadesigns.vercel.app/",
    summary: "An ultra-minimal spatial exhibition website for a boutique interior architecture studio, emphasizing tactile material textures, bespoke grid typography, and subtle kinetic lighting effects.",
    problem: "Traditional agency templates failed to communicate the serene, monolithic spatial scale of the studio's physical architectural commissions.",
    solution: "Designed an editorial Swiss grid layout with smooth Lenis physics, high-fidelity imagery, and magnetic cursor interactions that mirror physical room walk-throughs.",
    stack: ["Next.js", "React 19", "Tailwind CSS", "Lenis", "GSAP ScrollTrigger"],
    deliverables: ["Spatial Web Experience", "Editorial Portfolio Layout", "Project Case Studies", "Interactive Materials Guide"],
    metrics: ["Featured on Design Directories", "82% session duration increase", "60 FPS scroll performance"],
  },
  {
    id: "jeeva-hospital",
    number: "03",
    title: "Jeeva Multispeciality Hospital",
    subtitle: "Critical Healthcare Portal, OPD Scheduling & Hospital ERP",
    category: "SaaS & ERP",
    year: "2024 – 2025",
    client: "Jeeva Healthcare Ltd.",
    aspect: "4/5",
    image: "/images/work/jeeva-editorial.webp",
    liveUrl: "https://www.jeevamultispecialityhospital.com/",
    summary: "A robust enterprise healthcare web system serving patients, clinical doctors, and hospital administrators with emergency triage, OPD doctor roster scheduling, and verified pathology report downloads.",
    problem: "Patients faced 45-minute queues just to book appointments, and doctors struggled with fragmented diagnostic paperwork across wards.",
    solution: "Architected a HIPAA-compliant, low-latency hospital operations platform with zero-layout-shift appointment booking and automated doctor availability streams.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL", "Docker"],
    deliverables: ["Hospital Public Portal", "Doctor Roster & OPD Scheduler", "Patient Health Records System", "Pathology Report Delivery"],
    metrics: ["10k+ monthly appointment bookings", "85% reduction in front-desk wait times", "99.98% uptime"],
  },
  {
    id: "one-prime-studio",
    number: "04",
    title: "One Prime Studio & Filmmaker Archives",
    subtitle: "Cinematic Motion Storytelling Platform & Directors Archive",
    category: "Web Experience",
    year: "2025",
    client: "One Prime Creative",
    aspect: "16/10",
    image: "/images/work/own-cover.webp",
    liveUrl: "https://oneprimestudio.vercel.app/",
    summary: "Experimental 3D motion-driven storytelling archive built with Three.js and GSAP for independent filmmakers and creative directors, showcasing scene breakdowns and visual screenplays.",
    problem: "Standard web portfolios flattened dynamic film cinematography into boring static thumbnails.",
    solution: "Created dynamic timeline scrubbers, WebGL film grain shaders, and letterbox transitions that make the website feel like an interactive theatrical trailer.",
    stack: ["Three.js", "WebGL", "Next.js", "GSAP ScrollTrigger", "Lenis"],
    deliverables: ["WebGL Grain & Film Shaders", "Interactive Screenplay Scrub", "Sound Design Integration", "Cinematic Archives"],
    metrics: ["Zero layout shift", "Sub-100ms interaction latency", "Over 25k organic developer visits"],
  },
  {
    id: "agromatrix-netha",
    number: "05",
    title: "Netha Silks & AgroMatrix",
    subtitle: "Handloom Heritage E-Commerce & Agricultural Supply ERP",
    category: "E-Commerce",
    year: "2024 – 2025",
    client: "Netha Heritage & AgroMatrix",
    aspect: "4/5",
    image: "/images/work/netha-editorial.jpg",
    liveUrl: "https://www.nethasilksandco.com/",
    summary: "High-volume luxury e-commerce platform and inventory tracking system featuring instant fabric zoom, weave provenance tracking, and integrated logistics across India and overseas.",
    problem: "High abandonment rates caused by slow product catalog search, lack of fabric tactile detail, and manual stock reconciliation across stores.",
    solution: "Engineered sub-50ms instant search, micro-zoom canvas viewers, and real-time inventory synchronization with automated courier dispatch.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Shopify API", "Redis", "GSAP"],
    deliverables: ["Custom Headless E-Commerce", "High-Resolution Fabric Zoom", "Automated Inventory ERP", "Courier Logistics Webhook"],
    metrics: ["3.2x checkout speed increase", "28% reduction in returns", "Mobile conversion lifted by 41%"],
  },
];
