"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutGrid,
  Inbox,
  Users,
  Briefcase,
  Kanban,
  CalendarDays,
  FileText,
  CreditCard,
  Receipt,
  FolderOpen,
  Layers,
  BarChart3,
  Settings,
  Search,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpLeft,
  LogOut,
} from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import {
  gsap,
  useGSAP,
  PRIME,
  PRIME_DURATION,
  MENU_EASE,
  MASK_EASE,
  ScrollTrigger,
  prefersReducedMotion,
} from "@/lib/manage/motion";
import type { ShellProjectNode } from "@/lib/manage/shell-data";
import { StatusChip } from "@/components/manage/ui/StatusChip";
import { useManageShell } from "./ManageShellContext";

interface SidebarProps {
  ownerName: string;
  ownerEmail: string;
  activeProjects: ShellProjectNode[];
  unreadInboxCount: number;
  overdueInvoiceCount: number;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeTone?: "peach" | "rose" | "mint" | "neutral";
}

export function Sidebar({
  ownerName,
  ownerEmail,
  activeProjects,
  unreadInboxCount,
  overdueInvoiceCount,
}: SidebarProps) {
  const pathname = usePathname();
  const {
    isSubdomain,
    portfolioUrl,
    href,
    sidebarCollapsed,
    toggleSidebar,
    setCommandOpen,
    setMobileNavOpen,
  } = useManageShell();

  const [projectsExpanded, setProjectsExpanded] = React.useState(true);
  const asideRef = React.useRef<HTMLElement | null>(null);
  const treeRef = React.useRef<HTMLDivElement | null>(null);
  const collapseMountedRef = React.useRef(false);
  const routeMountedRef = React.useRef(false);

  // Staggered nav entrance using studio MENU_EASE
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-nav-item]", {
        x: -8,
        opacity: 0,
        duration: 0.48,
        stagger: 0.02,
        ease: MENU_EASE,
        clearProps: "transform",
      });
    },
    { scope: asideRef }
  );

  // Compact sidebar width collapse/expand using studio PRIME easing
  useGSAP(
    () => {
      if (!asideRef.current) return;
      if (!collapseMountedRef.current) {
        collapseMountedRef.current = true;
        return;
      }
      if (prefersReducedMotion()) return;
      gsap.to(asideRef.current, {
        width: sidebarCollapsed ? 56 : 214,
        duration: PRIME_DURATION,
        ease: PRIME,
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { dependencies: [sidebarCollapsed] }
  );

  // Active nav indicator settle transition on route change using PRIME easing
  useGSAP(
    () => {
      if (!routeMountedRef.current) {
        routeMountedRef.current = true;
        return;
      }
      if (prefersReducedMotion() || !asideRef.current) return;
      const activeEl = asideRef.current.querySelector<HTMLElement>('[data-nav-active="true"]');
      if (activeEl) {
        gsap.fromTo(
          activeEl,
          { x: -4, opacity: 0.72 },
          { x: 0, opacity: 1, duration: 0.42, ease: PRIME, clearProps: "transform" }
        );
      }
    },
    { scope: asideRef, dependencies: [pathname] }
  );

  const handleToggleProjects = () => {
    setProjectsExpanded((prev) => {
      const next = !prev;
      if (next && !prefersReducedMotion()) {
        requestAnimationFrame(() => {
          if (treeRef.current) {
            gsap.fromTo(
              treeRef.current,
              { opacity: 0, y: -6 },
              { opacity: 1, y: 0, duration: 0.36, ease: MASK_EASE, clearProps: "transform" }
            );
          }
        });
      }
      return next;
    });
  };

  const isActive = (managePath: string) => {
    const resolved = href(managePath);
    if (managePath === "/manage") {
      return pathname === "/manage" || pathname === "/";
    }
    return (
      pathname === resolved ||
      pathname.startsWith(`${resolved}/`) ||
      pathname === managePath ||
      pathname.startsWith(`${managePath}/`)
    );
  };

  const primaryItems: NavItem[] = [
    { label: "Overview", href: "/manage", icon: LayoutGrid },
    {
      label: "Inbox",
      href: "/manage/inbox",
      icon: Inbox,
      badge: unreadInboxCount > 0 ? unreadInboxCount : undefined,
      badgeTone: "peach",
    },
  ];

  const workAfterProjects: NavItem[] = [
    { label: "Workflow", href: "/manage/workflow", icon: Kanban },
    { label: "Calendar", href: "/manage/calendar", icon: CalendarDays },
  ];

  const moneyItems: NavItem[] = [
    {
      label: "Invoices",
      href: "/manage/invoices",
      icon: FileText,
      badge: overdueInvoiceCount > 0 ? overdueInvoiceCount : undefined,
      badgeTone: "rose",
    },
    { label: "Payments", href: "/manage/payments", icon: CreditCard },
    { label: "Expenses", href: "/manage/expenses", icon: Receipt },
  ];

  const libraryItems: NavItem[] = [
    { label: "Files", href: "/manage/files", icon: FolderOpen },
    { label: "Templates", href: "/manage/templates", icon: Layers },
    { label: "Reports", href: "/manage/reports", icon: BarChart3 },
  ];

  const renderNavLink = (item: NavItem) => {
    const active = isActive(item.href);
    const targetHref = href(item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={targetHref}
        data-nav-item
        data-nav-active={active ? "true" : undefined}
        onClick={() => setMobileNavOpen(false)}
        title={sidebarCollapsed ? item.label : undefined}
        className={cn(
          "group h-7 flex items-center justify-between rounded-[8px] px-2 text-[12.5px] transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]",
          sidebarCollapsed && "justify-center px-0",
          active
            ? "bg-[#F4F4F6] text-[#252525] font-medium shadow-[inset_0_0_0_1px_rgba(37,37,37,0.06)]"
            : "text-[#6B6B68] hover:bg-[#F7F7F8] hover:text-[#252525]"
        )}
      >
        <span className={cn("flex items-center gap-2 min-w-0", sidebarCollapsed && "gap-0")}>
          <Icon
            className={cn(
              "h-3.5 w-3.5 shrink-0 transition-colors duration-200",
              active ? "text-[#16A34A]" : "text-[#7A7A76] group-hover:text-[#252525]"
            )}
          />
          {!sidebarCollapsed ? <span className="truncate">{item.label}</span> : null}
        </span>
        {!sidebarCollapsed && item.badge !== undefined ? (
          <StatusChip tone={item.badgeTone ?? "neutral"}>{item.badge}</StatusChip>
        ) : null}
      </Link>
    );
  };

  const initials = ownerName
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside
      ref={asideRef}
      className={cn(
        "h-full bg-transparent flex flex-col justify-between shrink-0 overflow-hidden select-none",
        sidebarCollapsed ? "w-[56px]" : "w-[214px]"
      )}
    >
      {/* Compact Top Header + Search */}
      <div className="px-1 pt-1.5 pb-2 space-y-2">
        <div
          className={cn(
            "flex items-center justify-between gap-1 px-1",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          {!sidebarCollapsed ? (
            <Link
              href={href("/manage")}
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-2 min-w-0"
            >
              <span className="h-6 w-6 rounded-full bg-[#252525] text-white flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.18)]">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M12 3.5V20.5M3.5 12H20.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
              <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-[#252525] truncate">
                Manage
              </span>
            </Link>
          ) : null}

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="h-6 w-6 rounded-[7px] flex items-center justify-center text-[#6B6B68] hover:bg-white/80 hover:text-[#252525] transition-colors duration-150 cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftClose className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Compact Cmd+K Search trigger */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          title="Search workspace (⌘K)"
          className={cn(
            "w-full h-7 rounded-[9px] border border-black/[0.06] bg-white px-2 flex items-center justify-between text-[12px] text-[#9A9A96] shadow-[0_1px_2px_rgba(37,37,37,0.03)] hover:border-black/[0.12] hover:text-[#6B6B68] transition-colors duration-150 cursor-pointer",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <span className="flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5 shrink-0" />
            {!sidebarCollapsed ? <span>Search</span> : null}
          </span>
          {!sidebarCollapsed ? (
            <kbd className="rounded-[4px] border border-[#EDEDEA] bg-[#F5F5F3] px-1 py-0.5 text-[9.5px] font-medium text-[#6B6B68] leading-none">
              ⌘K
            </kbd>
          ) : null}
        </button>
      </div>

      {/* Compact Floating Nav List Card */}
      <div className="min-h-0 flex-1 overflow-y-auto px-0.5 py-0.5">
        <div className="rounded-[14px] bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03),0_8px_20px_-14px_rgba(0,0,0,0.07)] p-1.5 space-y-1.5">
          {/* Primary */}
          <nav aria-label="Primary workspace navigation" className="space-y-0.5">
            {primaryItems.map(renderNavLink)}
          </nav>

          {/* WORK Group */}
          <div className="space-y-0.5 pt-0.5">
            {!sidebarCollapsed ? (
              <p className="px-2 pb-0.5 text-[10px] font-medium tracking-[0.04em] text-[#9A9A96] uppercase">
                Work
              </p>
            ) : null}

            {renderNavLink({ label: "Clients", href: "/manage/clients", icon: Users })}

            {/* Expandable Projects tree */}
            <div data-nav-item>
              <div
                data-nav-active={
                  pathname === "/manage/projects" || (isSubdomain && pathname === "/projects")
                    ? "true"
                    : undefined
                }
                className={cn(
                  "group h-7 flex items-center justify-between rounded-[8px] px-2 text-[12.5px] transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]",
                  sidebarCollapsed && "justify-center px-0",
                  pathname === "/manage/projects" || (isSubdomain && pathname === "/projects")
                    ? "bg-[#F4F4F6] text-[#252525] font-medium shadow-[inset_0_0_0_1px_rgba(37,37,37,0.06)]"
                    : "text-[#6B6B68] hover:bg-[#F7F7F8] hover:text-[#252525]"
                )}
              >
                <Link
                  href={href("/manage/projects")}
                  onClick={() => setMobileNavOpen(false)}
                  title={sidebarCollapsed ? "Projects" : undefined}
                  className={cn(
                    "flex items-center gap-2 min-w-0",
                    !sidebarCollapsed && "flex-1"
                  )}
                >
                  <Briefcase
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 transition-colors duration-200",
                      pathname === "/manage/projects" || (isSubdomain && pathname === "/projects")
                        ? "text-[#16A34A]"
                        : "text-[#7A7A76] group-hover:text-[#252525]"
                    )}
                  />
                  {!sidebarCollapsed ? <span className="truncate">Projects</span> : null}
                </Link>
                {!sidebarCollapsed ? (
                  <button
                    type="button"
                    onClick={handleToggleProjects}
                    aria-label={projectsExpanded ? "Collapse projects tree" : "Expand projects tree"}
                    className="h-4.5 w-4.5 rounded-[5px] flex items-center justify-center text-[#9A9A96] hover:text-[#252525] cursor-pointer"
                  >
                    {projectsExpanded ? (
                      <ChevronDown className="h-3 w-3" />
                    ) : (
                      <ChevronRight className="h-3 w-3" />
                    )}
                  </button>
                ) : null}
              </div>

              {!sidebarCollapsed && projectsExpanded && activeProjects.length > 0 ? (
                <div ref={treeRef} className="manage-tree-rail pl-5 pr-0.5 pt-0.5 space-y-0.5">
                  {activeProjects.map((project) => {
                    const projectHref = href(`/manage/projects/${project.id}`);
                    const projectActive =
                      pathname === projectHref || pathname === `/manage/projects/${project.id}`;
                    return (
                      <Link
                        key={project.id}
                        href={projectHref}
                        data-nav-active={projectActive ? "true" : undefined}
                        onClick={() => setMobileNavOpen(false)}
                        className={cn(
                          "manage-tree-branch h-[26px] flex items-center justify-between gap-1.5 rounded-[7px] px-2 text-[11.5px] transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]",
                          projectActive
                            ? "bg-[#F4F4F6] text-[#252525] font-medium shadow-[inset_0_0_0_1px_rgba(37,37,37,0.06)]"
                            : "text-[#6B6B68] hover:bg-[#F7F7F8] hover:text-[#252525]"
                        )}
                      >
                        <span className="truncate">{project.name}</span>
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: project.color || "#252525" }}
                          title={project.stage}
                        />
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {workAfterProjects.map(renderNavLink)}
          </div>

          {/* MONEY Group */}
          <div className="space-y-0.5 pt-0.5">
            {!sidebarCollapsed ? (
              <p className="px-2 pb-0.5 text-[10px] font-medium tracking-[0.04em] text-[#9A9A96] uppercase">
                Money
              </p>
            ) : null}
            {moneyItems.map(renderNavLink)}
          </div>

          {/* LIBRARY Group */}
          <div className="space-y-0.5 pt-0.5">
            {!sidebarCollapsed ? (
              <p className="px-2 pb-0.5 text-[10px] font-medium tracking-[0.04em] text-[#9A9A96] uppercase">
                Library
              </p>
            ) : null}
            {libraryItems.map(renderNavLink)}
          </div>

          {/* Settings row inside nav card */}
          <div className="pt-1 border-t border-black/[0.05]">
            {renderNavLink({ label: "Settings", href: "/manage/settings", icon: Settings })}
          </div>
        </div>
      </div>

      {/* Compact Bottom Footer */}
      <div className="px-0.5 pt-1.5 pb-0.5 space-y-1">
        <a
          href={portfolioUrl}
          title={sidebarCollapsed ? "Back to portfolio" : undefined}
          className={cn(
            "h-7 flex items-center gap-2 rounded-[8px] px-2 text-[11.5px] text-[#6B6B68] hover:bg-white/75 hover:text-[#252525] transition-colors duration-150",
            sidebarCollapsed && "justify-center px-0"
          )}
        >
          <ArrowUpLeft className="h-3.5 w-3.5 shrink-0" />
          {!sidebarCollapsed ? <span className="truncate">Back to portfolio</span> : null}
        </a>

        <div
          className={cn(
            "flex items-center justify-between gap-2 rounded-[11px] bg-white border border-black/[0.06] px-2 py-1.5 shadow-[0_1px_2px_rgba(37,37,37,0.03)]",
            sidebarCollapsed && "justify-center px-1"
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-6 w-6 rounded-full bg-[#252525] text-white text-[10px] font-medium flex items-center justify-center shrink-0">
              {initials || "MN"}
            </span>
            {!sidebarCollapsed ? (
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium text-[#252525] truncate leading-tight">
                  {ownerName}
                </p>
                <p className="text-[10px] text-[#9A9A96] truncate leading-tight">
                  {ownerEmail}
                </p>
              </div>
            ) : null}
          </div>

          {!sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: isSubdomain ? "/login" : "/manage/login" })}
              aria-label="Sign out"
              title="Sign out"
              className="h-6 w-6 rounded-[6px] flex items-center justify-center text-[#9A9A96] hover:bg-[#F4F4F6] hover:text-[#252525] transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
