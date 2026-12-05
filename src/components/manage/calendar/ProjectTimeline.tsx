"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { addDays, format } from "date-fns";
import { Diamond, FileText, Flag, Users } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { StatusChip } from "@/components/manage/ui/StatusChip";
import { rescheduleMilestoneAction } from "@/app/manage/calendar/actions";
import type { CalendarProjectRef } from "./EventDialog";

export interface UnifiedCalendarItem {
  id: string;
  sourceKind: "EVENT" | "MILESTONE" | "PROJECT_DEADLINE" | "INVOICE_DUE" | "FOLLOW_UP" | "TASK";
  sourceId: string;
  title: string;
  typeLabel: string;
  dateKey: string; // yyyy-MM-dd
  timeLabel?: string;
  projectId: string | null;
  projectName: string | null;
  color: string;
  isOverdue: boolean;
  editableEventId?: string;
}

function DraggableMilestonePill({ item }: { item: UnifiedCalendarItem }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `ms:${item.sourceId}`,
  });

  const style: React.CSSProperties | undefined = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      title={`${item.title} — Drag across days to reschedule`}
      className={cn(
        "inline-flex items-center gap-1 rounded-[6px] border px-1.5 py-0.5 text-[10px] font-medium cursor-grab active:cursor-grabbing max-w-full truncate",
        item.isOverdue
          ? "border-[#E8B8C1] bg-[#FAE7EA] text-[#7D2F3D]"
          : "border-[#EDEDEA] bg-white text-[#252525] shadow-[0_1px_2px_rgba(37,37,37,0.06)]",
        isDragging && "opacity-75 z-30"
      )}
    >
      <Diamond className="h-2.5 w-2.5 shrink-0" style={{ color: item.color }} />
      <span className="truncate">{item.title}</span>
    </div>
  );
}

function TimelineDayCell({
  projectId,
  dayKey,
  isToday,
  inSpan,
  projectColor,
  items,
  onSelectEvent,
}: {
  projectId: string;
  dayKey: string;
  isToday: boolean;
  inSpan: boolean;
  projectColor: string;
  items: UnifiedCalendarItem[];
  onSelectEvent: (item: UnifiedCalendarItem) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day:${projectId}:${dayKey}`,
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-w-[56px] w-[56px] min-h-[54px] border-r border-[#EDEDEA] p-1 relative flex flex-col gap-1 transition-colors",
        isToday && "bg-[#F5F5F3]/80",
        isOver && "bg-[#E5F0FA]/60"
      )}
    >
      {/* Project span bar */}
      {inSpan ? (
        <div
          className="h-1.5 w-full rounded-full opacity-45 shrink-0"
          style={{ backgroundColor: projectColor }}
        />
      ) : (
        <div className="h-1.5 shrink-0" />
      )}

      {items.map((item) => {
        if (item.sourceKind === "MILESTONE") {
          return <DraggableMilestonePill key={item.id} item={item} />;
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectEvent(item)}
            title={`${item.typeLabel}: ${item.title}`}
            className={cn(
              "inline-flex items-center gap-1 rounded-[5px] px-1 py-0.5 text-[10px] text-left truncate cursor-pointer",
              item.isOverdue
                ? "bg-[#FAE7EA] text-[#7D2F3D]"
                : "bg-[#F5F5F3] text-[#252525] hover:bg-[#EDEDEA]"
            )}
          >
            {item.sourceKind === "INVOICE_DUE" ? (
              <FileText className="h-2.5 w-2.5 shrink-0" />
            ) : item.sourceKind === "PROJECT_DEADLINE" ? (
              <Flag className="h-2.5 w-2.5 shrink-0" />
            ) : (
              <Users className="h-2.5 w-2.5 shrink-0" />
            )}
            <span className="truncate">{item.title}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ProjectTimeline({
  projects,
  items,
  anchorDate,
  todayKey,
  onSelectItem,
}: {
  projects: CalendarProjectRef[];
  items: UnifiedCalendarItem[];
  anchorDate: Date;
  todayKey: string;
  onSelectItem: (item: UnifiedCalendarItem) => void;
}) {
  const router = useRouter();
  const { href } = useManageShell();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const [optimisticItems, addOptimisticReschedule] = React.useOptimistic(
    items,
    (state, update: { milestoneId: string; dateKey: string }) =>
      state.map((it) =>
        it.sourceKind === "MILESTONE" && it.sourceId === update.milestoneId
          ? {
              ...it,
              dateKey: update.dateKey,
              isOverdue: update.dateKey < todayKey,
            }
          : it
      )
  );

  // 21-day window starting 3 days before anchorDate
  const startDay = addDays(anchorDate, -3);
  const days = React.useMemo(
    () =>
      Array.from({ length: 21 }, (_, idx) => {
        const d = addDays(startDay, idx);
        return {
          date: d,
          key: format(d, "yyyy-MM-dd"),
          label: format(d, "d"),
          dow: format(d, "EEE"),
        };
      }),
    [startDay]
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (!activeId.startsWith("ms:") || !overId.startsWith("day:")) return;

    const milestoneId = activeId.slice(3);
    const parts = overId.split(":");
    const targetDayKey = parts[2];
    if (!targetDayKey) return;

    React.startTransition(async () => {
      addOptimisticReschedule({ milestoneId, dateKey: targetDayKey });
      await rescheduleMilestoneAction({ milestoneId, dueDate: targetDayKey });
      router.refresh();
    });
  }

  return (
    <div className="rounded-[12px] border border-[#EDEDEA] bg-white overflow-hidden">
      <div className="px-3 py-2 border-b border-[#EDEDEA] bg-[#F5F5F3]/60 flex items-center justify-between text-[12px]">
        <span className="font-medium text-[#252525]">
          Project Timeline ({format(days[0].date, "dd MMM")} –{" "}
          {format(days[days.length - 1].date, "dd MMM yyyy")})
        </span>
        <StatusChip tone="neutral">Drag diamond milestones to reschedule</StatusChip>
      </div>

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="overflow-x-auto">
          <div className="min-w-max">
            {/* Column header */}
            <div className="flex border-b border-[#EDEDEA] bg-[#F5F5F3]/40">
              <div className="w-[210px] shrink-0 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A9A96] border-r border-[#EDEDEA] sticky left-0 bg-[#F5F5F3] z-10">
                Project
              </div>
              {days.map((d) => {
                const isToday = d.key === todayKey;
                return (
                  <div
                    key={d.key}
                    className={cn(
                      "w-[56px] shrink-0 py-1.5 text-center border-r border-[#EDEDEA]",
                      isToday && "bg-[#252525] text-white"
                    )}
                  >
                    <p
                      className={cn(
                        "text-[10px] uppercase",
                        isToday ? "text-white/80" : "text-[#9A9A96]"
                      )}
                    >
                      {d.dow}
                    </p>
                    <p className="text-[12px] font-semibold tabular-nums">{d.label}</p>
                  </div>
                );
              })}
            </div>

            {/* Rows per project */}
            {projects.length === 0 ? (
              <div className="p-6 text-center text-[12px] text-[#9A9A96]">
                No visible projects selected. Toggle projects on the left checklist.
              </div>
            ) : (
              projects.map((proj) => {
                const startKey = proj.startDate ? proj.startDate.slice(0, 10) : null;
                const endKey = proj.deadline ? proj.deadline.slice(0, 10) : null;
                const rowItems = optimisticItems.filter((it) => it.projectId === proj.id);

                return (
                  <div key={proj.id} className="flex border-b border-[#EDEDEA] last:border-b-0">
                    <div className="w-[210px] shrink-0 px-3 py-2 border-r border-[#EDEDEA] sticky left-0 bg-white z-10 flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: proj.color }}
                      />
                      <Link
                        href={href(`/manage/projects/${proj.id}`)}
                        className="text-[12px] font-medium text-[#252525] hover:underline truncate"
                      >
                        {proj.name}
                      </Link>
                    </div>

                    {days.map((d) => {
                      const inSpan = Boolean(
                        startKey && endKey && d.key >= startKey && d.key <= endKey
                      );
                      const cellItems = rowItems.filter((it) => it.dateKey === d.key);
                      return (
                        <TimelineDayCell
                          key={d.key}
                          projectId={proj.id}
                          dayKey={d.key}
                          isToday={d.key === todayKey}
                          inSpan={inSpan}
                          projectColor={proj.color}
                          items={cellItems}
                          onSelectEvent={onSelectItem}
                        />
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </DndContext>
    </div>
  );
}
