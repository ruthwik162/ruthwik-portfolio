import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { InboxWorkspace, type InboxItem } from "@/components/manage/inbox/InboxWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageInboxPage() {
  await requireOwner();

  const now = new Date();
  const raw = await db.notification.findMany({
    where: {
      OR: [{ snoozedUntil: null }, { snoozedUntil: { lte: now } }],
    },
    orderBy: { createdAt: "desc" },
    take: 80,
  });

  const items: InboxItem[] = raw.map((n) => ({
    id: n.id,
    type: n.type,
    title: n.title,
    body: n.body,
    linkHref: n.linkHref,
    readAt: n.readAt ? n.readAt.toISOString() : null,
    snoozedUntil: n.snoozedUntil ? n.snoozedUntil.toISOString() : null,
    createdAt: n.createdAt.toISOString(),
  }));

  return <InboxWorkspace items={items} />;
}
