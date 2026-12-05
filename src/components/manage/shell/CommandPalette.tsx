"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import * as Dialog from "@radix-ui/react-dialog";
import { signOut } from "next-auth/react";
import {
  Search,
  LayoutGrid,
  Users,
  Briefcase,
  Kanban,
  CalendarDays,
  FileText,
  CreditCard,
  Receipt,
  Settings,
  Plus,
  PanelRight,
  LogOut,
  Inbox,
  FolderOpen,
  Layers,
  BarChart3,
} from "@/components/manage/ui/Icons";
import type { ShellCommandEntity } from "@/lib/manage/shell-data";
import { useManagePortalContainer } from "@/components/manage/ui/PortalContainer";
import { useManageShell } from "./ManageShellContext";

interface CommandPaletteProps {
  entities: ShellCommandEntity[];
}

export function CommandPalette({ entities }: CommandPaletteProps) {
  const router = useRouter();
  const portalContainer = useManagePortalContainer();
  const { commandOpen, setCommandOpen, toggleRightPanel, isSubdomain, href } = useManageShell();

  const navigate = (managePath: string) => {
    setCommandOpen(false);
    router.push(href(managePath));
  };

  const navItems = [
    { label: "Overview", href: "/manage", icon: LayoutGrid },
    { label: "Inbox", href: "/manage/inbox", icon: Inbox },
    { label: "Clients", href: "/manage/clients", icon: Users },
    { label: "Projects", href: "/manage/projects", icon: Briefcase },
    { label: "Workflow Board", href: "/manage/workflow", icon: Kanban },
    { label: "Calendar", href: "/manage/calendar", icon: CalendarDays },
    { label: "Invoices", href: "/manage/invoices", icon: FileText },
    { label: "Payments", href: "/manage/payments", icon: CreditCard },
    { label: "Expenses", href: "/manage/expenses", icon: Receipt },
    { label: "Files", href: "/manage/files", icon: FolderOpen },
    { label: "Templates", href: "/manage/templates", icon: Layers },
    { label: "Reports", href: "/manage/reports", icon: BarChart3 },
    { label: "Settings", href: "/manage/settings", icon: Settings },
  ];

  const clientEntities = entities.filter((e) => e.kind === "client");
  const projectEntities = entities.filter((e) => e.kind === "project");
  const invoiceEntities = entities.filter((e) => e.kind === "invoice");

  return (
    <Dialog.Root open={commandOpen} onOpenChange={setCommandOpen}>
      <Dialog.Portal container={portalContainer ?? undefined}>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#252525]/25 backdrop-blur-[1px]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[18%] z-50 w-[calc(100vw-24px)] max-w-[540px] -translate-x-1/2 rounded-[14px] border border-[#EDEDEA] bg-white shadow-[var(--m-shadow-popover)] overflow-hidden"
        >
          <Dialog.Title className="sr-only">Workspace Command Palette</Dialog.Title>
          <Command className="w-full">
            <div className="flex items-center gap-2 border-b border-[#EDEDEA] px-3 h-11">
              <Search className="h-4 w-4 text-[#9A9A96] shrink-0" />
              <Command.Input
                placeholder="Jump to client, project, invoice, or run an action..."
                className="w-full bg-transparent text-[13px] text-[#252525] placeholder:text-[#9A9A96] focus:outline-none"
              />
              <kbd className="rounded-[5px] border border-[#EDEDEA] bg-[#F5F5F3] px-1.5 py-0.5 text-[10px] text-[#6B6B68]">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-[340px] overflow-y-auto p-1.5 space-y-2">
              <Command.Empty className="py-8 text-center text-[13px] text-[#9A9A96]">
                No matching records or commands.
              </Command.Empty>

              <Command.Group
                heading="Quick Actions"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#9A9A96]"
              >
                <Command.Item
                  onSelect={() => navigate("/manage/invoices/new")}
                  className="h-8 flex items-center gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#6B6B68]" />
                  <span>Create invoice</span>
                </Command.Item>
                <Command.Item
                  onSelect={() => navigate("/manage/clients?new=1")}
                  className="h-8 flex items-center gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#6B6B68]" />
                  <span>Add client / lead</span>
                </Command.Item>
                <Command.Item
                  onSelect={() => navigate("/manage/projects?new=1")}
                  className="h-8 flex items-center gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#6B6B68]" />
                  <span>New project</span>
                </Command.Item>
                <Command.Item
                  onSelect={() => {
                    toggleRightPanel();
                    setCommandOpen(false);
                  }}
                  className="h-8 flex items-center gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                >
                  <PanelRight className="h-3.5 w-3.5 text-[#6B6B68]" />
                  <span>Toggle context panel</span>
                </Command.Item>
                <Command.Item
                  onSelect={() => signOut({ callbackUrl: isSubdomain ? "/login" : "/manage/login" })}
                  className="h-8 flex items-center gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 text-[#6B6B68]" />
                  <span>Sign out</span>
                </Command.Item>
              </Command.Group>

              {clientEntities.length > 0 ? (
                <Command.Group
                  heading="Clients"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#9A9A96]"
                >
                  {clientEntities.map((c) => (
                    <Command.Item
                      key={c.id}
                      value={`${c.title} ${c.subtitle}`}
                      onSelect={() => navigate(c.href)}
                      className="h-8 flex items-center justify-between gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                    >
                      <span className="truncate">{c.title}</span>
                      <span className="text-[11px] text-[#9A9A96] truncate">{c.subtitle}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              {projectEntities.length > 0 ? (
                <Command.Group
                  heading="Projects"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#9A9A96]"
                >
                  {projectEntities.map((p) => (
                    <Command.Item
                      key={p.id}
                      value={`${p.title} ${p.subtitle}`}
                      onSelect={() => navigate(p.href)}
                      className="h-8 flex items-center justify-between gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                    >
                      <span className="truncate">{p.title}</span>
                      <span className="text-[11px] text-[#9A9A96] truncate">{p.subtitle}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              {invoiceEntities.length > 0 ? (
                <Command.Group
                  heading="Invoices"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#9A9A96]"
                >
                  {invoiceEntities.map((inv) => (
                    <Command.Item
                      key={inv.id}
                      value={`${inv.title} ${inv.subtitle}`}
                      onSelect={() => navigate(inv.href)}
                      className="h-8 flex items-center justify-between gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                    >
                      <span className="truncate">{inv.title}</span>
                      <span className="text-[11px] text-[#9A9A96] truncate">{inv.subtitle}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              <Command.Group
                heading="Navigate"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[#9A9A96]"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Command.Item
                      key={item.href}
                      onSelect={() => navigate(item.href)}
                      className="h-8 flex items-center gap-2 rounded-[8px] px-2 text-[13px] text-[#252525] aria-selected:bg-[#F5F5F3] cursor-pointer"
                    >
                      <Icon className="h-3.5 w-3.5 text-[#6B6B68]" />
                      <span>{item.label}</span>
                    </Command.Item>
                  );
                })}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
