"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE_DATA } from "@/content/profile";
import { ArrowIcon } from "./ArrowIcon";

gsap.registerPlugin(ScrollTrigger);

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const EMAIL = "hello@nagaruthwik.com";
const TIMEZONE = "Asia/Kolkata";
const BOOKING = "Q1 2027";

const SERVICES = [
  "CREATIVE WEBSITES",
  "ECOMMERCE",
  "SHOPIFY CUSTOM",
  "ENTERPRISE CRM & ERP",
  "SAAS",
  "MOBILE APPS",
];

const COVER_THUMBS: { title: string; image: string; isCutout?: boolean }[] = [
  { title: "Maera Studio", image: "/images/work/maera-editorial.jpg" },
  { title: "Okasa Designs", image: "/images/work/okasa-editorial.jpg" },
  { title: "Jeeva Hospital", image: "/images/work/jeeva-editorial.webp", isCutout: true },
  { title: "Netha Silks", image: "/images/work/netha-editorial.jpg" },
];

export default function HandbillFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: TIMEZONE,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    const glow = glowRef.current;
    if (!el || !glow) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      glow.style.setProperty("--x", `${e.clientX - r.left}px`);
      glow.style.setProperty("--y", `${e.clientY - r.top}px`);
      glow.style.opacity = "1";
    };
    const leave = () => {
      glow.style.opacity = "0";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  useIso(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ft-line", {
          y: 10,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.07,
          ease: "expo.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: footerRef.current, start: "top 65%", once: true },
        });
      });
    }, footerRef);
    return () => ctx.revert();
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      // Fixed footer height: 65svh on mobile, 70svh from sm (≥640px) up
      className="relative z-20 isolate h-[65svh] overflow-hidden bg-transparent font-vanga text-black sm:h-[70svh]"
    >
      {/* Subtle crimson cursor ember over transparent frosted backdrop */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(280px circle at var(--x,50%) var(--y,50%), rgba(217,38,38,0.08), rgba(217,38,38,0.025) 45%, transparent 72%)",
        }}
      />

      {/* Content fills the footer height; spacing is svh-based so it scales with the screen */}
      <div className="mx-auto flex h-full max-w-6xl flex-col justify-between px-5 py-[3svh] sm:px-10 sm:py-[3.5svh]">
        {/* Centre Statement */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[2.4svh] text-center sm:gap-[3svh]">
          <p className="ft-line m-0 text-[clamp(1rem,2.4vw,1.6rem)] font-bold uppercase leading-[1.1] tracking-[-0.01em] text-black">
            ONEPRIME Studio,
          </p>

          <p className="ft-line m-0 max-w-[30ch] text-[clamp(0.8rem,1.7vw,1.15rem)] font-bold uppercase leading-[1.25] tracking-[-0.005em] text-black sm:max-w-none">
            A STUDIO FOR ALL
            <br />
            THE BRANDS THAT REFUSE TO LOOK LIKE A TEMPLATE
          </p>

          <p className="ft-line m-0 text-[11px] text-black/60 sm:text-[13px]">No. 1 with</p>
        </div>

        {/* Lower Symmetrical Handbill Grid — two columns on every screen so it stays short */}
        <div className="mt-[2.5svh] grid grid-cols-2 gap-x-4 gap-y-[2.2svh] sm:mt-[3svh] sm:gap-x-12 sm:gap-y-[3svh]">
          {/* Left: Tiny 4:5 Project Cover Plates + Socials */}
          <div className="ft-line flex flex-col justify-end gap-[1.6svh] sm:items-end sm:gap-[2svh] sm:pr-6">
            <ul
              aria-label="Selected project previews"
              className="m-0 flex list-none items-center gap-2 p-0 sm:justify-end sm:gap-2.5"
            >
              {COVER_THUMBS.map((thumb) => (
                <li key={thumb.title}>
                  <a
                    href="#work"
                    title={thumb.title}
                    className={`group relative block aspect-[4/5] w-7 overflow-hidden focus-visible:outline-none sm:w-10 ${
                      thumb.isCutout
                        ? "bg-[radial-gradient(circle_at_50%_40%,#f3f2ee_0%,#dddbd5_100%)]"
                        : "bg-black/5"
                    }`}
                  >
                    <Image
                      src={thumb.image}
                      alt={thumb.title}
                      fill
                      sizes="48px"
                      className={`transition-transform duration-[550ms] ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:scale-[1.08] ${
                        thumb.isCutout ? "object-contain p-1" : "object-cover"
                      }`}
                    />
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-medium tracking-[-0.02em] text-black/75 sm:justify-end sm:gap-4 sm:text-[12px] md:text-[13px]">
              <a
                href={PROFILE_DATA.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 transition-colors hover:text-[#d92626]"
              >
                <span>GitHub</span>
                <ArrowIcon direction="up-right" />
              </a>
              <a
                href={PROFILE_DATA.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 transition-colors hover:text-[#d92626]"
              >
                <span>LinkedIn</span>
                <ArrowIcon direction="up-right" />
              </a>
              <a
                href={PROFILE_DATA.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 transition-colors hover:text-[#d92626]"
              >
                <span>
                  Instagram<span className="hidden sm:inline"> · ruthwik.merugu</span>
                </span>
                <ArrowIcon direction="up-right" />
              </a>
              <a
                href={PROFILE_DATA.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 transition-colors hover:text-[#d92626]"
              >
                <span>X</span>
                <ArrowIcon direction="up-right" />
              </a>
            </div>
          </div>

          {/* Right: Capabilities Flyer List */}
          <ul className="ft-line m-0 list-none p-0 text-[10px] font-bold uppercase leading-[1.45] text-black sm:text-[13px] lg:text-[14px]">
            {SERVICES.map((s) => (
              <li key={s}>{s}</li>
            ))}
            <li>+ MANY SURPRISE BUILDS</li>
          </ul>

          {/* Left Bottom: Wordmark */}
          <p className="ft-line m-0 self-end text-[11px] lowercase text-black/70 sm:pr-6 sm:text-right sm:text-[13px]">
            oneprime studio
          </p>

          {/* Right Bottom: Availability & Click-to-Copy Email */}
          <div className="ft-line space-y-1 text-[10px] font-bold leading-[1.45] text-black sm:space-y-1.5 sm:text-[13px] lg:text-[14px]">
            <p className="m-0">
              Now booking {BOOKING}
              <span className="mx-1 font-normal text-black/45">·</span>
              <span className="hidden sm:inline">
                Remote, worldwide <span className="mx-1 font-normal text-black/45">·</span>
              </span>
              <span className="tabular-nums">{time ? `${time} IST` : "\u00A0"}</span>
            </p>
            <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-normal text-black/65">Project RSVP:</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`cursor-pointer border-b pb-0.5 font-bold transition-colors focus-visible:outline-none ${
                  copied
                    ? "border-[#d92626] text-[#d92626]"
                    : "border-black text-black hover:border-[#d92626] hover:text-[#d92626]"
                }`}
              >
                {copied ? "copied ✓" : EMAIL}
              </button>
              <a
                href={`mailto:${EMAIL}?subject=Project%20RSVP`}
                aria-label="Send email directly"
                className="group inline-flex items-center text-black/65 transition-colors hover:text-[#d92626]"
              >
                <ArrowIcon direction="up-right" />
              </a>
            </p>
          </div>
        </div>

        {/* Fine Print & Legal Footer Line */}
        <p className="ft-line mx-auto mb-0 mt-[2.5svh] max-w-[70ch] text-center text-[8px] italic leading-[1.3] text-black/55 sm:mt-[3svh] sm:text-[10px]">
          <span className="hidden sm:inline">
            This is an invitation to start a project with OnePrime Studio. Its information may be casually regarded, or it may be used to burn down a template.
            <br />
          </span>
          © 2027 M. Nagaruthwik · OnePrime Studio · Hyderabad, Telangana
        </p>
      </div>
    </footer>
  );
}