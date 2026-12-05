"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Users, Kanban, FileText, MoreHorizontal, X } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import type { ManageShellData } from "@/lib/manage/shell-data";
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  PRIME,
  PRIME_DURATION,
  MENU_EASE,
  createManageLenis,
  prefersReducedMotion,
  type Lenis,
} from "@/lib/manage/motion";
import { ManagePortalProvider } from "@/components/manage/ui/PortalContainer";
import { ManageShellProvider, useManageShell } from "./ManageShellContext";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { RightPanel } from "./RightPanel";
import { CommandPalette } from "./CommandPalette";

interface ManageShellProps {
  ownerName: string;
  ownerEmail: string;
  isSubdomain: boolean;
  portfolioUrl: string;
  shellData: ManageShellData;
  children: React.ReactNode;
}

function MobileBottomTabs() {
  const pathname = usePathname();
  const { setMobileNavOpen, href } = useManageShell();

  const tabs = [
    { label: "Overview", path: "/manage", icon: LayoutGrid },
    { label: "Clients", path: "/manage/clients", icon: Users },
    { label: "Workflow", path: "/manage/workflow", icon: Kanban },
    { label: "Invoices", path: "/manage/invoices", icon: FileText },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden h-13 shrink-0 border-t border-[#EDEDEA] bg-white px-2 flex items-center justify-around"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const target = href(tab.path);
        const active =
          tab.path === "/manage"
            ? pathname === "/" || pathname === "/manage"
            : pathname === target ||
              pathname.startsWith(`${target}/`) ||
              pathname === tab.path ||
              pathname.startsWith(`${tab.path}/`);
        return (
          <Link
            key={tab.path}
            href={target}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-[8px] text-[11px]",
              active ? "text-[#252525] font-medium" : "text-[#9A9A96]"
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        className="flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-[8px] text-[11px] text-[#9A9A96] cursor-pointer"
      >
        <MoreHorizontal className="h-4 w-4" />
        <span>More</span>
      </button>
    </nav>
  );
}

function ManageShellInner({
  ownerName,
  ownerEmail,
  shellData,
  children,
}: ManageShellProps) {
  const pathname = usePathname();
  const { mobileNavOpen, setMobileNavOpen, registerScrollTo, setMainScrollEl } =
    useManageShell();
  const wrapperRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const routeViewRef = React.useRef<HTMLDivElement | null>(null);
  const mobileDrawerRef = React.useRef<HTMLDivElement | null>(null);
  const lenisRef = React.useRef<Lenis | null>(null);
  const lastPathnameRef = React.useRef<string>(pathname);

  const attachWrapperRef = React.useCallback(
    (node: HTMLElement | null) => {
      wrapperRef.current = node;
      setMainScrollEl(node);
    },
    [setMainScrollEl]
  );

  React.useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    if (prefersReducedMotion()) {
      registerScrollTo((target) => {
        const el =
          typeof target === "string" ? wrapper.querySelector<HTMLElement>(target) : target;
        el?.scrollIntoView({ behavior: "auto", block: "start" });
      });
      return;
    }

    const lenis = createManageLenis(wrapper, content);
    lenisRef.current = lenis;

    ScrollTrigger.defaults({ scroller: wrapper });
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    registerScrollTo((target, offset = -18) => {
      lenis.scrollTo(target, { offset, duration: 0.9 });
    });

    return () => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [registerScrollTo]);

  React.useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
      lenis.resize();
      ScrollTrigger.refresh();
    } else if (wrapperRef.current) {
      wrapperRef.current.scrollTop = 0;
    }
  }, [pathname]);

  useGSAP(
    () => {
      if (lastPathnameRef.current === pathname) return;
      lastPathnameRef.current = pathname;
      if (prefersReducedMotion() || !routeViewRef.current) return;
      gsap.fromTo(
        routeViewRef.current,
        { opacity: 0.65, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: PRIME_DURATION,
          ease: PRIME,
          clearProps: "transform",
        }
      );
    },
    { dependencies: [pathname] }
  );

  useGSAP(
    () => {
      if (!mobileNavOpen || prefersReducedMotion() || !mobileDrawerRef.current) return;
      gsap.fromTo(
        mobileDrawerRef.current,
        { x: -24, opacity: 0.4 },
        { x: 0, opacity: 1, duration: 0.45, ease: MENU_EASE, clearProps: "transform" }
      );
    },
    { dependencies: [mobileNavOpen] }
  );

  return (
    <div className="h-dvh w-full bg-[#EFEFF2] md:p-2.5 flex overflow-hidden">
      {/* Desktop Floating Sidebar Rail */}
      <div className="hidden md:flex h-full shrink-0 md:mr-2.5">
        <Sidebar
          ownerName={ownerName}
          ownerEmail={ownerEmail}
          activeProjects={shellData.activeProjects}
          unreadInboxCount={shellData.unreadInboxCount}
          overdueInvoiceCount={shellData.overdueInvoiceCount}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen ? (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1D1D1F]/25 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={mobileDrawerRef}
            className="relative z-10 h-full w-[232px] p-2 bg-[#EFEFF2] flex flex-col shadow-[0_20px_60px_-15px_rgba(9,26,52,0.28)]"
          >
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3.5 top-3.5 z-20 h-7 w-7 rounded-[8px] flex items-center justify-center text-[#6E6E73] hover:bg-black/[0.06]"
            >
              <X className="h-4 w-4" />
            </button>
            <Sidebar
              ownerName={ownerName}
              ownerEmail={ownerEmail}
              activeProjects={shellData.activeProjects}
              unreadInboxCount={shellData.unreadInboxCount}
              overdueInvoiceCount={shellData.overdueInvoiceCount}
            />
          </div>
        </div>
      ) : null}

      {/* Center Elevated Rounded App Shell */}
      <div className="relative flex-1 min-w-0 h-full flex flex-col bg-white rounded-none md:rounded-[22px] md:border md:border-black/[0.08] md:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_50px_-18px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.98)] overflow-hidden transition-[border-radius,box-shadow] duration-500">
        <TopBar
          unreadInboxCount={shellData.unreadInboxCount}
          notifications={shellData.notifications}
          activeProjectsCount={shellData.activeProjects.length}
        />
        <main
          ref={attachWrapperRef}
          className="flex-1 min-h-0 overflow-y-auto px-5 py-5 md:px-8 md:py-7"
        >
          <div ref={contentRef} className="w-full">
            <div ref={routeViewRef}>{children}</div>
          </div>
        </main>

        <MobileBottomTabs />
      </div>

      {/* Smooth Contextual Right Inspector Sheet */}
      <RightPanel
        recentActivity={shellData.recentActivity}
        dbConnected={shellData.dbConnected}
      />

      <CommandPalette entities={shellData.commandEntities} />
    </div>
  );
}

export function ManageShell(props: ManageShellProps) {
  const [portalEl, setPortalEl] = React.useState<HTMLDivElement | null>(null);

  return (
    <div ref={setPortalEl} className="manage h-dvh w-full overflow-hidden">
      <ManagePortalProvider container={portalEl}>
        <ManageShellProvider
          isSubdomain={props.isSubdomain}
          portfolioUrl={props.portfolioUrl}
        >
          <ManageShellInner {...props} />
        </ManageShellProvider>
      </ManagePortalProvider>
    </div>
  );
}
