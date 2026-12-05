"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "@/components/manage/ui/Icons";
import { Dialog, DialogContent } from "@/components/manage/ui/Dialog";
import { Button } from "@/components/manage/ui/Button";
import { Input, Select, Textarea } from "@/components/manage/ui/Input";
import { CALENDAR_EVENT_TYPES } from "@/lib/manage/validation";
import {
  createCalendarEventAction,
  deleteCalendarEventAction,
  updateCalendarEventAction,
} from "@/app/manage/calendar/actions";

export interface CalendarEventEditable {
  id: string;
  title: string;
  type: (typeof CALENDAR_EVENT_TYPES)[number];
  projectId: string | null;
  clientId: string | null;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  locationOrLink: string | null;
  notes: string | null;
}

export interface CalendarProjectRef {
  id: string;
  name: string;
  color: string;
  startDate: string | null;
  deadline: string | null;
}

export interface CalendarClientRef {
  id: string;
  label: string;
}

function toInputDateTime(iso: string | null | undefined, fallbackDateKey: string): string {
  if (!iso) return `${fallbackDateKey}T10:00`;
  const d = new Date(iso);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function EventDialogBody({
  initial,
  defaultDateKey,
  projects,
  clients,
  onOpenChange,
}: {
  initial?: CalendarEventEditable | null;
  defaultDateKey: string;
  projects: CalendarProjectRef[];
  clients: CalendarClientRef[];
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const isEdit = Boolean(initial);

  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [type, setType] = React.useState<(typeof CALENDAR_EVENT_TYPES)[number]>(
    initial?.type ?? "MEETING"
  );
  const [projectId, setProjectId] = React.useState(initial?.projectId ?? "");
  const [clientId, setClientId] = React.useState(initial?.clientId ?? "");
  const [startsAt, setStartsAt] = React.useState(
    toInputDateTime(initial?.startsAt, defaultDateKey)
  );
  const [endsAt, setEndsAt] = React.useState(
    initial?.endsAt ? toInputDateTime(initial.endsAt, defaultDateKey) : ""
  );
  const [allDay, setAllDay] = React.useState(initial?.allDay ?? false);
  const [locationOrLink, setLocationOrLink] = React.useState(initial?.locationOrLink ?? "");
  const [notes, setNotes] = React.useState(initial?.notes ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        title,
        type,
        projectId,
        clientId,
        startsAt,
        endsAt,
        allDay,
        locationOrLink,
        notes,
      };
      const res =
        isEdit && initial
          ? await updateCalendarEventAction({ ...payload, id: initial.id })
          : await createCalendarEventAction(payload);

      if (!res.ok) {
        setError(res.error);
        return;
      }
      onOpenChange(false);
      router.refresh();
    } catch {
      setError("Failed to save event.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="sm:col-span-2 space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Title *</label>
          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Design review / Milestone call"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Type</label>
          <Select
            value={type}
            onChange={(e) =>
              setType(e.target.value as (typeof CALENDAR_EVENT_TYPES)[number])
            }
          >
            {CALENDAR_EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Project</label>
          <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">None (personal / general)</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Client</label>
          <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
            <option value="">None</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Starts at *</label>
          <Input
            type="datetime-local"
            required
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Ends at</label>
          <Input
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-[12px] text-[#252525] cursor-pointer">
        <input
          type="checkbox"
          checked={allDay}
          onChange={(e) => setAllDay(e.target.checked)}
        />
        <span>All-day event</span>
      </label>

      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[#252525]">Meeting link / Location</label>
        <Input
          value={locationOrLink}
          onChange={(e) => setLocationOrLink(e.target.value)}
          placeholder="https://meet.google.com/..."
        />
      </div>

      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[#252525]">Notes</label>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error ? (
        <div className="rounded-[8px] bg-[#FAE7EA] px-2.5 py-2 text-[12px] text-[#7D2F3D]">
          {error}
        </div>
      ) : null}

      <div className="flex items-center justify-between pt-2 border-t border-[#EDEDEA]">
        {isEdit && initial ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await deleteCalendarEventAction(initial.id);
              onOpenChange(false);
              router.refresh();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </Button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" disabled={submitting}>
            {submitting ? "Saving..." : isEdit ? "Save event" : "Create event"}
          </Button>
        </div>
      </div>
    </form>
  );
}

export function EventDialog({
  open,
  onOpenChange,
  initial,
  defaultDateKey,
  projects,
  clients,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: CalendarEventEditable | null;
  defaultDateKey: string;
  projects: CalendarProjectRef[];
  clients: CalendarClientRef[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={initial ? "Edit calendar event" : "New calendar event"}
        description="Schedule meetings, deadlines, follow-ups, or personal time."
      >
        {open ? (
          <EventDialogBody
            key={initial?.id ?? defaultDateKey}
            initial={initial}
            defaultDateKey={defaultDateKey}
            projects={projects}
            clients={clients}
            onOpenChange={onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
