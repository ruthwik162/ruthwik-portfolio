// The type scale, measured from krishnajayanth.com at 1440px wide and set in vw so it holds its proportions.
// Headings are PP Neue Montreal Medium in sentence case (a capital, then lower case), tightly tracked; the
// serif carries the lead and the italic lead-in of a heading; 13px body; 10–11px uppercase labels.

/** a corner label: 10–11px uppercase */
export const label = "text-[10px] uppercase leading-[1.012] tracking-[-0.005em] md:text-[12px]";
/** a small uppercase line that hooks the reader, a touch heavier than a label */
export const hook = "text-[11px] font-medium uppercase leading-[1.35] tracking-[-0.005em] md:text-[12px]";
/** the name in the hero: 108px at 1440 */
export const display = "text-[clamp(3rem,7.5vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.06em]";
/** section headings: 96px at 1440 */
export const heading = "text-[clamp(2.75rem,6.67vw,6.5rem)] font-medium leading-[0.88] tracking-[-0.055em]";
/** smaller headings: 62px at 1440 */
export const subheading = "text-[clamp(2.25rem,4.3vw,4.25rem)] font-medium leading-[0.9] tracking-[-0.05em]";
/** a list row's title: 30px at 1440 */
export const row = "text-[clamp(1.375rem,2.1vw,1.875rem)] font-medium leading-[1.05] tracking-[-0.04em]";
/** a card or step title: 19px */
export const title = "text-[17px] font-medium leading-[1.2] tracking-[-0.03em] md:text-[19px]";
/** the About section's headings: 40px at 1440 */
export const h40 = "text-[clamp(1.75rem,2.78vw,2.5rem)] font-medium leading-[1.02] tracking-[-0.045em]";
/** the About section's body: 12px */
export const body12 = "text-[12px] leading-[1.55] tracking-[-0.01em] text-graphite";
/** the lead: 24px serif */
export const lead = "font-serif text-[clamp(1.25rem,1.67vw,1.5rem)] leading-[1.25] tracking-[-0.01em]";
/** body copy: 13px */
export const body = "text-[13px] leading-[1.6] tracking-[-0.01em] text-graphite";
/** a statement: 24–32px sans, for a single strong paragraph */
export const statement = "text-[clamp(1.5rem,2.2vw,2rem)] font-normal leading-[1.1] tracking-[-0.03em]";
/** a slim bordered button: 12px */
export const pill =
  "group inline-flex h-[34px] items-center gap-2 border px-4 text-[12px] font-normal leading-none tracking-[-0.01em] transition-colors duration-500 ease-prime";
/** a slim tag */
export const tag = "border px-2 py-[3px] text-[11px] uppercase leading-[1.3] tracking-[-0.005em]";
/** where the second of twelve columns starts, for lines that sit on the grid without one */
export const col2 = "md:ml-[calc((100%-11*1.5rem)/12+1.5rem)]";

export const pad = (n: number) => String(n).padStart(2, "0");
