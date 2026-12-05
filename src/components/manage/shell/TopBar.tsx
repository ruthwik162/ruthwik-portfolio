"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Bell,
  PanelRight,
  Menu,
  Users,
  Briefcase,
  CheckSquare,
  FileText,
  CreditCard,
  CalendarPlus,
} from "@/components/manage/ui/Icons";
import { formatDistanceToNowStrict } from "date-fns";
import { cn } from "@/lib/manage/cn";
import type { ShellNotificationItem } from "@/lib/manage/shell-data";
import { useManagePortalContainer } from "@/components/manage/ui/PortalContainer";
import { Button } from "@/components/manage/ui/Button";
import { useManageShell } from "./ManageShellContext";

const SEGMENT_LABELS: Record<string, string> = {
  manage: "Overview",
  inbox: "Inbox",
  clients: "Clients",
  projects: "Projects",
  workflow: "Workflow",
  calendar: "Calendar",
  invoices: "Invoices",
  payments: "Payments",
  expenses: "Expenses",
  files: "Files",
  templates: "Templates",
  reports: "Reports",
  settings: "Settings",
  new: "New",
};

interface TopBarProps {
  unreadInboxCount: number;
  notifications: ShellNotificationItem[];
  activeProjectsCount?: number;
}

export function TopBar({
  unreadInboxCount,
  notifications,
  activeProjectsCount = 0,
}: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const portalContainer = useManagePortalContainer();
  const { rightPanelOpen, toggleRightPanel, setMobileNavOpen, setViewSwitcherSlot, href } =
    useManageShell();

  const rawSegments = pathname.split("/").filter(Boolean);
  const effectiveSegments =
    rawSegments[0] === "manage" ? rawSegments : ["manage", ...rawSegments];
  const crumbs = effectiveSegments.map((seg, idx) => {
    const rawManagePath =
      idx === 0 ? "/manage" : `/manage/${effectiveSegments.slice(1, idx + 1).join("/")}`;
    const crumbHref = href(rawManagePath);
    const label =
      SEGMENT_LABELS[seg] ?? (seg.length > 14 ? `${seg.slice(0, 8)}…` : seg);
    return { href: crumbHref, label };
  });

  const newActions = [
    { label: "Client", href: href("/manage/clients?new=1"), icon: Users },
    { label: "Project", href: href("/manage/projects?new=1"), icon: Briefcase },
    { label: "Task", href: href("/manage/workflow?new=1"), icon: CheckSquare },
    { label: "Invoice", href: href("/manage/invoices/new"), icon: FileText },
    { label: "Payment", href: href("/manage/payments?new=1"), icon: CreditCard },
    { label: "Event", href: href("/manage/calendar?new=1"), icon: CalendarPlus },
  ];

  return (
    <header className="h-[52px] shrink-0 bg-white/85 backdrop-blur-xl border-b border-black/[0.06] shadow-[0_1px_0_rgba(0,0,0,0.02)] px-4 md:px-6 flex items-center justify-between gap-3">
      {/* Left: mobile drawer + history pill cluster + breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation"
          className="md:hidden h-7 w-7 rounded-[8px] border border-black/[0.06] bg-[#F7F7F9] flex items-center justify-center text-[#6E6E73] hover:bg-[#EFEFF2] hover:text-[#1D1D1F] cursor-pointer transition-colors"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="hidden sm:inline-flex items-center gap-0.5 rounded-[9px] bg-[#F4F4F6] border border-black/[0.05] p-0.5 shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)]">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="h-6 w-6 rounded-[6.5px] flex items-center justify-center text-[#6E6E73] hover:bg-white hover:text-[#1D1D1F] hover:shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all [transition-timing-function:cubic-bezier(0.87,0,0.13,1)] cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => router.forward()}
            aria-label="Go forward"
            className="h-6 w-6 rounded-[6.5px] flex items-center justify-center text-[#6E6E73] hover:bg-white hover:text-[#1D1D1F] hover:shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all [transition-timing-function:cubic-bezier(0.87,0,0.13,1)] cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] min-w-0 pl-0.5">
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            return (
              <React.Fragment key={crumb.href}>
                {index > 0 ? <span className="text-[#B8B8BE]">/</span> : null}
                {isLast ? (
                  <span className="font-semibold tracking-[-0.01em] text-[#1D1D1F] truncate">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="text-[#6E6E73] hover:text-[#1D1D1F] transition-colors truncate"
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Center: optional floating view-switch pill portal target */}
      <div ref={setViewSwitcherSlot} className="hidden lg:flex items-center" />

      {/* Right: active status indicator + New dropdown + Bell + Panel */}
      <div className="flex items-center gap-2 shrink-0">
        {activeProjectsCount > 0 ? (
          <Link
            href={href("/manage/projects")}
            className="hidden sm:inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#6B6B68] hover:text-[#252525] pr-1 transition-colors"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
            <span className="tabular-nums">{activeProjectsCount} Active Projects</span>
          </Link>
        ) : null}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal container={portalContainer ?? undefined}>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 min-w-[176px] rounded-[12px] border border-[#EDEDEA] bg-white p-1 shadow-[var(--m-shadow-popover)]"
            >
              {newActions.map((act) => {
                const Icon = act.icon;
                return (
                  <DropdownMenu.Item
                    key={act.label}
                    onSelect={() => router.push(act.href)}
                    className="h-8 flex items-center gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] hover:bg-[#F5F5F3] focus:bg-[#F5F5F3] focus:outline-none cursor-pointer"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#6B6B68]" />
                    <span>{act.label}</span>
                  </DropdownMenu.Item>
                );
              })}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        {/* Notifications popover */}
        <Popover.Root>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label="Notifications"
              className="relative h-7 w-7 rounded-[8px] border border-[#EBEBE8] bg-white shadow-[0_1px_2px_rgba(37,37,37,0.03)] flex items-center justify-center text-[#6B6B68] hover:bg-[#F5F5F3] hover:text-[#252525] transition-colors cursor-pointer"
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadInboxCount > 0 ? (
                <span className="absolute -top-1 -right-1 h-3.5 min-w-[14px] rounded-full bg-[#252525] text-white text-[9px] font-medium px-1 flex items-center justify-center tabular-nums">
                  {unreadInboxCount > 9 ? "9+" : unreadInboxCount}
                </span>
              ) : null}
            </button>
          </Popover.Trigger>
          <Popover.Portal container={portalContainer ?? undefined}>
            <Popover.Content
              align="end"
              sideOffset={6}
              className="z-50 w-[300px] rounded-[12px] border border-[#EDEDEA] bg-white p-3 shadow-[var(--m-shadow-popover)]"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#EDEDEA]">
                <p className="text-[13px] font-medium text-[#252525]">Notifications</p>
                <Link
                  href={href("/manage/inbox")}
                  className="text-[12px] text-[#6B6B68] hover:text-[#252525]"
                >
                  View inbox
                </Link>
              </div>
              <div className="mt-2 space-y-2 max-h-[260px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-[12px] text-[#9A9A96]">
                    You are caught up.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={href(n.linkHref || "/manage/inbox")}
                      className="block rounded-[8px] p-2 hover:bg-[#F5F5F3] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[12px] font-medium text-[#252525] leading-snug">
                          {n.title}
                        </p>
                        {!n.readAt ? (
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#252525] shrink-0" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6B6B68] line-clamp-2">{n.body}</p>
                      <p className="mt-1 text-[10px] text-[#9A9A96]">
                        {formatDistanceToNowStrict(new Date(n.createdAt), { addSuffix: true })}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {/* Right panel toggle */}
        <button
          type="button"
          onClick={toggleRightPanel}
          aria-label={rightPanelOpen ? "Hide context panel" : "Show context panel"}
          title={rightPanelOpen ? "Hide context panel" : "Show context panel"}
          className={cn(
            "hidden xl:flex h-7 w-7 rounded-[8px] border border-[#EBEBE8] shadow-[0_1px_2px_rgba(37,37,37,0.03)] items-center justify-center transition-colors cursor-pointer",
            rightPanelOpen
              ? "bg-[#F5F5F3] text-[#252525]"
              : "bg-white text-[#6B6B68] hover:bg-[#F5F5F3] hover:text-[#252525]"
          )}
        >
          <PanelRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
