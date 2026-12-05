import "server-only";
import { db, isDatabaseConfigured } from "@/lib/manage/db";

export interface ShellProjectNode {
  id: string;
  name: string;
  code: string | null;
  color: string;
  stage: string;
  status: string;
}

export interface ShellCommandEntity {
  id: string;
  kind: "client" | "project" | "invoice";
  title: string;
  subtitle: string;
  href: string;
}

export interface ShellActivityItem {
  id: string;
  action: string;
  summary: string;
  entityType: string;
  createdAt: string;
}

export interface ShellNotificationItem {
  id: string;
  title: string;
  body: string;
  type: string;
  linkHref: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface ManageShellData {
  dbConnected: boolean;
  activeProjects: ShellProjectNode[];
  unreadInboxCount: number;
  overdueInvoiceCount: number;
  commandEntities: ShellCommandEntity[];
  recentActivity: ShellActivityItem[];
  notifications: ShellNotificationItem[];
}

const EMPTY_SHELL_DATA: ManageShellData = {
  dbConnected: false,
  activeProjects: [],
  unreadInboxCount: 0,
  overdueInvoiceCount: 0,
  commandEntities: [],
  recentActivity: [],
  notifications: [],
};

export async function getManageShellData(): Promise<ManageShellData> {
  if (!isDatabaseConfigured()) {
    return EMPTY_SHELL_DATA;
  }

  try {
    const now = new Date();
    const [
      activeProjects,
      unreadInboxCount,
      overdueInvoiceCount,
      clients,
      invoices,
      recentActivity,
      notifications,
    ] = await Promise.all([
      db.project.findMany({
        where: { deletedAt: null, status: "ACTIVE" },
        select: { id: true, name: true, code: true, color: true, stage: true, status: true },
        orderBy: { updatedAt: "desc" },
        take: 10,
      }),
      db.notification.count({
        where: {
          readAt: null,
          OR: [{ snoozedUntil: null }, { snoozedUntil: { lte: now } }],
        },
      }),
      db.invoice.count({
        where: {
          deletedAt: null,
          kind: "INVOICE",
          OR: [
            { status: "OVERDUE" },
            {
              status: { in: ["SENT", "VIEWED", "PARTIALLY_PAID"] },
              dueDate: { lt: now },
            },
          ],
        },
      }),
      db.client.findMany({
        where: { deletedAt: null },
        select: { id: true, name: true, company: true, leadStage: true },
        orderBy: { updatedAt: "desc" },
        take: 25,
      }),
      db.invoice.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          number: true,
          status: true,
          client: { select: { company: true, name: true } },
        },
        orderBy: { issueDate: "desc" },
        take: 25,
      }),
      db.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 12,
      }),
      db.notification.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);

    const commandEntities: ShellCommandEntity[] = [
      ...clients.map((c) => ({
        id: c.id,
        kind: "client" as const,
        title: c.company || c.name,
        subtitle: `${c.name} · ${c.leadStage.replaceAll("_", " ")}`,
        href: `/manage/clients/${c.id}`,
      })),
      ...activeProjects.map((p) => ({
        id: p.id,
        kind: "project" as const,
        title: p.name,
        subtitle: `${p.code ?? "PRJ"} · ${p.stage.replaceAll("_", " ")}`,
        href: `/manage/projects/${p.id}`,
      })),
      ...invoices.map((inv) => ({
        id: inv.id,
        kind: "invoice" as const,
        title: inv.number,
        subtitle: `${inv.client.company || inv.client.name} · ${inv.status.replaceAll("_", " ")}`,
        href: `/manage/invoices/${inv.id}`,
      })),
    ];

    return {
      dbConnected: true,
      activeProjects,
      unreadInboxCount,
      overdueInvoiceCount,
      commandEntities,
      recentActivity: recentActivity.map((a) => ({
        id: a.id,
        action: a.action,
        summary: a.summary,
        entityType: a.entityType,
        createdAt: a.createdAt.toISOString(),
      })),
      notifications: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        type: n.type,
        linkHref: n.linkHref,
        readAt: n.readAt ? n.readAt.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      })),
    };
  } catch {
    return EMPTY_SHELL_DATA;
  }
}
