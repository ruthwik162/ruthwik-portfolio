"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  CheckSquare,
  Clock,
  ExternalLink,
  Play,
  Plus,
  Send,
  Square,
  Trash2,
} from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { Dialog, DialogContent } from "@/components/manage/ui/Dialog";
import { Button } from "@/components/manage/ui/Button";
import { Input, Select, Textarea } from "@/components/manage/ui/Input";
import { StatusChip } from "@/components/manage/ui/StatusChip";
import { PRIORITIES, RECURRENCE_TYPES, TASK_STATUSES } from "@/lib/manage/validation";
import {
  addSubtaskAction,
  createManualTimeEntryAction,
  deleteSubtaskAction,
  deleteTaskAction,
  deleteTimeEntryAction,
  startTaskTimerAction,
  stopTimerAction,
  toggleSubtaskAction,
  updateTaskAction,
} from "@/app/manage/workflow/actions";
import { addEntityCommentAction } from "@/app/manage/clients/actions";
import type { ProjectOption } from "./TaskCreateDialog";

export interface WorkflowTaskItem {
  id: string;
  projectId: string;
  projectName: string;
  projectColor: string;
  title: string;
  description: string | null;
  status: (typeof TASK_STATUSES)[number];
  priority: (typeof PRIORITIES)[number];
  dueDate: string | null;
  estimateMinutes: number | null;
  recurrence: (typeof RECURRENCE_TYPES)[number];
  attachmentLinks: string[];
  labels: string[];
  subtasks: Array<{ id: string; title: string; completed: boolean }>;
  timeEntries: Array<{
    id: string;
    description: string | null;
    startedAt: string;
    endedAt: string | null;
    durationMinutes: number;
    billable: boolean;
  }>;
  comments: Array<{
    id: string;
    authorName: string;
    body: string;
    createdAt: string;
  }>;
}

function TaskDrawerBody({
  task,
  projects,
  activeTimerEntryId,
  onClose,
}: {
  task: WorkflowTaskItem;
  projects: ProjectOption[];
  activeTimerEntryId: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [projectId, setProjectId] = React.useState(task.projectId);
  const [title, setTitle] = React.useState(task.title);
  const [description, setDescription] = React.useState(task.description ?? "");
  const [status, setStatus] = React.useState(task.status);
  const [priority, setPriority] = React.useState(task.priority);
  const [dueDate, setDueDate] = React.useState(task.dueDate ? task.dueDate.slice(0, 10) : "");
  const [estimateMinutes, setEstimateMinutes] = React.useState(
    task.estimateMinutes ? String(task.estimateMinutes) : ""
  );
  const [recurrence, setRecurrence] = React.useState(task.recurrence);
  const [labels, setLabels] = React.useState(task.labels.join(", "));
  const [links, setLinks] = React.useState(task.attachmentLinks.join("\n"));

  const [newSubtask, setNewSubtask] = React.useState("");
  const [manualMins, setManualMins] = React.useState("");
  const [manualDesc, setManualDesc] = React.useState("");
  const [commentBody, setCommentBody] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const runningOnThisTask = task.timeEntries.find(
    (te) => te.id === activeTimerEntryId && te.endedAt === null
  );
  const totalLoggedMinutes = task.timeEntries.reduce((s, te) => s + te.durationMinutes, 0);

  async function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await updateTaskAction({
      id: task.id,
      projectId,
      title,
      description,
      status,
      priority,
      dueDate,
      estimateMinutes: estimateMinutes ? Number(estimateMinutes) : undefined,
      recurrence,
      labels,
      attachmentLinks: links,
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Top timer & delete strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#EDEDEA] bg-[#F5F5F3]/70 px-3 py-2">
        <div className="flex items-center gap-2 text-[12px]">
          <Clock className="h-3.5 w-3.5 text-[#6B6B68]" />
          <span className="font-medium text-[#252525] tabular-nums">
            {Math.floor(totalLoggedMinutes / 60)}h {totalLoggedMinutes % 60}m logged
          </span>
          {task.estimateMinutes ? (
            <span className="text-[#9A9A96]">/ {task.estimateMinutes}m est.</span>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          {runningOnThisTask ? (
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await stopTimerAction(runningOnThisTask.id);
                setBusy(false);
                router.refresh();
              }}
            >
              <Square className="h-3 w-3" />
              <span>Stop timer</span>
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await startTaskTimerAction(task.id);
                setBusy(false);
                router.refresh();
              }}
            >
              <Play className="h-3 w-3" />
              <span>Start timer</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Delete task"
            onClick={async () => {
              await deleteTaskAction(task.id);
              onClose();
              router.refresh();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main metadata form */}
      <form onSubmit={handleSaveDetails} className="space-y-3">
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-[#6B6B68]">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#6B6B68]">Project</label>
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#6B6B68]">Column</label>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as (typeof TASK_STATUSES)[number])}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#6B6B68]">Priority</label>
            <Select
              value={priority}
              onChange={(e) => setPriority(e.target.value as (typeof PRIORITIES)[number])}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#6B6B68]">Due date</label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#6B6B68]">Est (min)</label>
            <Input
              type="number"
              min={0}
              value={estimateMinutes}
              onChange={(e) => setEstimateMinutes(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#6B6B68]">Recurrence</label>
            <Select
              value={recurrence}
              onChange={(e) =>
                setRecurrence(e.target.value as (typeof RECURRENCE_TYPES)[number])
              }
            >
              <option value="NONE">One-off</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-medium text-[#6B6B68]">Labels</label>
            <Input value={labels} onChange={(e) => setLabels(e.target.value)} />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-[#6B6B68]">Description</label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-[#6B6B68]">
            Attachment links (one URL per line)
          </label>
          <Textarea
            className="min-h-[48px]"
            value={links}
            onChange={(e) => setLinks(e.target.value)}
          />
          {task.attachmentLinks.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {task.attachmentLinks.map((url) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-[6px] border border-[#EDEDEA] bg-[#F5F5F3] px-2 py-0.5 text-[11px] text-[#252525] hover:bg-[#EDEDEA]"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span className="max-w-[180px] truncate">{url}</span>
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <Button type="submit" variant="primary" size="sm" disabled={busy}>
          {busy ? "Saving..." : "Save task details"}
        </Button>
      </form>

      {/* Subtasks */}
      <div className="pt-3 border-t border-[#EDEDEA] space-y-2">
        <p className="text-[12px] font-semibold text-[#252525] flex items-center gap-1.5">
          <CheckSquare className="h-3.5 w-3.5" />
          <span>
            Subtasks ({task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length})
          </span>
        </p>

        <div className="space-y-1.5">
          {task.subtasks.map((st) => (
            <div
              key={st.id}
              className="flex items-center justify-between gap-2 rounded-[8px] border border-[#EDEDEA] px-2.5 py-1.5"
            >
              <label className="flex items-center gap-2 text-[12px] text-[#252525] cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={st.completed}
                  onChange={async (e) => {
                    await toggleSubtaskAction(st.id, e.target.checked);
                    router.refresh();
                  }}
                />
                <span className={cn(st.completed && "line-through text-[#9A9A96]")}>
                  {st.title}
                </span>
              </label>
              <button
                type="button"
                aria-label="Remove subtask"
                onClick={async () => {
                  await deleteSubtaskAction(st.id);
                  router.refresh();
                }}
                className="text-[#9A9A96] hover:text-[#252525] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newSubtask.trim()) return;
            setBusy(true);
            await addSubtaskAction(task.id, newSubtask);
            setNewSubtask("");
            setBusy(false);
            router.refresh();
          }}
          className="flex items-center gap-2"
        >
          <Input
            placeholder="Add subtask..."
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
          />
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            <Plus className="h-3 w-3" />
            <span>Add</span>
          </Button>
        </form>
      </div>

      {/* Time Log */}
      <div className="pt-3 border-t border-[#EDEDEA] space-y-2">
        <p className="text-[12px] font-semibold text-[#252525]">Time log</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!manualMins) return;
            setBusy(true);
            await createManualTimeEntryAction({
              projectId: task.projectId,
              taskId: task.id,
              description: manualDesc || task.title,
              durationMinutes: Number(manualMins),
              billable: true,
            });
            setManualMins("");
            setManualDesc("");
            setBusy(false);
            router.refresh();
          }}
          className="grid grid-cols-[88px_1fr_auto] gap-2"
        >
          <Input
            type="number"
            min={1}
            placeholder="Minutes"
            value={manualMins}
            onChange={(e) => setManualMins(e.target.value)}
          />
          <Input
            placeholder="Session note"
            value={manualDesc}
            onChange={(e) => setManualDesc(e.target.value)}
          />
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            Log time
          </Button>
        </form>

        {task.timeEntries.length > 0 ? (
          <div className="space-y-1">
            {task.timeEntries.map((te) => (
              <div
                key={te.id}
                className="flex items-center justify-between rounded-[8px] bg-[#F5F5F3]/70 px-2.5 py-1.5 text-[12px]"
              >
                <span className="text-[#252525] truncate">
                  {te.description || "Work session"} ·{" "}
                  <span className="text-[#9A9A96]">
                    {format(new Date(te.startedAt), "dd MMM, HH:mm")}
                  </span>
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {te.endedAt === null ? (
                    <StatusChip tone="mint">Running</StatusChip>
                  ) : (
                    <span className="tabular-nums font-medium">{te.durationMinutes}m</span>
                  )}
                  <button
                    type="button"
                    aria-label="Delete time entry"
                    onClick={async () => {
                      await deleteTimeEntryAction(te.id);
                      router.refresh();
                    }}
                    className="text-[#9A9A96] hover:text-[#252525] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Comments */}
      <div className="pt-3 border-t border-[#EDEDEA] space-y-2">
        <p className="text-[12px] font-semibold text-[#252525]">Comments</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!commentBody.trim()) return;
            setBusy(true);
            await addEntityCommentAction({
              entityType: "TASK",
              entityId: task.id,
              body: commentBody,
            });
            setCommentBody("");
            setBusy(false);
            router.refresh();
          }}
          className="flex items-center gap-2"
        >
          <Input
            placeholder="Write a comment..."
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
          />
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            <Send className="h-3 w-3" />
          </Button>
        </form>
        {task.comments.map((c) => (
          <div key={c.id} className="rounded-[8px] border border-[#EDEDEA] px-2.5 py-1.5 text-[12px]">
            <div className="flex items-center justify-between text-[11px] text-[#9A9A96]">
              <span>{c.authorName}</span>
              <span>{format(new Date(c.createdAt), "dd MMM, HH:mm")}</span>
            </div>
            <p className="text-[#252525] mt-0.5">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TaskDrawer({
  task,
  projects,
  activeTimerEntryId,
  onClose,
}: {
  task: WorkflowTaskItem | null;
  projects: ProjectOption[];
  activeTimerEntryId: string | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={Boolean(task)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-[640px]"
        title={task ? task.title : "Task"}
        description={task ? `${task.projectName} · ${task.status.replaceAll("_", " ")}` : undefined}
      >
        {task ? (
          <TaskDrawerBody
            key={task.id}
            task={task}
            projects={projects}
            activeTimerEntryId={activeTimerEntryId}
            onClose={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
