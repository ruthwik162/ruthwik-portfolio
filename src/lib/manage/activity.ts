import type { EntityType, Prisma } from "@prisma/client";
import { db, isDatabaseConfigured } from "@/lib/manage/db";

export async function logActivity(params: {
  entityType: EntityType;
  entityId: string;
  action: string;
  summary: string;
  metaJson?: Prisma.InputJsonValue;
}) {
  if (!isDatabaseConfigured()) return;
  try {
    await db.activityLog.create({
      data: {
        entityType: params.entityType,
        entityId: params.entityId,
        action: params.action,
        summary: params.summary,
        metaJson: params.metaJson,
      },
    });
  } catch {
    // Activity logging should not break primary mutations
  }
}

export async function createNotification(params: {
  type: string;
  title: string;
  body: string;
  entityType?: EntityType;
  entityId?: string;
  linkHref?: string;
}) {
  if (!isDatabaseConfigured()) return;
  try {
    await db.notification.create({
      data: {
        type: params.type,
        title: params.title,
        body: params.body,
        entityType: params.entityType,
        entityId: params.entityId,
        linkHref: params.linkHref,
      },
    });
  } catch {
    // Non-blocking
  }
}
