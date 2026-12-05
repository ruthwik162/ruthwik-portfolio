"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Duo, Index, Micro, Rule } from "@/components/bits";
import { gsap } from "@/lib/gsap";
import { FOCUS, PRINCIPLES, SKILLS } from "@/lib/me";
import { toast } from "@/lib/signals";
import { hook, label, pad, row, tag } from "@/lib/type";

/*
 * The rules, on white. The first rule is about quarter speed, so the section has a switch that puts
 * the whole page there: every GSAP timeline runs at 0.25x and CSS transitions stretch to match, until you
 * switch it back (a pill at the bottom of the screen does that too). Then focus, skills and the last line.
 */
export default function Rules() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    gsap.globalTimeline.timeScale(slow ? 0.25 : 1);
    document.documentElement.classList.toggle("quarter", slow);
    return () => {
      gsap.globalTimeline.timeScale(1);
      document.documentElement.classList.remove("quarter");
    };
  }, [slow]);

  const flip = () => {
    toast(slow ? "Back to full speed. Still feel right?" : "Quarter speed. Every move, four times slower.");
    setSlow(!slow);
  };

  return (
    <section className="bg-paper px-[var(--gutter)] pb-[16vh] pt-[16vh] text-ink">
      <div className="grid gap-y-8 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-6 md:col-start-2">
          <Index n="08">The code</Index>
          <Duo serif="Five rules" sans="I follow." indent="0.6em" tone="ink" className="mt-6" />
        </div>

        {/* the switch: One Prime's mark, at work */}
        <div data-reveal className="self-end md:col-span-3 md:col-start-10">
          <p className={`${hook} max-w-[24ch] text-graphite`}>Rule 01, tested live. Flip it and scroll around.</p>
          <button
            type="button"
            role="switch"
            aria-checked={slow}
            onClick={flip}
            data-cursor={slow ? "Faster" : "Slower"}
            className="group mt-4 inline-flex items-center gap-3"
          >
            <span className="relative inline-block h-[26px] w-[48px] rounded-full ring-1 ring-inset ring-ink">
              <span
                className={`absolute top-[5px] h-[16px] w-[16px] rounded-full bg-ink transition-[left,background-color] duration-700 ease-prime ${slow ? "left-[27px] bg-signal" : "left-[5px]"}`}
              />
            </span>
            <span className="text-[13px] tracking-[-0.01em]">{slow ? "0.25× · quarter speed" : "1× · full speed"}</span>
          </button>
        </div>
      </div>

      <ol className="mt-[10vh] md:grid md:grid-cols-12 md:gap-x-6">
        {PRINCIPLES.map((p, i) => (
          <li
            key={p}
            data-reveal
            className="group grid grid-cols-[2.5rem_1fr] items-baseline border-t border-ink/15 py-6 last:border-b md:col-span-10 md:col-start-2 md:grid-cols-10 md:gap-x-6 md:py-8"
          >
            <span className={`${label} text-stone md:col-span-1`}>{pad(i + 1)}</span>
            <p className={`${row} transition-[transform,color] duration-700 ease-prime group-hover:translate-x-3 group-hover:text-signal md:col-span-9`}>
              {p}
            </p>
          </li>
        ))}
      </ol>

      <Rule className="mt-[14vh]" />
      <div className="mt-8 grid gap-y-10 md:grid-cols-12 md:gap-x-6">
        <section data-reveal className="md:col-span-4 md:col-start-2">
          <p className={`${label} text-stone`}>Focus</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {FOCUS.map((f) => (
              <li key={f} className={`${tag} border-ink/20`}>
                {f}
              </li>
            ))}
          </ul>
        </section>
        {SKILLS.map((g, i) => (
          <section key={g.title} data-reveal className={`md:col-span-3 ${i === 0 ? "md:col-start-7" : "md:col-start-10"}`}>
            <p className={`${label} text-stone`}>{g.title}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {g.items.map((it) => (
                <li key={it} className={`${tag} border-ink/20`}>
                  {it}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Micro className="mt-[12vh] md:ml-[calc((100%-11*1.5rem)/12+1.5rem)]">Drawn by me. Built by me. Blame me.</Micro>

      {/* while the page is slowed, a way back from anywhere */}
      {/* only ever true after a click, so document exists */}
      {slow &&
        createPortal(
          <button
            type="button"
            onClick={flip}
            className="fixed bottom-5 left-[var(--gutter)] z-[96] inline-flex items-center gap-2 bg-signal px-3.5 py-2 text-[12px] tracking-[-0.01em] text-ink"
          >
            0.25× · Back to normal
          </button>,
          document.body,
        )}
    </section>
  );
}
