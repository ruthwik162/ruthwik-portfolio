"use client";

import { useRef } from "react";
import ProjectCards from "@/components/ProjectCards";
import Text from "@/components/Text";
import { ensureSmoother, gsap, MENU_OPEN, ONCE, prefersReducedMotion, PRIME, SplitText, useGSAP } from "@/lib/gsap";
import { PROJECTS } from "@/lib/projects";
import { label } from "@/lib/type";

/*
 * Recent work: the words at the top, the work along the bottom as plain 4:5 cards (ProjectCards), each of
 * which opens into its full sheet.
 *
 *   top      the slate (scene label, how many projects), the heading at 40px, and a short note in two
 *            12px columns at the right
 *   bottom   the cards
 *
 * Arriving: the heading rises letter by letter, the note line by line (Text). On the One Prime navbar's
 * curve.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export default function RecentWork() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ensureSmoother();
      if (prefersReducedMotion()) return;

      const head = el.querySelector<HTMLElement>("[data-rise]")!;
      const split = SplitText.create(head, { type: "words,chars", mask: "chars" });
      gsap.from(split.chars, { yPercent: 110, duration: MENU_OPEN, stagger: 0.02, ease: PRIME, scrollTrigger: { trigger: head, start: "top 88%", ...ONCE } });
      gsap.from(el.querySelectorAll("[data-fade]"), { y: 10, autoAlpha: 0, duration: MENU_OPEN, ease: PRIME, scrollTrigger: { trigger: el, start: "top 75%", ...ONCE } });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="relative flex min-h-svh flex-col bg-paper px-[var(--m)] pb-[12vh] pt-[16vh] text-ink">
      {/* ---- the words, at the top ---- */}
      <div className={`${label} flex justify-between text-stone`}>
        <p data-fade>Act II · Scene 07 · Recent work</p>
        <p data-fade>
          {pad(PROJECTS.length)} projects · {PROJECTS[0].year}
        </p>
      </div>

      <div className="mt-[6vh] grid gap-y-8 md:grid-cols-5">
        <h2 data-rise className="text-[clamp(1.75rem,2.78vw,2.5rem)] font-medium leading-[1.02] tracking-[-0.045em] md:col-span-2">
          Recent work.
        </h2>
        <div className="grid gap-y-4 md:col-span-3 md:grid-cols-2 md:gap-x-[var(--col-pad)]">
          <Text>
            <p className="max-w-[40ch] text-[12px] leading-[1.5] tracking-[-0.01em] text-graphite indent-[2em]">
              Five projects, all real and all in use. A hospital that runs on software I built, a salon&rsquo;s website
              and the CRM behind it, a Pochampally silk house with its own store, and the studio I started.
            </p>
          </Text>
          <Text>
            <p className="max-w-[40ch] text-[12px] leading-[1.5] tracking-[-0.01em] text-graphite indent-[2em]">
              Each one designed and built by the same hands, and each one shown here as it looks on an iPad. Open a
              card for the whole story.
            </p>
          </Text>
        </div>
      </div>

      {/* ---- the work, as cards along the bottom ---- */}
      <div className="mt-auto pt-[8vh]">
        <ProjectCards />
      </div>
    </section>
  );
}
