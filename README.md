# M. Nagaruthwik · portfolio

One page, after the One Prime /about page and founder drawer: preloader with a Bayer dither rise, goo
headings, the portrait in strips, a pinned process, a work index with a following preview, a
quarter-speed switch for the whole page, time zones against Hyderabad, and a form that writes the email.

```bash
npm install
npm run dev -- -p 3002
```

## Before it goes live

- `src/lib/me.ts`: your real email (it still uses the studio placeholder) and your profile links (`#`).
- `portfolio-copy.md`: every line marked **(check)** is a guess about you. The "Why" story in
  `src/components/sections/About.tsx` is one of them.
- `src/app/layout.tsx`: add an Open Graph image once there is one.

## Where things are

- `src/lib/me.ts`: every fact and line of copy that repeats (work, steps, rules, skills, places)
- `src/components/sections/*`: one file per section, top to bottom in `components/Portfolio.tsx`
- `src/components/shell/*`: preloader, cursor, nav, toasts, and the small things (tab title, idle nudge, console note)
- `src/lib/gsap.ts`, `src/lib/goo.ts`: the curves and the goo heading, carried over from One Prime
