"use client";

import Text from "@/components/Text";
import { Micro, Rule } from "@/components/bits";
import Compose from "@/components/Compose";
import { body, label, lead } from "@/lib/type";

/*
 * The question and its answer, on plain paper. A label row; the composition (italic lead-in, uppercase
 * lines, a boxed word, a selected line) across the left, a serif lead at the right; then under a hairline,
 * "It might be / the motion." behind a thin vertical rule, with what that means beside it.
 */
export default function Poster() {
  return (
    <section className="px-[var(--gutter)] pb-[18vh] pt-[18vh]">
      <div className="grid grid-cols-2 md:grid-cols-12 md:gap-x-6">
        <p data-reveal className={`${label} text-stone md:col-span-2`}>
          Act II · Scene 05
        </p>
        <p data-reveal className={`${label} justify-self-end text-stone md:col-span-3 md:col-start-10`}>
          The question
        </p>
      </div>

      <div className="mt-[8vh] grid gap-y-14 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-8 md:col-start-2">
          <Compose
            className="text-[clamp(2.5rem,5vw,4.75rem)]"
            lines={[
              { kind: "italic", text: "Ever wondered why" },
              { kind: "heavy", text: "people visit your" },
              { kind: "box", text: "website" },
              { kind: "select", text: "but never stay?", tag: "Text · 1 layer" },
            ]}
          />
        </div>
        <div className="md:col-span-3 md:col-start-10 md:self-end">
          <p data-reveal className={`${label} text-stone`}>The usual answer</p>
          <Text>
            <p className={`${lead} mt-4`}>
              It&rsquo;s rarely the colours. It&rsquo;s how the thing behaves: what moves, how fast, and whether it
              waits for you before it does.
            </p>
          </Text>
        </div>
      </div>

      <Rule className="mt-[16vh]" />
      <div className="mt-[10vh] grid gap-y-10 md:grid-cols-12 md:gap-x-6">
        <p data-reveal className={`${label} text-stone md:col-span-1`}>
          The twist
        </p>
        <div className="flex gap-[0.2em] text-[clamp(2.75rem,6.67vw,6.5rem)] md:col-span-6 md:col-start-2">
          <span data-rule-y aria-hidden className="mt-[0.1em] w-px shrink-0 bg-ink" />
          <Compose
            lines={[
              { kind: "italic", text: "It might be" },
              { kind: "heavy", text: "the motion." },
            ]}
          />
        </div>
        <div className="space-y-5 md:col-span-3 md:col-start-10 md:self-end">
          <Text>
            <p className={`${body} text-ink`}>
              Most sites are designed right and moved wrong. The layout is fine, the type is fine, and then a menu snaps
              open like a fridge door.
            </p>
          </Text>
          <Text>
            <p className={body}>
              Motion is the part nobody puts in the brief, and the part everybody feels. I spend more time on the 300
              milliseconds after a click than on most layouts. That&rsquo;s not a flex. It&rsquo;s the job.
            </p>
          </Text>
          <Micro className="pt-3">So that&rsquo;s what I fix.</Micro>
        </div>
      </div>
    </section>
  );
}
