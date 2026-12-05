<<<<<<< HEAD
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
=======
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
>>>>>>> cef3ef6b7ec38e05c987a622da5f971e4e6dc161
