// Tiny page-wide signals, as window events: the preloader finishing, and toasts.

const INTRO = "portfolio:intro";
let introDone = false;

/** the preloader calls this once its curtain has gone */
export function finishIntro() {
  introDone = true;
  window.dispatchEvent(new Event(INTRO));
}

/** runs `fn` once the preloader is gone (at once if it already has); returns an unsubscribe */
export function onIntro(fn: () => void) {
  if (introDone) {
    fn();
    return () => {};
  }
  const once = () => fn();
  window.addEventListener(INTRO, once, { once: true });
  return () => window.removeEventListener(INTRO, once);
}

const TOAST = "portfolio:toast";

export function toast(text: string) {
  window.dispatchEvent(new CustomEvent<string>(TOAST, { detail: text }));
}

export function onToast(fn: (text: string) => void) {
  const handler = (e: Event) => fn((e as CustomEvent<string>).detail);
  window.addEventListener(TOAST, handler);
  return () => window.removeEventListener(TOAST, handler);
}
