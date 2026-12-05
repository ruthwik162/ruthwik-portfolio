import { hook, label } from "@/lib/type";

/** a micro line: a "✦" and a few small uppercase words */
export function Micro({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p data-reveal className={`${hook} flex gap-2 ${className}`}>
      <span aria-hidden>✦</span>
      <span>{children}</span>
    </p>
  );
}

/** a hairline that draws itself in, with an optional "+" where the right column begins */
export function Rule({ plus = false, className = "" }: { plus?: boolean; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <span data-rule aria-hidden className="block h-px bg-current opacity-[0.14]" />
      {plus && (
        <span aria-hidden className="absolute left-[58%] top-1/2 -translate-x-1/2 -translate-y-1/2 text-[14px] leading-none">
          +
        </span>
      )}
    </div>
  );
}

/** a section's slate, "Scene 06 · The plan" */
export function Index({ n, children, className = "" }: { n: string; children: string; className?: string }) {
  return (
    <p data-reveal className={`${label} opacity-60 ${className}`}>
      Scene {n} · {children}
    </p>
  );
}

/** what shows behind an image until it has arrived */
export function Developing() {
  return (
    <span aria-hidden className={`${label} absolute inset-0 flex items-center justify-center text-stone`}>
      Developing…
    </span>
  );
}

/**
 * A heading in two voices: the first word(s) as an italic serif lead-in, in grey, the rest in PP Neue
 * Montreal Medium, in ink, one line each, sentence case and tightly tracked. Firms up out of goo, so both greys are solid colours
 * (the goo threshold erases translucent ones).
 */
export function Duo({
  serif,
  sans,
  className = "",
  indent = "0",
  tone = "ink",
}: {
  serif: string;
  sans: string;
  className?: string;
  /** how far the sans line steps in */
  indent?: string;
  tone?: "ink" | "paper";
}) {
  return (
    <h2
      data-goo="blocks"
      className={`text-[clamp(2.75rem,6.67vw,6.5rem)] font-medium leading-[0.88] tracking-[-0.055em] ${className}`}
    >
      <span className={`block font-serif text-[0.62em] font-normal italic leading-[1] tracking-[-0.02em] ${tone === "ink" ? "text-stone" : "text-[#8d8ca6]"}`}>{serif}</span>
      <span className="block" style={{ paddingLeft: indent }}>
        {sans}
      </span>
    </h2>
  );
}

/**
 * The five-column grid, drawn: a hairline at each column's edge, inside the page margins. Lay it in a
 * `relative` section; content goes in a `grid-cols-5` grid with the same margins (px-[var(--m)]) so it
 * sits on the lines. Phones draw two columns. The lines draw themselves down when `data-grid-lines` is
 * animated by the section (they start at scaleY 1 if nothing animates them).
 */
export function GridLines({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-y-0 inset-x-[var(--m)] ${className}`}>
      <div className="grid h-full grid-cols-2 md:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <span
            key={i}
            data-grid-line
            className={`block h-full origin-top border-l border-ink/[0.07] ${i >= 2 ? "hidden md:block" : ""} ${i === 4 ? "md:border-r" : i === 1 ? "border-r md:border-r-0" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
