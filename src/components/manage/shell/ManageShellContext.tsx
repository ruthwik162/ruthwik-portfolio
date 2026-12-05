"use client";

import * as React from "react";
import { resolveManageHref } from "@/lib/manage/host";

export interface RightPanelContextData {
  title: string;
  subtitle?: string;
  facts?: Array<{ label: string; value: string }>;
  comments?: Array<{ id: string; authorName: string; body: string; createdAt: string }>;
  activity?: Array<{ id: string; summary: string; createdAt: string }>;
}

interface ManageShellContextValue {
  isSubdomain: boolean;
  portfolioUrl: string;
  href: (managePath: string) => string;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean) => void;
  toggleSidebar: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (value: boolean) => void;
  rightPanelOpen: boolean;
  setRightPanelOpen: (value: boolean) => void;
  toggleRightPanel: () => void;
  commandOpen: boolean;
  setCommandOpen: (value: boolean) => void;
  rightPanelOverride: RightPanelContextData | null;
  setRightPanelOverride: (data: RightPanelContextData | null) => void;
  viewSwitcherSlot: HTMLDivElement | null;
  setViewSwitcherSlot: (el: HTMLDivElement | null) => void;
  mainScrollEl: HTMLElement | null;
  setMainScrollEl: (el: HTMLElement | null) => void;
  registerScrollTo: (fn: (target: string | HTMLElement, offset?: number) => void) => void;
  scrollToTarget: (target: string | HTMLElement, offset?: number) => void;
}

const ManageShellContext = React.createContext<ManageShellContextValue | null>(null);

const SIDEBAR_STORAGE_KEY = "manage:sidebar-collapsed";
const RIGHT_PANEL_STORAGE_KEY = "manage:inspector-open";
const STORAGE_CHANGE_EVENT = "manage:shell-storage-change";

function subscribeShellStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getRightPanelSnapshot(): boolean {
  try {
    return window.localStorage.getItem(RIGHT_PANEL_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function writeStorageFlag(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, String(value));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage access errors
  }
}

export function ManageShellProvider({
  isSubdomain,
  portfolioUrl,
  children,
}: {
  isSubdomain: boolean;
  portfolioUrl: string;
  children: React.ReactNode;
}) {
  const sidebarCollapsed = React.useSyncExternalStore(
    subscribeShellStorage,
    getSidebarSnapshot,
    () => false
  );

  const rightPanelOpen = React.useSyncExternalStore(
    subscribeShellStorage,
    getRightPanelSnapshot,
    () => false
  );

  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [rightPanelOverride, setRightPanelOverride] =
    React.useState<RightPanelContextData | null>(null);
  const [viewSwitcherSlot, setViewSwitcherSlot] = React.useState<HTMLDivElement | null>(null);
  const [mainScrollEl, setMainScrollEl] = React.useState<HTMLElement | null>(null);
  const scrollToRef = React.useRef<(target: string | HTMLElement, offset?: number) => void>(
    (target) => {
      const el =
        typeof target === "string"
          ? document.querySelector<HTMLElement>(target)
          : target;
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  );

  const registerScrollTo = React.useCallback(
    (fn: (target: string | HTMLElement, offset?: number) => void) => {
      scrollToRef.current = fn;
    },
    []
  );

  const scrollToTarget = React.useCallback(
    (target: string | HTMLElement, offset = -16) => {
      scrollToRef.current(target, offset);
    },
    []
  );

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setSidebarCollapsed = React.useCallback((value: boolean) => {
    writeStorageFlag(SIDEBAR_STORAGE_KEY, value);
  }, []);

  const toggleSidebar = React.useCallback(() => {
    writeStorageFlag(SIDEBAR_STORAGE_KEY, !sidebarCollapsed);
  }, [sidebarCollapsed]);

  const setRightPanelOpen = React.useCallback((value: boolean) => {
    writeStorageFlag(RIGHT_PANEL_STORAGE_KEY, value);
  }, []);

  const toggleRightPanel = React.useCallback(() => {
    writeStorageFlag(RIGHT_PANEL_STORAGE_KEY, !rightPanelOpen);
  }, [rightPanelOpen]);

  const href = React.useCallback(
    (managePath: string) => resolveManageHref(managePath, isSubdomain),
    [isSubdomain]
  );

  const value = React.useMemo<ManageShellContextValue>(
    () => ({
      isSubdomain,
      portfolioUrl,
      href,
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleSidebar,
      mobileNavOpen,
      setMobileNavOpen,
      rightPanelOpen,
      setRightPanelOpen,
      toggleRightPanel,
      commandOpen,
      setCommandOpen,
      rightPanelOverride,
      setRightPanelOverride,
      viewSwitcherSlot,
      setViewSwitcherSlot,
      mainScrollEl,
      setMainScrollEl,
      registerScrollTo,
      scrollToTarget,
    }),
    [
      isSubdomain,
      portfolioUrl,
      href,
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleSidebar,
      mobileNavOpen,
      rightPanelOpen,
      setRightPanelOpen,
      toggleRightPanel,
      commandOpen,
      rightPanelOverride,
      viewSwitcherSlot,
      mainScrollEl,
      registerScrollTo,
      scrollToTarget,
    ]
  );

  return <ManageShellContext.Provider value={value}>{children}</ManageShellContext.Provider>;
}

export function useManageShell() {
  const ctx = React.useContext(ManageShellContext);
  if (!ctx) {
    throw new Error("useManageShell must be used inside ManageShellProvider");
  }
  return ctx;
}
