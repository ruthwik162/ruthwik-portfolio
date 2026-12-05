"use client";

import { ScrollSmoother, ensureSmoother, useGSAP } from "@/lib/gsap";
import Cursor from "./Cursor";
import Micro from "./Micro";
import Nav from "./Nav";
import Preloader from "./Preloader";
import Toasts from "./Toasts";

/**
 * The frame every page sits in. Fixed things (preloader, cursor, nav, toasts) live outside the smoothed
 * layer: inside it, `position: fixed` would be fixed to a transformed box, not the screen.
 */
export default function Shell({ children }: { children: React.ReactNode }) {
  useGSAP(() => {
    ensureSmoother();
    return () => ScrollSmoother.get()?.kill();
  });

  return (
    <>
      <Preloader />
      <Cursor />
      <Nav />
      <Toasts />
      <Micro />
      <div id="smooth-wrapper">
        <div id="smooth-content">{children}</div>
      </div>
    </>
  );
}
