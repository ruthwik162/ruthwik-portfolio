"use client";

import Text from "@/components/Text";
import { Micro } from "@/components/bits";
import AboutGrid from "@/components/sections/AboutGrid";
import AboutStory from "@/components/sections/AboutStory";
import ServicesGrid from "@/components/sections/ServicesGrid";
import { label } from "@/lib/type";

/*
 * Who I am, in three beats: the About grid (three columns: who, the face, the work, then the services,
 * notes and contacts under them; AboutGrid); the story with its facts (AboutStory); the express services
 * as tiles over one photograph (ServicesGrid); then the interval,
 * which asks why a designer writes his own code and answers with the stepped "Close / enough / isn't."
 * (one letter left 2px out of line until you hover the heading).
 */
export default function About() {
  return (
    <>
      {/* ---- about: the stage, then the story and the facts ---- */}
      <AboutGrid />
      <AboutStory />
      <ServicesGrid />

      {/* ---- the interval: the cliffhanger, then the answer after the break ---- */}
      <section className="bg-paper px-[var(--gutter)] py-[20vh] text-ink">
        <div className={`${label} flex justify-between text-stone`}>
          <p data-reveal>Interval</p>
          <p data-reveal>After the break, the answer</p>
        </div>
        <p
          data-reveal
          className="mx-auto mt-[14vh] max-w-[22ch] text-center font-serif text-[clamp(1.75rem,2.78vw,2.5rem)] italic leading-[1.1] tracking-[-0.02em] text-stone"
        >
          So why would a designer end up writing his own code?
        </p>
        <div className="mt-[14vh] grid gap-y-8 md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-8 md:col-start-3">
            <h2
              data-goo="blocks"
              data-cursor="Fix it"
              className="group/why w-fit text-[clamp(3rem,7.5vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.06em]"
            >
              <span className="block font-serif text-[0.62em] font-normal italic leading-[1] tracking-[-0.02em] text-stone">
                Close
              </span>
              <span className="block pl-[1.2em]">
                enou
                {/* the one letter that is out of line, until you look at it */}
                <span className="inline-block translate-y-[0.04em] rotate-[4deg] transition-transform duration-700 ease-prime group-hover/why:translate-y-0 group-hover/why:rotate-0">
                  g
                </span>
                h
              </span>
              <span className="block pl-[2.4em]">isn&rsquo;t.</span>
            </h2>
            <Micro className="mt-8 text-graphite md:ml-[1.2em]">Ask Vinith how many times I rebuilt the page transition.</Micro>
          </div>
        </div>
        <div className="mt-[12vh] grid gap-y-8 md:grid-cols-12 md:gap-x-6">
          <Text>
            <p className="text-[12px] leading-[1.6] tracking-[-0.01em] text-graphite md:col-span-3 md:col-start-7">
              I didn&rsquo;t plan to do both. I designed things, handed them over, and watched them come back slightly
              wrong: a menu that opened too fast, spacing that drifted 2px, a shadow that looked cheap. So I learned to
              build them myself.
            </p>
          </Text>
          <Text>
            <p className="text-[12px] leading-[1.6] tracking-[-0.01em] text-graphite md:col-span-3 md:col-start-10">
              Now nothing gets handed over. What you approve on the call is what goes live, because the same person made
              both. That letter up there was 2px off, by the way. Hover it.
            </p>
          </Text>
        </div>
      </section>
    </>
  );
}
