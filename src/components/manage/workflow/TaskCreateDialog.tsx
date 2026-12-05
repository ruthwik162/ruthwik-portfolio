"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/manage/ui/Dialog";
import { Button } from "@/components/manage/ui/Button";
import { Input, Select, Textarea } from "@/components/manage/ui/Input";
import { PRIORITIES, RECURRENCE_TYPES, TASK_STATUSES } from "@/lib/manage/validation";
import { createTaskAction } from "@/app/manage/workflow/actions";

export interface ProjectOption {
  id: string;
  name: string;
  color: string;
}

function TaskCreateBody({
  projects,
  defaultStatus,
  onOpenChange,
}: {
  projects: ProjectOption[];
  defaultStatus: (typeof TASK_STATUSES)[number];
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [projectId, setProjectId] = React.useState(projects[0]?.id ?? "");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [status, setStatus] = React.useState<(typeof TASK_STATUSES)[number]>(defaultStatus);
  const [priority, setPriority] = React.useState<(typeof PRIORITIES)[number]>("MEDIUM");
  const [dueDate, setDueDate] = React.useState("");
  const [estimateMinutes, setEstimateMinutes] = React.useState("");
  const [recurrence, setRecurrence] =
    React.useState<(typeof RECURRENCE_TYPES)[number]>("NONE");
  const [labels, setLabels] = React.useState("");
  const [attachmentLinks, setAttachmentLinks] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!projectId) {
      setError("Please create or select a project first.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await createTaskAction({
        projectId,
        title,
        description,
        status,
        priority,
        dueDate,
        estimateMinutes: estimateMinutes ? Number(estimateMinutes) : undefined,
        recurrence,
        labels,
        attachmentLinks,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onOpenChange(false);
      router.refresh();
    } catch {
      setError("Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[#252525]">Project *</label>
        <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[#252525]">Title *</label>
        <Input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Implement conflict-free booking slots"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Column</label>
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
          <label className="block text-[12px] font-medium text-[#252525]">Priority</label>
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
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Due date</label>
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Estimate (min)</label>
          <Input
            type="number"
            min={0}
            value={estimateMinutes}
            onChange={(e) => setEstimateMinutes(e.target.value)}
            placeholder="90"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Recurrence</label>
          <Select
            value={recurrence}
            onChange={(e) =>
              setRecurrence(e.target.value as (typeof RECURRENCE_TYPES)[number])
            }
          >
            <option value="NONE">One-off</option>
            <option value="WEEKLY">Weekly (maintenance)</option>
            <option value="MONTHLY">Monthly (maintenance)</option>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">
            Labels (comma-separated)
          </label>
          <Input
            value={labels}
            onChange={(e) => setLabels(e.target.value)}
            placeholder="backend, qa, client-review"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[#252525]">Description</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Acceptance criteria, notes, edge cases..."
        />
      </div>

      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[#252525]">
          Attachment links (one URL per line)
        </label>
        <Textarea
          className="min-h-[54px]"
          value={attachmentLinks}
          onChange={(e) => setAttachmentLinks(e.target.value)}
          placeholder="https://figma.com/..."
        />
      </div>

      {error ? (
        <div className="rounded-[8px] bg-[#FAE7EA] px-2.5 py-2 text-[12px] text-[#7D2F3D]">
          {error}
        </div>
      ) : null}

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EDEDEA]">
        <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="md" disabled={submitting}>
          {submitting ? "Creating..." : "Create task"}
        </Button>
      </div>
    </form>
  );
}

export function TaskCreateDialog({
  open,
  onOpenChange,
  projects,
  defaultStatus = "TODO",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: ProjectOption[];
  defaultStatus?: (typeof TASK_STATUSES)[number];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="New task"
        description="Add execution work tied to a project, estimate, and optional recurrence."
      >
        {open ? (
          <TaskCreateBody
            key={defaultStatus}
            projects={projects}
            defaultStatus={defaultStatus}
            onOpenChange={onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
