"use client";

import { useEffect, useLayoutEffect, useState, type ComponentProps } from "react";
import Text from "./Text";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * true once the preloader has opened up (it dispatches "oneprime:preloader-exit").
 * If there is no preloader on screen (route change, already finished) it is true immediately.
 */
export function usePreloaderDone() {
  const [ready, setReady] = useState(false);

  useIso(() => {
    if (!document.querySelector("[data-preloader]")) {
      setReady(true);
      return;
    }
    const on = () => setReady(true);
    window.addEventListener("oneprime:preloader-exit", on, { once: true });
    const failsafe = window.setTimeout(on, 8000); // never leave the text hidden
    return () => {
      window.removeEventListener("oneprime:preloader-exit", on);
      window.clearTimeout(failsafe);
    };
  }, []);

  return ready;
}

/**
 * Drop-in replacement for <Text>. It keeps the layout in place (invisible copy) while
 * the preloader is running, then mounts the real <Text> so its entrance animation
 * plays fresh, exactly when the preloader reveals the site.
 * `display: contents` keeps your grid placement (md:col-start-*) untouched.
 */
export default function GatedText(props: ComponentProps<typeof Text>) {
  const ready = usePreloaderDone();
  return (
    <div
      key={ready ? "live" : "ghost"}
      className={ready ? "contents" : "contents invisible"}
      aria-hidden={ready ? undefined : true}
    >
      <Text {...props} />
    </div>
  );
}