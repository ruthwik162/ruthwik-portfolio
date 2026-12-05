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
      className="relative z-20 isolate overflow-hidden bg-transparent border-t border-black/10 font-vanga text-black"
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

      <div className="mx-auto flex min-h-[86svh] max-w-6xl flex-col px-6 py-16 sm:px-10 sm:py-24">
        {/* Centre Statement */}
        <div className="flex flex-1 flex-col items-center justify-center gap-12 text-center sm:gap-16">
          <p className="ft-line m-0 text-[clamp(1.1rem,2.4vw,1.6rem)] font-bold uppercase leading-[1.1] tracking-[-0.01em] text-black">
            ONEPRIME,
          </p>

          <p className="ft-line m-0 max-w-[34ch] text-[clamp(0.9rem,1.7vw,1.15rem)] font-bold uppercase leading-[1.25] tracking-[-0.005em] text-black sm:max-w-none">
            A STUDIO FOR ALL
            <br />
            THE BRANDS THAT REFUSE TO LOOK LIKE A TEMPLATE
          </p>

          <p className="ft-line m-0 text-[12px] sm:text-[13px] text-black/60">No. 1 with</p>
        </div>

        {/* Lower Symmetrical Handbill Grid */}
        <div className="mt-16 grid gap-10 sm:mt-24 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-14">
          {/* Left: Tiny 4:5 Actual Project Cover Plates + Socials */}
          <div className="ft-line flex flex-col justify-end gap-6 sm:items-end sm:pr-6">
            <ul
              aria-label="Selected project previews"
              className="m-0 flex list-none items-center gap-2.5 p-0 sm:justify-end"
            >
              {COVER_THUMBS.map((thumb) => (
                <li key={thumb.title}>
                  <a
                    href="#work"
                    title={thumb.title}
                    className={`group relative block w-9 sm:w-10 aspect-[4/5] overflow-hidden focus-visible:outline-none ${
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

            <div className="flex flex-wrap items-center gap-4 text-[12px] md:text-[13px] font-medium tracking-[-0.02em] text-black/75 sm:justify-end">
              <a
                href={PROFILE_DATA.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 hover:text-[#d92626] transition-colors"
              >
                <span>GitHub</span>
                <ArrowIcon direction="up-right" />
              </a>
              <a
                href={PROFILE_DATA.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 hover:text-[#d92626] transition-colors"
              >
                <span>LinkedIn</span>
                <ArrowIcon direction="up-right" />
              </a>
              <a
                href={PROFILE_DATA.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 hover:text-[#d92626] transition-colors"
              >
                <span>Instagram · ruthwik.merugu</span>
                <ArrowIcon direction="up-right" />
              </a>
              <a
                href={PROFILE_DATA.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 hover:text-[#d92626] transition-colors"
              >
                <span>X</span>
                <ArrowIcon direction="up-right" />
              </a>
            </div>
          </div>

          {/* Right: Capabilities Flyer List */}
          <ul className="ft-line m-0 list-none p-0 text-[12px] font-bold uppercase leading-[1.5] text-black sm:text-[13px] lg:text-[14px]">
            {SERVICES.map((s) => (
              <li key={s}>{s}</li>
            ))}
            <li>+ MANY SURPRISE BUILDS</li>
          </ul>

          {/* Left Bottom: Wordmark */}
          <p className="ft-line m-0 self-end text-[13px] lowercase text-black/70 sm:text-right sm:pr-6">
            oneprime studio
          </p>

          {/* Right Bottom: RSVP Availability & Click-to-Copy Email */}
          <div className="ft-line space-y-1.5 text-[12px] font-bold leading-[1.5] text-black sm:text-[13px] lg:text-[14px]">
            <p className="m-0">
              Now booking {BOOKING} <span className="mx-1 font-normal text-black/45">·</span> Remote, worldwide{" "}
              <span className="mx-1 font-normal text-black/45">·</span>{" "}
              <span className="tabular-nums">{time ? `${time} IST` : "\u00A0"}</span>
            </p>
            <p className="m-0 flex flex-wrap items-center gap-2">
              <span className="font-normal text-black/65">Project RSVP:</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`cursor-pointer border-b pb-0.5 font-bold transition-colors focus-visible:outline-none ${
                  copied
                    ? "text-[#d92626] border-[#d92626]"
                    : "text-black border-black hover:text-[#d92626] hover:border-[#d92626]"
                }`}
              >
                {copied ? "copied ✓" : EMAIL}
              </button>
              <a
                href={`mailto:${EMAIL}?subject=Project%20RSVP`}
                aria-label="Send email directly"
                className="group inline-flex items-center text-black/65 hover:text-[#d92626] transition-colors"
              >
                <ArrowIcon direction="up-right" />
              </a>
            </p>
          </div>
        </div>

        {/* Fine Print & Legal Footer Line */}
        <p className="ft-line mx-auto mb-0 mt-16 max-w-[70ch] text-center text-[10px] italic leading-[1.35] text-black/55 sm:mt-24">
          This is an invitation to start a project with OnePrime Studio. Its information may be casually regarded, or it may be used to burn down a template.
          <br />
          © 2027 M. Nagaruthwik · OnePrime Studio · Hyderabad, Telangana
        </p>
      </div>
    </footer>
  );
}
