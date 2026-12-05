import { NextResponse } from "next/server";
import { db } from "@/lib/manage/db";
import { getManageSession } from "@/lib/manage/auth";

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function toIcsDate(date: Date): string {
  return date.toISOString().slice(0, 10).replace(/-/g, "");
}

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export async function GET() {
  const session = await getManageSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [events, milestones, invoices] = await Promise.all([
    db.calendarEvent.findMany({
      include: { project: { select: { name: true } } },
      orderBy: { startsAt: "asc" },
    }),
    db.milestone.findMany({
      where: { dueDate: { not: null } },
      include: { project: { select: { name: true } } },
    }),
    db.invoice.findMany({
      where: {
        deletedAt: null,
        kind: "INVOICE",
        status: { in: ["SENT", "VIEWED", "PARTIALLY_PAID", "OVERDUE"] },
      },
      include: { client: { select: { company: true, name: true } } },
    }),
  ]);

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Manage CRM//M. Nagaruthwik Studio//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:Manage Studio Calendar",
  ];

  for (const ev of events) {
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:event-${ev.id}@manage.local`);
    lines.push(`DTSTAMP:${toIcsUtc(ev.createdAt)}`);
    if (ev.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.startsAt)}`);
    } else {
      lines.push(`DTSTART:${toIcsUtc(ev.startsAt)}`);
      if (ev.endsAt) lines.push(`DTEND:${toIcsUtc(ev.endsAt)}`);
    }
    const summary = ev.project ? `[${ev.project.name}] ${ev.title}` : ev.title;
    lines.push(`SUMMARY:${escapeIcs(summary)}`);
    if (ev.locationOrLink) lines.push(`LOCATION:${escapeIcs(ev.locationOrLink)}`);
    if (ev.notes) lines.push(`DESCRIPTION:${escapeIcs(ev.notes)}`);
    lines.push("END:VEVENT");
  }

  for (const ms of milestones) {
    if (!ms.dueDate) continue;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:milestone-${ms.id}@manage.local`);
    lines.push(`DTSTAMP:${toIcsUtc(ms.createdAt)}`);
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ms.dueDate)}`);
    lines.push(`SUMMARY:${escapeIcs(`[Milestone] ${ms.project.name}: ${ms.title}`)}`);
    lines.push("END:VEVENT");
  }

  for (const inv of invoices) {
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:invoice-${inv.id}@manage.local`);
    lines.push(`DTSTAMP:${toIcsUtc(inv.createdAt)}`);
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(inv.dueDate)}`);
    lines.push(
      `SUMMARY:${escapeIcs(`Invoice ${inv.number} due (${inv.client.company || inv.client.name})`)}`
    );
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  return new NextResponse(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="manage-calendar.ics"',
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
