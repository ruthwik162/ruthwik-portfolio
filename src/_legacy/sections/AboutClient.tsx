"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/* EDIT YOUR CONTENT HERE                                              */
/* ------------------------------------------------------------------ */
const EMAIL = "hello@yourdomain.com"; // change
const WHATSAPP = "https://wa.me/91XXXXXXXXXX"; // change
const RESUME = "/nagaruthwik-resume.pdf"; // put the file in /public

const proof = [
  { value: "10+", label: "live client websites delivered" },
  { value: "2", label: "SaaS products: OnePrimeCare and AgroMatrix ERP" },
  { value: "MERN + Java", label: "full stack, from design to deployment" },
];

const work = [
  { name: "Maéra", what: "Cosmetics brand website and academy CRM", href: "/work/maera" },
  { name: "Okāsa Designs", what: "Interior studio website, Hyderabad", href: "/work/okasa" },
  { name: "OnePrimeCare", what: "Hospital management SaaS, built for Jeeva Hospital", href: "/work/oneprimecare" },
  { name: "AgroMatrix ERP", what: "Multi-tenant ERP for fertilizer and agri-input dealers", href: "/work/agromatrix" },
];

const steps = [
  { title: "Understand", text: "A short call about your business, your customers and what the site must do. No jargon." },
  { title: "Design", text: "Layout, type and motion in Figma and Photoshop. You approve before any code is written." },
  { title: "Build", text: "Next.js or MERN, animated with GSAP, fast on a mid-range phone." },
  { title: "Launch and support", text: "Deployment, handover and fixes after launch. You are not left alone with it." },
];

/* ------------------------------------------------------------------ */

function Line({ children }: { children: React.ReactNode }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <span className="line-inner block">{children}</span>
    </span>
  );
}

export default function AboutClient() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // One orchestrated moment: headline lines rise, the arc draws, the portal settles.
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".line-inner", { yPercent: 110, duration: 1.3, stagger: 0.1 })
          .from(".arc-path", { strokeDashoffset: 1, duration: 1.8, ease: "power3.inOut" }, 0.2)
          .from(".portal", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4 }, 0.1)
          .from(".hero-fade", { opacity: 0, y: 16, duration: 0.9, stagger: 0.08 }, 0.7);

        // Portal image drifts slower than the page, portraits drift faster.
        gsap.to(".portal-img", {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".portrait", {
          yPercent: -6,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });
      });
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <div ref={root} className="bg-[#fbfafa] text-[#555] antialiased" style={{ fontFamily: "var(--font-display, 'Helvetica Neue', Arial, sans-serif)" }}>
      {/* ---------------- HERO ---------------- */}
      <section className="hero relative mx-auto grid min-h-[100svh] max-w-[1600px] grid-cols-12 gap-x-4 overflow-hidden px-5 pt-28 md:px-10">
        <h1 className="relative z-20 col-span-12 text-[clamp(3.4rem,9.4vw,9rem)] font-medium leading-[0.86] tracking-[-0.045em] text-[#6b0a2e] md:col-span-8">
          <Line>Meet the</Line>
          <Line>Designer</Line>
          <Line>&amp; Developer</Line>
        </h1>

        {/* portal strip: the door in the sky */}
        <div className="portal absolute right-[8%] top-0 z-0 hidden h-[78%] w-[22%] md:block">
          <Image src="/images/about/portal.jpg" alt="" fill priority sizes="22vw" className="portal-img scale-[1.15] object-cover" />
        </div>

        {/* arc line */}
        <svg className="pointer-events-none absolute left-[18%] top-[14%] z-0 hidden h-[110%] w-[70%] md:block" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path className="arc-path" d="M2 90 C 2 40, 40 4, 98 6" fill="none" stroke="#c9ced4" strokeWidth="0.25" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} />
        </svg>

        <div className="hero-fade relative z-20 col-span-12 mt-10 max-w-md self-end pb-24 md:col-span-4 md:mt-0 md:pb-32">
          <p className="text-xl leading-snug tracking-[-0.02em] text-[#444] md:text-2xl">
            I design and build websites, SaaS products and e-commerce stores that make Hyderabad businesses look international.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={`mailto:${EMAIL}?subject=Project%20enquiry`} className="rounded-full bg-[#f5ff00] px-6 py-3 text-sm font-medium text-[#6b0a2e] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b0a2e]">
              Start a project
            </a>
            <a href={RESUME} className="px-2 py-3 text-sm font-medium text-[#6b0a2e] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6b0a2e]">
              Download resume
            </a>
          </div>
          <p className="mt-4 text-xs font-medium uppercase tracking-tight text-[#6b0a2e]">Available for work in 2026</p>
        </div>

        {/* cut-out portraits (transparent PNGs) */}
        <div className="portrait pointer-events-none absolute bottom-0 right-[2%] z-10 h-[62%] w-[46%] md:right-[6%] md:h-[78%] md:w-[34%]">
          <Image src="/images/about/portrait-main.png" alt="Nagaruthwik holding a laptop" fill priority sizes="(min-width:768px) 34vw, 46vw" className="object-contain object-bottom" />
        </div>
        <div className="portrait pointer-events-none absolute bottom-0 right-[34%] z-10 hidden h-[52%] w-[24%] md:block">
          <Image src="/images/about/portrait-side.png" alt="" fill sizes="24vw" className="object-contain object-bottom" />
        </div>
        <div className="absolute inset-x-0 bottom-0 z-[15] h-28 bg-gradient-to-t from-[#fbfafa] to-transparent" />
      </section>

      {/* ---------------- PROOF ---------------- */}
      <section className="mx-auto max-w-[1600px] px-5 md:px-10">
        <dl className="grid grid-cols-1 border-y border-[#e4e4e4] md:grid-cols-3">
          {proof.map((p, i) => (
            <div key={p.value} className={`py-8 md:px-8 ${i > 0 ? "border-t border-[#e4e4e4] md:border-l md:border-t-0" : "md:pl-0"}`}>
              <dt className="text-5xl font-medium tracking-[-0.04em] text-[#6b0a2e] md:text-6xl">{p.value}</dt>
              <dd className="mt-2 max-w-[28ch] text-base leading-snug">{p.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------- STORY ---------------- */}
      <section className="mx-auto grid max-w-[1600px] grid-cols-12 gap-x-4 px-5 py-28 md:px-10 md:py-40">
        <h2 className="col-span-12 text-[clamp(2.4rem,5.5vw,5rem)] font-medium leading-[0.92] tracking-[-0.04em] text-[#6b0a2e] md:col-span-6">
          Design isn&apos;t just decoration. It should fit the space and win attention fast.
        </h2>
        <div className="col-span-12 mt-10 space-y-6 text-lg leading-relaxed md:col-span-4 md:col-start-9 md:mt-3">
          <p>
            I started freelancing with friends during my B.Tech, building websites for people we knew. That became Nothing2Real, then One Prime Studio.
          </p>
          <p>
            Today I handle the whole job: design, motion, front end, back end and launch. One person to talk to, no handoffs lost between a designer and a developer.
          </p>
          <p>
            Sollu cheppadaniki kadhu, sollution ivvadaniki vacha bro. I would rather ship something that works than talk about it.
          </p>
        </div>
      </section>

      {/* ---------------- TWO AUDIENCES ---------------- */}
      <section className="mx-auto grid max-w-[1600px] grid-cols-1 border-y border-[#e4e4e4] px-5 md:grid-cols-2 md:px-10">
        <div className="py-14 md:pr-14">
          <h3 className="text-3xl font-medium tracking-[-0.03em] text-[#6b0a2e] md:text-4xl">Running a business?</h3>
          <p className="mt-4 max-w-[44ch] text-lg leading-relaxed">
            You get a site that loads fast, looks premium and turns visitors into enquiries. Websites, e-commerce, booking and CRM systems, branding included.
          </p>
          <a href={`mailto:${EMAIL}?subject=Project%20enquiry`} className="mt-6 inline-block font-medium text-[#6b0a2e] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6b0a2e]">
            Tell me about your project
          </a>
        </div>
        <div className="border-t border-[#e4e4e4] py-14 md:border-l md:border-t-0 md:pl-14">
          <h3 className="text-3xl font-medium tracking-[-0.03em] text-[#6b0a2e] md:text-4xl">Hiring an engineer?</h3>
          <p className="mt-4 max-w-[44ch] text-lg leading-relaxed">
            CSE graduate, 2026. MERN and Java full stack, with production products behind me, not only college projects. Open to corporate software engineering roles.
          </p>
          <a href={RESUME} className="mt-6 inline-block font-medium text-[#6b0a2e] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6b0a2e]">
            Download resume
          </a>
        </div>
      </section>

      {/* ---------------- WORK PROOF ---------------- */}
      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
        <h2 className="text-[clamp(2.4rem,5.5vw,5rem)] font-medium leading-[0.92] tracking-[-0.04em] text-[#6b0a2e]">Work you can open</h2>
        <ul className="mt-12 border-t border-[#e4e4e4]">
          {work.map((w) => (
            <li key={w.name} className="border-b border-[#e4e4e4]">
              <Link href={w.href} className="group grid grid-cols-12 items-baseline gap-x-4 py-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6b0a2e]">
                <span className="col-span-12 text-3xl font-medium tracking-[-0.03em] text-[#6b0a2e] md:col-span-5 md:text-5xl">
                  <span className="bg-gradient-to-t from-[#f5ff00] to-[#f5ff00] bg-[length:0%_38%] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_38%]">{w.name}</span>
                </span>
                <span className="col-span-12 mt-2 text-base md:col-span-6 md:col-start-7 md:mt-0 md:text-lg">{w.what}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- PROCESS ---------------- */}
      <section className="mx-auto max-w-[1600px] px-5 pb-28 md:px-10 md:pb-40">
        <h2 className="max-w-[16ch] text-[clamp(2.4rem,5.5vw,5rem)] font-medium leading-[0.92] tracking-[-0.04em] text-[#6b0a2e]">How a project runs</h2>
        <ol className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-[#6b0a2e] pt-5">
              <span className="text-sm font-medium text-[#6b0a2e]">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-2xl font-medium tracking-[-0.02em] text-[#6b0a2e]">{s.title}</h3>
              <p className="mt-3 max-w-[32ch] text-base leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="relative overflow-hidden bg-[#6b0a2e] px-5 py-28 text-[#fbfafa] md:px-10 md:py-44">
        <div className="mx-auto max-w-[1600px]">
          <h2 className="text-[clamp(4rem,15vw,15rem)] font-medium leading-[0.82] tracking-[-0.055em]">Let&apos;s make</h2>
          <p className="mt-8 max-w-[40ch] text-xl leading-snug md:text-2xl">
            Tell me what you are building. I reply within one working day.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={`mailto:${EMAIL}?subject=Project%20enquiry`} className="rounded-full bg-[#f5ff00] px-7 py-4 font-medium text-[#6b0a2e] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5ff00]">
              Email me
            </a>
            <a href={WHATSAPP} className="rounded-full border border-[#fbfafa]/60 px-7 py-4 font-medium transition-colors hover:bg-[#fbfafa] hover:text-[#6b0a2e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fbfafa]">
              Message on WhatsApp
            </a>
          </div>
          <p className="mt-16 text-sm font-medium">Hyderabad, India · 2026</p>
        </div>
      </section>
    </div>
  );
}