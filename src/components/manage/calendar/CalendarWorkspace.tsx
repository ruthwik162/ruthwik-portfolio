"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  GanttChart,
  List,
  Plus,
} from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { TopBarViewSwitcher } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  MetricStrip,
  MetricStripItem,
  RecessedCard,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  StatusChip,
  StatusDot,
} from "@/components/manage/ui";
import {
  EventDialog,
  type CalendarClientRef,
  type CalendarEventEditable,
  type CalendarProjectRef,
} from "./EventDialog";
import { ProjectTimeline, type UnifiedCalendarItem } from "./ProjectTimeline";

type CalendarView = "month" | "week" | "agenda" | "timeline";

export function CalendarWorkspace({
  projects,
  clients,
  editableEvents,
  items,
  todayKey,
}: {
  projects: CalendarProjectRef[];
  clients: CalendarClientRef[];
  editableEvents: CalendarEventEditable[];
  items: UnifiedCalendarItem[];
  todayKey: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { href } = useManageShell();

  const [view, setView] = React.useState<CalendarView>("timeline");
  const [anchorDate, setAnchorDate] = React.useState(() => new Date(`${todayKey}T10:00:00`));
  const [visibleProjectIds, setVisibleProjectIds] = React.useState<Set<string>>(
    () => new Set(projects.map((p) => p.id))
  );
  const [showGeneral, setShowGeneral] = React.useState(true);

  const [dialogOpen, setDialogOpen] = React.useState(searchParams.get("new") === "1");
  const [dialogDateKey, setDialogDateKey] = React.useState(todayKey);
  const [editingEvent, setEditingEvent] = React.useState<CalendarEventEditable | null>(null);

  const visibleItems = React.useMemo(
    () =>
      items.filter((it) => {
        if (!it.projectId) return showGeneral;
        return visibleProjectIds.has(it.projectId);
      }),
    [items, visibleProjectIds, showGeneral]
  );

  const visibleProjects = React.useMemo(
    () => projects.filter((p) => visibleProjectIds.has(p.id)),
    [projects, visibleProjectIds]
  );

  const itemsByDay = React.useMemo(() => {
    const map = new Map<string, UnifiedCalendarItem[]>();
    for (const it of visibleItems) {
      const list = map.get(it.dateKey) ?? [];
      list.push(it);
      map.set(it.dateKey, list);
    }
    return map;
  }, [visibleItems]);

  function handleSelectItem(item: UnifiedCalendarItem) {
    if (item.editableEventId) {
      const found = editableEvents.find((e) => e.id === item.editableEventId);
      if (found) {
        setEditingEvent(found);
        setDialogOpen(true);
        return;
      }
    }
    if (item.projectId) {
      router.push(href(`/manage/projects/${item.projectId}`));
    }
  }

  function shiftRange(dir: -1 | 1) {
    if (view === "month") setAnchorDate((d) => addMonths(d, dir));
    else if (view === "week") setAnchorDate((d) => addWeeks(d, dir));
    else setAnchorDate((d) => addDays(d, dir * 7));
  }

  // Month grid dates
  const monthStart = startOfMonth(anchorDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(anchorDate), { weekStartsOn: 1 });
  const monthDays: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) {
    monthDays.push(d);
  }

  // Week grid dates
  const weekStart = startOfWeek(anchorDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Agenda grouped sorted days
  const agendaDays = React.useMemo(() => {
    const keys = Array.from(itemsByDay.keys()).sort();
    return keys.map((k) => ({ dateKey: k, items: itemsByDay.get(k) ?? [] }));
  }, [itemsByDay]);

  const overdueCount = visibleItems.filter((it) => it.isOverdue).length;
  const upcomingCount = visibleItems.filter((it) => it.dateKey >= todayKey).length;

  const viewPill = (
    <SegmentedControl
      size="xs"
      value={view}
      onChange={setView}
      options={[
        { id: "month", label: "Month", icon: <CalendarDays className="h-3 w-3" /> },
        { id: "week", label: "Week", icon: <CalendarDays className="h-3 w-3" /> },
        { id: "agenda", label: "Agenda", icon: <List className="h-3 w-3" /> },
        { id: "timeline", label: "Timeline", icon: <GanttChart className="h-3 w-3" /> },
      ]}
    />
  );

  return (
    <div className="space-y-5 w-full">
      <TopBarViewSwitcher>{viewPill}</TopBarViewSwitcher>

      <SectionHeader
        title="Calendar"
        subtitle="Project deadlines, milestones, invoice due dates, and follow-ups in one place."
        info="Switch between Timeline, Month grid, Weekly view, and chronological Agenda."
        icon={<CalendarDays className="h-3.5 w-3.5" />}
        actions={
          <>
            <div className="lg:hidden">{viewPill}</div>
            <a href="/api/manage/calendar/ics">
              <Button variant="secondary" size="md">
                <Download className="h-3.5 w-3.5" />
                <span>Export .ics</span>
              </Button>
            </a>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setEditingEvent(null);
                setDialogDateKey(format(anchorDate, "yyyy-MM-dd"));
                setDialogOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New event</span>
            </Button>
          </>
        }
      />

      <MetricStrip columns={3}>
        <MetricStripItem
          label="Upcoming Events"
          value={String(upcomingCount)}
          info="Milestones, deadlines, invoice due dates, and calls ahead."
        />
        <MetricStripItem
          label="Overdue Items"
          value={String(overdueCount)}
          info="Scheduled items with target dates before today."
          badge={
            <StatusChip tone={overdueCount > 0 ? "rose" : "mint"}>
              {overdueCount > 0 ? "Attention" : "Clear"}
            </StatusChip>
          }
        />
        <MetricStripItem
          label="Visible Projects"
          value={`${visibleProjects.length}/${projects.length}`}
          info="Toggle project checkboxes on the left to filter timeline and grid items."
          trailing={<span>{format(anchorDate, "MMM yyyy")}</span>}
        />
      </MetricStrip>

      <SectionRaiser />

      {/* Date navigation strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="icon" onClick={() => shiftRange(-1)} aria-label="Previous">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setAnchorDate(new Date(`${todayKey}T10:00:00`))}
          >
            Today
          </Button>
          <Button variant="secondary" size="icon" onClick={() => shiftRange(1)} aria-label="Next">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="ml-2 text-[14px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
            {format(anchorDate, "MMMM yyyy")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[232px_1fr] gap-4 items-start">
        {/* Left mini-calendar + project visibility checklist */}
        <div className="space-y-3">
          <RecessedCard className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#1D1D1F]">
                {format(anchorDate, "MMM yyyy")}
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setAnchorDate((d) => addMonths(d, -1))}
                  className="h-6 w-6 rounded-[6px] flex items-center justify-center text-[#6E6E73] hover:bg-[#F2F2F5] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAnchorDate((d) => addMonths(d, 1))}
                  className="h-6 w-6 rounded-[6px] flex items-center justify-center text-[#6E6E73] hover:bg-[#F2F2F5] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] text-[#86868B]">
              {["M", "T", "W", "T", "F", "S", "S"].map((lbl, idx) => (
                <span key={idx} className="py-0.5">
                  {lbl}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {monthDays.map((d) => {
                const key = format(d, "yyyy-MM-dd");
                const isToday = key === todayKey;
                const isSelected = key === format(anchorDate, "yyyy-MM-dd");
                const hasItems = itemsByDay.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAnchorDate(d)}
                    className={cn(
                      "h-7 rounded-[6px] text-[11px] flex flex-col items-center justify-center relative cursor-pointer transition-colors",
                      !isSameMonth(d, anchorDate) && "text-[#86868B]",
                      isToday && "bg-[#1D1D1F] text-white font-semibold",
                      !isToday && isSelected && "bg-[#EFEFF4] font-semibold text-[#1D1D1F]",
                      !isToday && !isSelected && "hover:bg-[#F4F4F6]"
                    )}
                  >
                    <span>{format(d, "d")}</span>
                    {hasItems ? (
                      <span
                        className={cn(
                          "h-1 w-1 rounded-full",
                          isToday ? "bg-white" : "bg-[#1D1D1F]"
                        )}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </RecessedCard>

          <RecessedCard>
            <RecessedCardHeader className="px-3 py-2">
              <span className="font-medium text-[#1D1D1F]">Projects</span>
              <div className="flex items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setVisibleProjectIds(new Set(projects.map((p) => p.id)));
                    setShowGeneral(true);
                  }}
                  className="text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                >
                  All
                </button>
                <span className="text-black/[0.15]">/</span>
                <button
                  type="button"
                  onClick={() => {
                    setVisibleProjectIds(new Set());
                    setShowGeneral(false);
                  }}
                  className="text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                >
                  None
                </button>
              </div>
            </RecessedCardHeader>

            <div className="p-3 space-y-1.5">
              {projects.map((proj) => {
                const checked = visibleProjectIds.has(proj.id);
                return (
                  <label
                    key={proj.id}
                    className="flex items-center gap-2 text-[12px] text-[#1D1D1F] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setVisibleProjectIds((prev) => {
                          const next = new Set(prev);
                          if (e.target.checked) next.add(proj.id);
                          else next.delete(proj.id);
                          return next;
                        });
                      }}
                    />
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: proj.color }}
                    />
                    <span className="truncate">{proj.name}</span>
                  </label>
                );
              })}

              <label className="flex items-center gap-2 text-[12px] text-[#6E6E73] cursor-pointer pt-1.5 border-t border-black/[0.05]">
                <input
                  type="checkbox"
                  checked={showGeneral}
                  onChange={(e) => setShowGeneral(e.target.checked)}
                />
                <span className="h-2 w-2 rounded-full bg-[#86868B] shrink-0" />
                <span>Personal &amp; Follow-ups</span>
              </label>
            </div>
          </RecessedCard>
        </div>

        {/* Main Calendar Body */}
        <div className="min-w-0">
          {view === "timeline" ? (
            <ProjectTimeline
              projects={visibleProjects}
              items={visibleItems}
              anchorDate={anchorDate}
              todayKey={todayKey}
              onSelectItem={handleSelectItem}
            />
          ) : null}

          {view === "month" ? (
            <RecessedCard>
              <div className="grid grid-cols-7 border-b border-black/[0.06] bg-[#F9F9FB] text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#86868B]">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                  <div
                    key={day}
                    className="px-2.5 py-2 border-r border-black/[0.05] last:border-r-0"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {monthDays.map((d) => {
                  const key = format(d, "yyyy-MM-dd");
                  const dayItems = itemsByDay.get(key) ?? [];
                  const isToday = key === todayKey;
                  return (
                    <div
                      key={key}
                      className={cn(
                        "min-h-[108px] border-r border-b border-black/[0.05] p-1.5 space-y-1",
                        !isSameMonth(d, anchorDate) && "bg-[#F9F9FB]/60 text-[#86868B]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            "text-[11px] font-medium px-1.5 py-0.5 rounded-[5px] tabular-nums",
                            isToday ? "bg-[#1D1D1F] text-white" : "text-[#6E6E73]"
                          )}
                        >
                          {format(d, "d")}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEvent(null);
                            setDialogDateKey(key);
                            setDialogOpen(true);
                          }}
                          aria-label={`Add event on ${key}`}
                          className="h-5 w-5 rounded flex items-center justify-center text-[#86868B] hover:bg-[#F2F2F5] hover:text-[#1D1D1F] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {dayItems.slice(0, 3).map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => handleSelectItem(it)}
                            className={cn(
                              "w-full flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-left truncate cursor-pointer",
                              it.isOverdue
                                ? "bg-[#FAE7EA] text-[#7D2F3D]"
                                : "bg-[#F4F4F6] text-[#1D1D1F] hover:bg-[#EAEAEE]"
                            )}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: it.color }}
                            />
                            <span className="truncate">{it.title}</span>
                          </button>
                        ))}
                        {dayItems.length > 3 ? (
                          <p className="text-[10px] text-[#86868B] px-1">
                            +{dayItems.length - 3} more
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </RecessedCard>
          ) : null}

          {view === "week" ? (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
              {weekDays.map((d) => {
                const key = format(d, "yyyy-MM-dd");
                const dayItems = itemsByDay.get(key) ?? [];
                const isToday = key === todayKey;
                return (
                  <RecessedCard
                    key={key}
                    nested
                    className={cn("p-2.5 space-y-2 min-h-[260px]", isToday && "border-[#1D1D1F]")}
                  >
                    <div className="flex items-center justify-between pb-1.5 border-b border-black/[0.06]">
                      <div>
                        <p className="text-[10px] uppercase text-[#86868B]">{format(d, "EEE")}</p>
                        <p className="text-[14px] font-semibold text-[#1D1D1F] tabular-nums">
                          {format(d, "dd MMM")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingEvent(null);
                          setDialogDateKey(key);
                          setDialogOpen(true);
                        }}
                        className="h-6 w-6 rounded flex items-center justify-center text-[#86868B] hover:bg-[#F2F2F5] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {dayItems.length === 0 ? (
                        <p className="text-[11px] text-[#86868B]">Clear</p>
                      ) : (
                        dayItems.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => handleSelectItem(it)}
                            className={cn(
                              "w-full rounded-[8px] border p-2 text-left space-y-1 cursor-pointer",
                              it.isOverdue
                                ? "border-[#E8B8C1] bg-[#FAE7EA]/60"
                                : "border-black/[0.06] bg-white hover:bg-[#F9F9FB]"
                            )}
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: it.color }}
                              />
                              <span className="text-[10px] font-medium text-[#6E6E73]">
                                {it.typeLabel}
                              </span>
                            </div>
                            <p className="text-[12px] font-medium text-[#1D1D1F] leading-snug">
                              {it.title}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </RecessedCard>
                );
              })}
            </div>
          ) : null}

          {view === "agenda" ? (
            <RecessedCard>
              <RecessedCardHeader>
                <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                  <StatusDot tone="mint" />
                  <span>Chronological Agenda</span>
                </span>
                <span className="text-[11px] text-[#86868B] tabular-nums">
                  {visibleItems.length} scheduled
                </span>
              </RecessedCardHeader>

              <div className="p-4 space-y-4">
                {agendaDays.length === 0 ? (
                  <p className="py-8 text-center text-[13px] text-[#86868B]">
                    No scheduled items for the selected projects.
                  </p>
                ) : (
                  agendaDays.map((group) => (
                    <div key={group.dateKey} className="space-y-2">
                      <div className="flex items-center justify-between border-b border-black/[0.06] pb-1">
                        <span className="text-[12px] font-semibold text-[#1D1D1F]">
                          {format(new Date(`${group.dateKey}T10:00:00`), "EEEE, dd MMM yyyy")}
                        </span>
                        {group.dateKey === todayKey ? (
                          <StatusChip tone="mint">Today</StatusChip>
                        ) : group.dateKey < todayKey ? (
                          <StatusChip tone="rose">Past</StatusChip>
                        ) : null}
                      </div>
                      <div className="space-y-1.5">
                        {group.items.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => handleSelectItem(it)}
                            className="w-full flex items-center justify-between gap-2 rounded-[10px] border border-black/[0.06] px-3 py-2 text-left hover:bg-[#F9F9FB] cursor-pointer transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: it.color }}
                              />
                              <div className="min-w-0">
                                <p className="text-[13px] font-medium text-[#1D1D1F] truncate">
                                  {it.title}
                                </p>
                                {it.projectName ? (
                                  <p className="text-[11px] text-[#6E6E73] truncate">
                                    {it.projectName}
                                  </p>
                                ) : null}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {it.isOverdue ? <StatusChip tone="rose">Overdue</StatusChip> : null}
                              <StatusChip tone="neutral">{it.typeLabel}</StatusChip>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </RecessedCard>
          ) : null}
        </div>
      </div>

      <EventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editingEvent}
        defaultDateKey={dialogDateKey}
        projects={projects}
        clients={clients}
      />
    </div>
  );
}
