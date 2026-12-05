"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/manage/cn";
import { gsap, PRIME, prefersReducedMotion } from "@/lib/manage/motion";

export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, children, ...props }, forwardedRef) => {
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
  const initializedRef = React.useRef(false);

  React.useImperativeHandle(forwardedRef, () => listRef.current as HTMLDivElement);

  const syncIndicator = React.useCallback((animate: boolean) => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;

    const activeTrigger = list.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
    if (!activeTrigger) {
      gsap.set(indicator, { opacity: 0 });
      return;
    }

    const targetX = activeTrigger.offsetLeft;
    const targetW = activeTrigger.offsetWidth;

    if (!animate || !initializedRef.current || prefersReducedMotion()) {
      gsap.set(indicator, { x: targetX, width: targetW, opacity: 1 });
      initializedRef.current = true;
      return;
    }

    gsap.to(indicator, {
      x: targetX,
      width: targetW,
      opacity: 1,
      duration: 0.42,
      ease: PRIME,
      overwrite: "auto",
    });
  }, []);

  React.useLayoutEffect(() => {
    syncIndicator(false);
  }, [syncIndicator, children]);

  React.useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const mo = new MutationObserver(() => syncIndicator(true));
    mo.observe(list, {
      attributes: true,
      attributeFilter: ["data-state"],
      subtree: true,
    });

    const ro = new ResizeObserver(() => syncIndicator(false));
    ro.observe(list);

    return () => {
      mo.disconnect();
      ro.disconnect();
    };
  }, [syncIndicator]);

  return (
    <TabsPrimitive.List
      ref={listRef}
      className={cn(
        "relative inline-flex items-center gap-0.5 rounded-full border border-black/[0.08] bg-white p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.03),0_2px_8px_-4px_rgba(0,0,0,0.05)] overflow-x-auto max-w-full",
        className
      )}
      {...props}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] bottom-[3px] left-0 rounded-full bg-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] opacity-0"
      />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "relative z-10 h-[26px] inline-flex items-center gap-1.5 rounded-full px-3 text-[12px] font-medium text-[#6E6E73] whitespace-nowrap transition-colors duration-200 cursor-pointer select-none hover:text-[#1D1D1F] data-[state=active]:text-white",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content ref={ref} className={cn("mt-4 focus:outline-none", className)} {...props} />
));
TabsContent.displayName = "TabsContent";
