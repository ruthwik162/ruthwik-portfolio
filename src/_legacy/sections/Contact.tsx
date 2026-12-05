"use client";

import { useEffect, useState } from "react";
import { Index } from "@/components/bits";
import Compose from "@/components/Compose";
import { glideTo } from "@/lib/gsap";
import { EMAIL, HOME, NAME, SOCIALS, WORK } from "@/lib/me";
import { toast } from "@/lib/signals";
import { clock, hourIn } from "@/lib/time";
import { body, hook, label, pill } from "@/lib/type";

/** the credits' headings: the serif, as the reference sets them */
const CREDIT_HEAD = "font-serif text-[clamp(1.75rem,2.5vw,2.25rem)] font-normal leading-[1] tracking-[-0.02em]";

const FIELDS = [
  { name: "name", label: "Name", placeholder: "What should I call you?", long: false },
  { name: "project", label: "The project", placeholder: "Tell me about it like you'd tell a friend.", long: true },
  { name: "budget", label: "Budget", placeholder: "Rough budget. No judgement.", long: false },
  { name: "timeline", label: "Timeline", placeholder: "When does it need to exist?", long: false },
] as const;

/** a line for whatever time it is in Hyderabad */
function greeting(now: Date) {
  const h = hourIn(HOME.zone, now);
  const t = clock(HOME.zone, now);
  if (h >= 5 && h < 12) return "Good morning from Hyderabad.";
  if (h >= 23 || h < 5) return `It's ${t} here. I'm probably still adjusting an easing curve.`;
  return `It's ${t} in Hyderabad right now.`;
}

/*
 * The climax and the end credits, on white: the big question, a short form that writes an email for you (no
 * server, nothing stored), the address with a copy button; then the credits, "Worked with" and "Get in
 * touch" in the serif over hairline rows; then the name set huge, each letter lifting on its own.
 */
export default function Contact() {
  const [sent, setSent] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // the clock is read after hydration, so the server and the first render agree
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      toast("Copied. Talk soon.");
    } catch {
      toast(EMAIL);
    }
  };

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const subject = `A project, from ${get("name") || "someone nice"}`;
    const facts = [get("budget") && `Budget: ${get("budget")}`, get("timeline") && `Timeline: ${get("timeline")}`].filter(Boolean);
    const text = [get("project"), facts.join("\n"), get("name")].filter(Boolean).join("\n\n");
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    setSent(true);
  };

  return (
    <footer id="contact" className="bg-paper px-[var(--gutter)] pt-[16vh] text-ink">
      <div className="grid gap-y-10 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-7 md:col-start-1 lg:col-start-2">
          <Index n="10">Climax</Index>
          <h2 className="sr-only">Got an idea that deserves better than a template?</h2>
          <div aria-hidden>
            <Compose
              tone="paper"
              className="mt-8 text-[clamp(2.75rem,6.67vw,6.5rem)]"
              lines={[
                { kind: "italic", text: "Got an idea that" },
                { kind: "box", text: "deserves better" },
                { kind: "select", text: "than a template?", tag: "Your brief · draft" },
              ]}
            />
          </div>
        </div>
        <div data-reveal className="self-end md:col-span-4 md:col-start-9 lg:col-span-3 lg:col-start-10">
          <p className={`${hook} text-graphite`}>Or skip the form</p>
          <a href={`mailto:${EMAIL}`} className="mt-3 block break-words text-[17px] tracking-[-0.02em] md:text-[17px] lg:text-[19px]">
            {EMAIL}
          </a>
          <button type="button" onClick={copy} data-cursor="Copy" className={`${pill} mt-4 border-ink/25 hover:border-ink hover:bg-ink hover:text-paper`}>
            Copy email
          </button>
        </div>
      </div>

      <form onSubmit={send} className="mt-[12vh] md:grid md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-10 md:col-start-2">
          {FIELDS.map((f, i) => (
            <label
              key={f.name}
              data-reveal
              className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-y-2 border-t border-ink/15 py-5 md:grid-cols-10 md:gap-x-6"
            >
              <span className={`${label} text-stone md:col-span-1`}>0{i + 1}</span>
              <span className={`${label} text-graphite md:col-span-2`}>{f.label}</span>
              {f.long ? (
                <textarea
                  name={f.name}
                  rows={3}
                  placeholder={f.placeholder}
                  className="col-span-2 resize-none bg-transparent text-[clamp(1.25rem,2.1vw,1.875rem)] leading-[1.2] tracking-[-0.03em] outline-none placeholder:text-ink/25 md:col-span-7"
                />
              ) : (
                <input
                  name={f.name}
                  required={f.name === "name"}
                  placeholder={f.placeholder}
                  className="col-span-2 bg-transparent text-[clamp(1.25rem,2.1vw,1.875rem)] tracking-[-0.03em] outline-none placeholder:text-ink/25 md:col-span-7"
                />
              )}
            </label>
          ))}
          <div data-reveal className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-6">
            <p className={`${body} max-w-[46ch] text-graphite`}>
              {sent
                ? "Your mail app should be open with it written out. Hit send there, and I'll read it properly, not skim it."
                : "This writes the email for you. Nothing is stored here."}
            </p>
            <button type="submit" data-cursor="Send" className={`${pill} border-ink bg-ink text-paper hover:border-signal hover:bg-signal`}>
              Send it
              <span aria-hidden className="transition-transform duration-500 ease-prime group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>
        </div>
      </form>

      {/* ---- the footer ---- */}
      {/* ---- the end credits: who I've worked with, and where to find me ---- */}
      <div className="mt-[22vh] grid gap-y-16 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-2">
          <p data-reveal className={`${label} text-stone`}>
            End credits
          </p>
          <p data-reveal className={`${label} mt-3 text-stone`}>
            {now ? greeting(now) : ""}
          </p>
        </div>
        <div className="md:col-span-5 md:col-start-4">
          <h3 data-reveal className={CREDIT_HEAD}>
            Worked with
          </h3>
          <ul className="mt-8 border-t border-ink/20">
            {WORK.map((w) => (
              <li key={w.slug} data-reveal className="border-b border-ink/20">
                <a
                  href={w.url ?? "#work"}
                  target={w.url ? "_blank" : undefined}
                  rel={w.url ? "noreferrer" : undefined}
                  data-cursor={w.url ? "Open" : undefined}
                  className="group flex items-baseline justify-between gap-4 py-2.5"
                >
                  <span className="text-[15px] tracking-[-0.02em] transition-transform duration-700 ease-prime group-hover:translate-x-1.5 md:text-[16px]">
                    {w.title}
                  </span>
                  <span className={`${label} shrink-0 text-stone`}>{w.tag}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3 md:col-start-10">
          <h3 data-reveal className={CREDIT_HEAD}>
            Get in touch
          </h3>
          <ul className="mt-8 space-y-1.5">
            {[{ label: EMAIL, href: `mailto:${EMAIL}` }, ...SOCIALS].map((s) => (
              <li key={s.label} data-reveal>
                <a href={s.href} className="group inline-flex items-center gap-1.5 text-[15px] tracking-[-0.02em] md:text-[16px]">
                  <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-px transition-[background-size] duration-700 ease-prime group-hover:bg-[length:100%_1px]">
                    {s.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => glideTo(0)}
            className={`${label} mt-10 text-stone transition-colors duration-500 hover:text-ink`}
          >
            Back to the opening shot ↑
          </button>
        </div>
      </div>

      <p
        aria-label={NAME}
        className="lift mt-[6vh] select-none whitespace-nowrap text-center text-[clamp(3rem,15.4vw,17rem)] font-medium leading-[0.8] tracking-[-0.07em]"
      >
        {"Nagaruthwik".split("").map((c, i) => (
          <span key={i} aria-hidden>
            {c}
          </span>
        ))}
      </p>

      <div className="mt-6 flex flex-col gap-2 border-t border-ink/15 py-5 md:flex-row md:justify-between">
        <p className={`${label} text-stone`}>© {new Date().getFullYear()} {NAME}. Written, designed and built by the same person.</p>
        <p className={`${label} text-stone`}>The end. Or the opening scene of yours. Fade out.</p>
      </div>
    </footer>
  );
}
