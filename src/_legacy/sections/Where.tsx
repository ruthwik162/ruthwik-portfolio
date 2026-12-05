"use client";

import Text from "@/components/Text";
import { useEffect, useMemo, useRef, useState } from "react";
import { Index, Micro, Rule } from "@/components/bits";
import { PRIME, gsap } from "@/lib/gsap";
import { HOME, PLACES } from "@/lib/me";
import { clock, offsetOf, span, visitorZone } from "@/lib/time";
import { body, hook, label, lead, pill, statement } from "@/lib/type";

type Place = { city: string; country: string; zone: string };

/** what I say once I know where you are */
function lineFor(place: Place, diff: number) {
  if (place.city === HOME.city) return "Hyderabad nundi aa? Let's skip the email and get chai.";
  if (diff === 0) return "Same time zone. Let's just call.";
  if (diff > 0) return `You're ${span(diff)} ahead. My reply will be there when you wake up.`;
  return `I'm ${span(diff)} ahead of you. Your morning is my afternoon, so we overlap nicely.`;
}

/*
 * ( 06 ) Where: Hyderabad's clock against yours, with the hours between them on a hairline. You pick a
 * place from a plain list (or let your time zone guess), and the line under the clocks answers. The
 * clocks only tick while they can be seen.
 */
export default function Where() {
  const root = useRef<HTMLElement>(null);
  const answer = useRef<HTMLParagraphElement>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  // tick once a second, only while on screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(id);
      if (e.isIntersecting) {
        setNow(new Date());
        id = window.setInterval(() => setNow(new Date()), 1000);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, []);

  // the answer arrives each time the place changes
  useEffect(() => {
    if (place && answer.current) gsap.fromTo(answer.current, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: PRIME });
  }, [place]);

  // the list closes on Escape or a click elsewhere
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-picker]")) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? PLACES.filter((p) => `${p.city} ${p.country}`.toLowerCase().includes(q)) : PLACES;
  }, [query]);

  const guess = () => {
    const zone = visitorZone();
    const known = PLACES.find((p) => p.zone === zone);
    // IST covers all of India, not only Hyderabad: only a picked Hyderabad gets the chai line
    if (zone === HOME.zone || zone === "Asia/Calcutta") setPlace({ city: "Somewhere in India", country: "", zone });
    else setPlace(known ?? { city: zone.split("/").pop()?.replace(/_/g, " ") ?? "Your city", country: "", zone });
    setOpen(false);
  };

  const diff = place && now ? offsetOf(place.zone, now) - offsetOf(HOME.zone, now) : 0;
  const hydTime = now ? clock(HOME.zone, now, true) : "--:--:--";
  const yourTime = place && now ? clock(place.zone, now, true) : "--:--:--";
  const split = (t: string) => [t.slice(0, 5), t.slice(5)];

  return (
    <section ref={root} className="px-[var(--gutter)] pb-[20vh]">
      <Rule />
      <div className="mt-8 grid grid-cols-2 gap-y-6 md:grid-cols-12 md:gap-x-6">
        <div className="col-span-2 md:col-span-4">
          <Index n="09">On location</Index>
          <Text>
            <p className={`${lead} mt-5 max-w-[24ch]`}>
              I work from Hyderabad on IST. While you sleep, the work keeps moving.
            </p>
          </Text>
        </div>
        <p data-reveal className={`${hook} col-span-2 hidden self-start text-center md:col-span-4 md:col-start-5 md:block`}>
          Hyderabad · Remote · Anywhere
        </p>
      </div>

      {/* the two clocks, and the hours between them */}
      <div data-reveal className="mt-[12vh] grid items-end gap-y-10 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-4">
          <p className={`${label} text-stone`}>
            {HOME.city} · IST · {HOME.coords}
          </p>
          <p className="mt-3 text-[clamp(3rem,6.67vw,6.5rem)] font-medium leading-[0.88] tracking-[-0.06em] tabular-nums">
            {split(hydTime)[0]}
            <span className="text-[0.35em] tracking-[-0.02em] text-signal">{split(hydTime)[1]}</span>
          </p>
        </div>
        <div className="relative hidden h-[1px] self-center md:col-span-4 md:block">
          <span className="absolute inset-0 bg-ink/15" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-ink/15 bg-paper px-3 py-[4px] text-[12px] tracking-[-0.01em]">
            {place ? (diff === 0 ? "Same hour" : `${diff > 0 ? "+" : "−"}${span(diff)}`) : "? hours apart"}
          </span>
        </div>
        <div className="md:col-span-4 md:text-right">
          <p className={`${label} text-stone`}>You · {place ? [place.city, place.country].filter(Boolean).join(", ") : "Somewhere"}</p>
          <p
            className={`mt-3 text-[clamp(3rem,6.67vw,6.5rem)] font-medium leading-[0.88] tracking-[-0.06em] tabular-nums ${place ? "" : "text-ink/15"}`}
          >
            {split(yourTime)[0]}
            <span className="text-[0.35em] tracking-[-0.02em] text-stone">{split(yourTime)[1]}</span>
          </p>
        </div>
      </div>

      <div className="mt-[8vh] grid gap-y-8 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-6 md:col-start-1">
          {place ? (
            <p ref={answer} className={`${statement} max-w-[26ch]`}>
              {lineFor(place, diff)}
            </p>
          ) : (
            <Micro>Pick a place and I&rsquo;ll tell you how far apart we are.</Micro>
          )}
        </div>

        {/* the picker */}
        <div data-picker className="relative z-10 md:col-span-4 md:col-start-9 md:justify-self-end">
          <p className={`${hook}`}>Where are you writing from?</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className={`${pill} border-ink bg-ink text-paper hover:bg-transparent hover:text-ink`}
            >
              {place ? "Pick another place" : "Pick a place"}
              <span aria-hidden className={`transition-transform duration-500 ease-prime ${open ? "rotate-45" : ""}`}>
                +
              </span>
            </button>
            <button type="button" onClick={guess} className={`${pill} border-ink/20 hover:border-ink hover:bg-ink hover:text-paper`}>
              Guess from my time zone
            </button>
          </div>

          {open && (
            <div className="absolute left-0 right-0 top-full mt-3 w-[min(92vw,360px)] bg-paper shadow-[0_20px_60px_rgb(0_0_0/0.12)] ring-1 ring-ink/10 md:left-auto md:right-0">
              <div className="flex items-center gap-2 border-b border-ink/10 px-4 py-3">
                <span aria-hidden className={`${label} text-stone`}>
                  Find
                </span>
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="A city or a country"
                  className="w-full bg-transparent text-[14px] outline-none placeholder:text-stone/70"
                />
              </div>
              <ol className="max-h-[300px] overflow-y-auto overscroll-contain">
                {found.map((p, i) => {
                  const active = place?.city === p.city;
                  return (
                    <li key={p.city}>
                      <button
                        type="button"
                        onClick={() => {
                          setPlace(p);
                          setOpen(false);
                          setQuery("");
                        }}
                        className={`group grid w-full grid-cols-[2rem_1fr_auto] items-baseline border-b border-ink/8 px-4 py-2.5 text-left transition-colors duration-300 hover:bg-chalk ${active ? "bg-chalk" : ""}`}
                      >
                        <span className={`${label} text-stone`}>{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-[14px]">
                          {p.city} <span className="text-stone">{p.country}</span>
                        </span>
                        <span className={`${label} text-stone`}>
                          {now ? clock(p.zone, now) : ""}
                          {active && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-ink align-middle" />}
                        </span>
                      </button>
                    </li>
                  );
                })}
                {!found.length && <li className={`${body} px-4 py-4`}>Not on my list yet. Write to me anyway.</li>}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
