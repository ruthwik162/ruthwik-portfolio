"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { format } from "date-fns";
import {
  CalendarClock,
  CheckSquare,
  Kanban,
  List,
  Play,
  Plus,
  Repeat,
  Search,
  Square,
  Sun,
} from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { PRIORITIES, TASK_STATUSES } from "@/lib/manage/validation";
import { TopBarViewSwitcher } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  EmptyState,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  Input,
  MetricStrip,
  MetricStripItem,
  RecessedCard,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  Select,
  StatusChip,
  StatusDot,
  type StatusTone,
} from "@/components/manage/ui";
import {
  moveTaskStatusAction,
  startTaskTimerAction,
  stopTimerAction,
} from "@/app/manage/workflow/actions";
import { TaskCreateDialog, type ProjectOption } from "./TaskCreateDialog";
import { TaskDrawer, type WorkflowTaskItem } from "./TaskDrawer";

export interface ActiveTimerInfo {
  entryId: string;
  taskId: string | null;
  projectName: string;
  description: string;
  startedAt: string;
}

const COLUMN_META: Record<
  (typeof TASK_STATUSES)[number],
  { label: string; tone: StatusTone }
> = {
  BACKLOG: { label: "Backlog", tone: "neutral" },
  TODO: { label: "To do", tone: "sky" },
  IN_PROGRESS: { label: "In progress", tone: "peach" },
  IN_REVIEW: { label: "In review", tone: "lilac" },
  DONE: { label: "Done", tone: "mint" },
};

const PRIORITY_TONE: Record<(typeof PRIORITIES)[number], StatusTone> = {
  LOW: "neutral",
  MEDIUM: "sky",
  HIGH: "peach",
  URGENT: "rose",
};

function formatElapsed(startedAtIso: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(startedAtIso).getTime()) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

function TaskBoardCard({
  task,
  isTimerRunning,
  todayKey,
  onSelect,
  onToggleTimer,
}: {
  task: WorkflowTaskItem;
  isTimerRunning: boolean;
  todayKey: string;
  onSelect: () => void;
  onToggleTimer: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style: React.CSSProperties | undefined = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const doneSubtasks = task.subtasks.filter((s) => s.completed).length;
  const dueKey = task.dueDate ? task.dueDate.slice(0, 10) : null;
  const isOverdue = Boolean(dueKey && dueKey < todayKey && task.status !== "DONE");

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "rounded-[13px] border border-black/[0.06] bg-white p-2.5 space-y-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] cursor-grab active:cursor-grabbing transition-shadow",
        isDragging && "opacity-80 shadow-[var(--m-shadow-popover)] z-20"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onSelect}
          className="text-left text-[13px] font-medium text-[#1D1D1F] hover:underline leading-snug cursor-pointer"
        >
          {task.title}
        </button>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onToggleTimer}
          aria-label={isTimerRunning ? "Stop timer" : "Start timer"}
          title={isTimerRunning ? "Stop timer" : "Start timer"}
          className={cn(
            "h-6 w-6 rounded-[6px] border flex items-center justify-center shrink-0 cursor-pointer transition-colors",
            isTimerRunning
              ? "bg-[#1D1D1F] border-[#1D1D1F] text-white"
              : "bg-white border-black/[0.08] text-[#6E6E73] hover:bg-[#F4F4F6]"
          )}
        >
          {isTimerRunning ? <Square className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
        </button>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-[#6E6E73]">
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: task.projectColor }}
        />
        <span className="truncate">{task.projectName}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-black/[0.05]">
        <div className="flex items-center gap-1">
          <StatusChip tone={PRIORITY_TONE[task.priority]}>{task.priority}</StatusChip>
          {task.recurrence !== "NONE" ? (
            <StatusChip tone="lilac" title={`Repeats ${task.recurrence.toLowerCase()}`}>
              <Repeat className="h-2.5 w-2.5" />
            </StatusChip>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#6E6E73]">
          {task.subtasks.length > 0 ? (
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <CheckSquare className="h-3 w-3" />
              {doneSubtasks}/{task.subtasks.length}
            </span>
          ) : null}
          {task.dueDate ? (
            <StatusChip tone={isOverdue ? "rose" : "neutral"}>
              <CalendarClock className="h-2.5 w-2.5" />
              <span>{format(new Date(task.dueDate), "dd MMM")}</span>
            </StatusChip>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function TaskBoardColumn({
  status,
  tasks,
  activeTimerTaskId,
  todayKey,
  onSelectTask,
  onToggleTimer,
  onQuickAdd,
}: {
  status: (typeof TASK_STATUSES)[number];
  tasks: WorkflowTaskItem[];
  activeTimerTaskId: string | null;
  todayKey: string;
  onSelectTask: (task: WorkflowTaskItem) => void;
  onToggleTimer: (task: WorkflowTaskItem) => void;
  onQuickAdd: (status: (typeof TASK_STATUSES)[number]) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = COLUMN_META[status];

  return (
    <RecessedCard
      nested
      className={cn(
        "w-[264px] shrink-0 bg-[#F9F9FB] flex flex-col min-h-[420px] transition-colors",
        isOver && "bg-[#EFEFF4] border-black/[0.2]"
      )}
    >
      <div ref={setNodeRef} className="flex flex-col flex-1">
        <RecessedCardHeader className="bg-white/80 px-3 py-2">
          <div className="flex items-center gap-1.5">
            <StatusChip tone={meta.tone}>{meta.label}</StatusChip>
            <span className="text-[11px] font-medium text-[#86868B] tabular-nums">
              {tasks.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onQuickAdd(status)}
            aria-label={`Add task to ${meta.label}`}
            className="h-6 w-6 rounded-[6px] flex items-center justify-center text-[#86868B] hover:bg-[#F2F2F5] hover:text-[#1D1D1F] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </RecessedCardHeader>

        <div className="space-y-2 p-2.5 flex-1">
          {tasks.map((task) => (
            <TaskBoardCard
              key={task.id}
              task={task}
              isTimerRunning={activeTimerTaskId === task.id}
              todayKey={todayKey}
              onSelect={() => onSelectTask(task)}
              onToggleTimer={() => onToggleTimer(task)}
            />
          ))}
        </div>
      </div>
    </RecessedCard>
  );
}

export function WorkflowWorkspace({
  initialTasks,
  projects,
  activeTimer,
  todayKey,
  weekEndKey,
}: {
  initialTasks: WorkflowTaskItem[];
  projects: ProjectOption[];
  activeTimer: ActiveTimerInfo | null;
  todayKey: string;
  weekEndKey: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [view, setView] = React.useState<"board" | "list" | "myday">("board");
  const [search, setSearch] = React.useState("");
  const [projectFilter, setProjectFilter] = React.useState("ALL");
  const [priorityFilter, setPriorityFilter] = React.useState("ALL");
  const [dueFilter, setDueFilter] = React.useState("ALL");
  const [createOpen, setCreateOpen] = React.useState(searchParams.get("new") === "1");
  const [createStatus, setCreateStatus] =
    React.useState<(typeof TASK_STATUSES)[number]>("TODO");
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  const [optimisticTasks, addOptimisticMove] = React.useOptimistic(
    initialTasks,
    (state, update: { taskId: string; status: (typeof TASK_STATUSES)[number] }) =>
      state.map((t) => (t.id === update.taskId ? { ...t, status: update.status } : t))
  );

  React.useEffect(() => {
    if (!activeTimer) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimer]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const filteredTasks = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return optimisticTasks.filter((t) => {
      if (projectFilter !== "ALL" && t.projectId !== projectFilter) return false;
      if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;

      const dueKey = t.dueDate ? t.dueDate.slice(0, 10) : null;
      if (dueFilter === "OVERDUE" && (!dueKey || dueKey >= todayKey || t.status === "DONE")) {
        return false;
      }
      if (dueFilter === "TODAY" && dueKey !== todayKey) return false;
      if (dueFilter === "THIS_WEEK" && (!dueKey || dueKey > weekEndKey)) return false;
      if (dueFilter === "NO_DATE" && dueKey !== null) return false;

      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.projectName.toLowerCase().includes(q) ||
        t.labels.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [optimisticTasks, search, projectFilter, priorityFilter, dueFilter, todayKey, weekEndKey]);

  const selectedTask = React.useMemo(
    () => optimisticTasks.find((t) => t.id === selectedTaskId) ?? null,
    [optimisticTasks, selectedTaskId]
  );

  function handleMoveTask(taskId: string, nextStatus: (typeof TASK_STATUSES)[number]) {
    setErrorMsg(null);
    React.startTransition(async () => {
      addOptimisticMove({ taskId, status: nextStatus });
      const res = await moveTaskStatusAction({ taskId, status: nextStatus });
      if (!res.ok) {
        setErrorMsg(res.error);
      }
      router.refresh();
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const taskId = String(active.id);
    const nextStatus = String(over.id) as (typeof TASK_STATUSES)[number];
    const current = optimisticTasks.find((t) => t.id === taskId);
    if (!current || current.status === nextStatus) return;
    if (TASK_STATUSES.includes(nextStatus)) {
      handleMoveTask(taskId, nextStatus);
    }
  }

  async function handleToggleTimer(task: WorkflowTaskItem) {
    if (activeTimer && activeTimer.taskId === task.id) {
      await stopTimerAction(activeTimer.entryId);
    } else {
      await startTaskTimerAction(task.id);
    }
    router.refresh();
  }

  const openCount = optimisticTasks.filter((t) => t.status !== "DONE").length;
  const inProgressCount = optimisticTasks.filter((t) => t.status === "IN_PROGRESS").length;
  const myDayOverdue = filteredTasks.filter(
    (t) => t.status !== "DONE" && t.dueDate && t.dueDate.slice(0, 10) < todayKey
  );
  const myDayToday = filteredTasks.filter(
    (t) => t.status !== "DONE" && t.dueDate && t.dueDate.slice(0, 10) === todayKey
  );
  const myDayRecurring = filteredTasks.filter(
    (t) => t.status !== "DONE" && t.recurrence !== "NONE"
  );

  const viewPill = (
    <SegmentedControl
      size="xs"
      value={view}
      onChange={setView}
      options={[
        { id: "board", label: "Board", icon: <Kanban className="h-3 w-3" /> },
        { id: "list", label: "List", icon: <List className="h-3 w-3" /> },
        { id: "myday", label: "My Day", icon: <Sun className="h-3 w-3" /> },
      ]}
    />
  );

  return (
    <div className="space-y-5 w-full">
      <TopBarViewSwitcher>{viewPill}</TopBarViewSwitcher>

      <SectionHeader
        title="Workflow"
        subtitle="Execution across all projects with built-in task timer & recurring maintenance."
        info="Drag tasks across stages, run billable timers, or focus on My Day priorities."
        icon={<Kanban className="h-3.5 w-3.5" />}
        actions={
          <>
            <div className="lg:hidden">{viewPill}</div>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setCreateStatus("TODO");
                setCreateOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New task</span>
            </Button>
          </>
        }
      />

      <MetricStrip columns={4}>
        <MetricStripItem
          label="Open Queue"
          value={String(openCount)}
          info="All non-completed deliverables across active projects."
          trailing={<span>{optimisticTasks.length} total</span>}
        />
        <MetricStripItem
          label="In Progress"
          value={String(inProgressCount)}
          info="Tasks currently being executed."
          badge={<StatusChip tone="peach">Active</StatusChip>}
        />
        <MetricStripItem
          label="Due Today"
          value={String(myDayToday.length)}
          info="Filtered tasks scheduled for completion today."
        />
        <MetricStripItem
          label="Overdue"
          value={String(myDayOverdue.length)}
          info="Filtered tasks past their due date."
          badge={
            <StatusChip tone={myDayOverdue.length > 0 ? "rose" : "mint"}>
              {myDayOverdue.length > 0 ? "Needs focus" : "On schedule"}
            </StatusChip>
          }
        />
      </MetricStrip>

      {/* Live Active Timer Strip */}
      {activeTimer ? (
        <RecessedCard
          nested
          className="bg-[#F9F9FB] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-2 w-2 rounded-full bg-[#16A34A] animate-pulse shrink-0" />
            <span className="text-[12.5px] font-semibold text-[#1D1D1F] tabular-nums">
              {formatElapsed(activeTimer.startedAt, nowMs)}
            </span>
            <span className="text-[12px] text-[#6E6E73] truncate">
              {activeTimer.projectName} — {activeTimer.description}
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={async () => {
              await stopTimerAction(activeTimer.entryId);
              router.refresh();
            }}
          >
            <Square className="h-3 w-3" />
            <span>Stop &amp; log</span>
          </Button>
        </RecessedCard>
      ) : null}

      <SectionRaiser />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px] max-w-[280px]">
          <Search className="h-3.5 w-3.5 text-[#9A9A96] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tasks, labels, project..."
            className="pl-7"
          />
        </div>
        <div className="w-[170px]">
          <Select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
            <option value="ALL">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-[130px]">
          <Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="ALL">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-[140px]">
          <Select value={dueFilter} onChange={(e) => setDueFilter(e.target.value)}>
            <option value="ALL">Any due date</option>
            <option value="OVERDUE">Overdue</option>
            <option value="TODAY">Due today</option>
            <option value="THIS_WEEK">This week</option>
            <option value="NO_DATE">No due date</option>
          </Select>
        </div>
      </div>

      {errorMsg ? (
        <div className="rounded-[10px] bg-[#FAE7EA] px-3 py-2 text-[12px] text-[#7D2F3D]">
          {errorMsg}
        </div>
      ) : null}

      {optimisticTasks.length === 0 ? (
        <EmptyState
          icon={<Kanban className="h-4 w-4" />}
          title="No tasks yet"
          description="Create your first task to track work across projects, subtasks, and billable time."
          action={
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setCreateStatus("TODO");
                setCreateOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add task</span>
            </Button>
          }
        />
      ) : view === "board" ? (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="flex items-start gap-3 overflow-x-auto pb-2">
            {TASK_STATUSES.map((status) => (
              <TaskBoardColumn
                key={status}
                status={status}
                tasks={filteredTasks.filter((t) => t.status === status)}
                activeTimerTaskId={activeTimer?.taskId ?? null}
                todayKey={todayKey}
                onSelectTask={(t) => setSelectedTaskId(t.id)}
                onToggleTimer={handleToggleTimer}
                onQuickAdd={(st) => {
                  setCreateStatus(st);
                  setCreateOpen(true);
                }}
              />
            ))}
          </div>
        </DndContext>
      ) : view === "list" ? (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone="sky" />
              <span>Task Queue</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">
                ({filteredTasks.length})
              </span>
            </span>
            <span className="text-[11px] text-[#86868B]">Click title to edit details</span>
          </RecessedCardHeader>

          {filteredTasks.length === 0 ? (
            <EnterpriseTableEmpty title="No matching tasks" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-4">Task</span>
                <span className="col-span-2">Project</span>
                <span className="col-span-2">Stage</span>
                <span className="col-span-1">Priority</span>
                <span className="col-span-1">Due</span>
                <span className="col-span-2 text-right">Timer</span>
              </EnterpriseTableHead>
              <EnterpriseTableBody>
                {filteredTasks.map((t) => {
                  const running = activeTimer?.taskId === t.id;
                  const overdue = Boolean(
                    t.dueDate && t.dueDate.slice(0, 10) < todayKey && t.status !== "DONE"
                  );
                  return (
                    <EnterpriseTableRow key={t.id}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <div className="md:col-span-4 min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedTaskId(t.id)}
                            className="font-medium text-[13px] text-[#1D1D1F] hover:underline text-left cursor-pointer truncate block w-full"
                          >
                            {t.title}
                          </button>
                        </div>

                        <div className="md:col-span-2 min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-[12px] text-[#6E6E73] truncate max-w-full">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: t.projectColor }}
                            />
                            <span className="truncate">{t.projectName}</span>
                          </span>
                        </div>

                        <div className="md:col-span-2">
                          <select
                            aria-label={`Status for ${t.title}`}
                            value={t.status}
                            onChange={(e) =>
                              handleMoveTask(t.id, e.target.value as (typeof TASK_STATUSES)[number])
                            }
                            className="h-6 rounded-[6px] border border-black/[0.08] bg-white px-1.5 text-[11px] text-[#1D1D1F]"
                          >
                            {TASK_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {COLUMN_META[st].label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="md:col-span-1">
                          <StatusChip tone={PRIORITY_TONE[t.priority]}>{t.priority}</StatusChip>
                        </div>

                        <div className="md:col-span-1">
                          {t.dueDate ? (
                            <StatusChip tone={overdue ? "rose" : "neutral"}>
                              {format(new Date(t.dueDate), "dd MMM")}
                            </StatusChip>
                          ) : (
                            <span className="text-[#86868B] text-[12px]">—</span>
                          )}
                        </div>

                        <div className="md:col-span-2 flex justify-end">
                          <Button
                            variant={running ? "primary" : "subtle"}
                            size="sm"
                            onClick={() => handleToggleTimer(t)}
                          >
                            {running ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                            <span>{running ? "Stop" : "Start"}</span>
                          </Button>
                        </div>
                      </div>
                    </EnterpriseTableRow>
                  );
                })}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      ) : (
        /* My Day view using Overview RecessedCard + EnterpriseTableBody */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[
            { title: "Overdue", items: myDayOverdue, tone: "rose" as StatusTone },
            { title: "Due today", items: myDayToday, tone: "peach" as StatusTone },
            { title: "Recurring maintenance", items: myDayRecurring, tone: "lilac" as StatusTone },
          ].map((section) => (
            <RecessedCard key={section.title}>
              <RecessedCardHeader>
                <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                  <StatusDot tone={section.tone} />
                  <span>{section.title}</span>
                </span>
                <StatusChip tone={section.tone}>{section.items.length}</StatusChip>
              </RecessedCardHeader>

              {section.items.length === 0 ? (
                <EnterpriseTableEmpty title="Nothing queued" subtitle="Clear for now." />
              ) : (
                <EnterpriseTableBody>
                  {section.items.map((t) => (
                    <EnterpriseTableRow key={t.id} padding="compact">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTaskId(t.id)}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <p className="text-[12.5px] font-medium text-[#1D1D1F] truncate">
                            {t.title}
                          </p>
                          <p className="text-[11px] text-[#86868B] truncate">{t.projectName}</p>
                        </button>
                        <Button
                          variant="subtle"
                          size="sm"
                          onClick={() => handleMoveTask(t.id, "DONE")}
                        >
                          Done
                        </Button>
                      </div>
                    </EnterpriseTableRow>
                  ))}
                </EnterpriseTableBody>
              )}
            </RecessedCard>
          ))}
        </div>
      )}

      <TaskCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        projects={projects}
        defaultStatus={createStatus}
      />

      <TaskDrawer
        task={selectedTask}
        projects={projects}
        activeTimerEntryId={activeTimer?.entryId ?? null}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
