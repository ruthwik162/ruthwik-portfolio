import Link from "next/link";
import { ArrowIcon } from "@/components/ArrowIcon";
import { hook, label } from "@/lib/type";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col justify-between bg-paper px-[var(--gutter)] pb-[var(--gutter)] pt-[calc(var(--nav-h)+12px)]">
      <p className={`${label} text-stone`}>[ 404 ] Nothing here</p>
      <div>
        <p className="text-[clamp(6rem,26vw,24rem)] font-normal leading-[0.8] tracking-[-0.07em]">404</p>
        <p className="mt-6 max-w-[22ch] font-serif text-[clamp(1.5rem,2.6vw,2.5rem)] leading-[1.05] tracking-[-0.02em]">
          This page doesn&rsquo;t exist. Not everything I start ships either.
        </p>
      </div>
      <Link
        href="/"
        data-cursor="Home"
        className={`${hook} group inline-flex w-fit items-center gap-2 bg-ink px-3.5 py-2 text-paper`}
      >
        <span>Take me home</span>
        <ArrowIcon direction="right" />
      </Link>
    </main>
  );
}
