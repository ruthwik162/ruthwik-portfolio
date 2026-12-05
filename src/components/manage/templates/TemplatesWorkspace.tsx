"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Layers, Play, Plus, Trash2 } from "@/components/manage/ui/Icons";
import {
  Button,
  Dialog,
  DialogContent,
  EmptyState,
  Input,
  MetricStrip,
  MetricStripItem,
  RecessedCard,
  RecessedCardFooter,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  Select,
  StatusChip,
  StatusDot,
  Textarea,
} from "@/components/manage/ui";
import {
  applyTemplateToProjectAction,
  createTemplateAction,
  deleteTemplateAction,
} from "@/app/manage/templates/actions";

export interface TemplateRow {
  id: string;
  kind: string;
  name: string;
  subject: string | null;
  previewText: string;
}

const KINDS = [
  "CHECKLIST",
  "TASK_SET",
  "EMAIL_REMINDER",
  "INVOICE_NOTE",
  "PROPOSAL",
  "CONTRACT",
] as const;

type KindTab = "ALL" | (typeof KINDS)[number];

export function TemplatesWorkspace({
  templates,
  projects,
}: {
  templates: TemplateRow[];
  projects: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [kindFilter, setKindFilter] = React.useState<KindTab>("ALL");
  const [kind, setKind] = React.useState<(typeof KINDS)[number]>("CHECKLIST");
  const [name, setName] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [content, setContent] = React.useState("");
  const [applyTarget, setApplyTarget] = React.useState<TemplateRow | null>(null);
  const [targetProjectId, setTargetProjectId] = React.useState(projects[0]?.id ?? "");
  const [notice, setNotice] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const filtered = templates.filter((t) => kindFilter === "ALL" || t.kind === kindFilter);
  const workflowCount = templates.filter(
    (t) => t.kind === "CHECKLIST" || t.kind === "TASK_SET"
  ).length;
  const docsCount = templates.filter(
    (t) => t.kind === "PROPOSAL" || t.kind === "CONTRACT" || t.kind === "INVOICE_NOTE"
  ).length;

  return (
    <div className="space-y-5 w-full">
      <SectionHeader
        title="Templates"
        subtitle="Reusable proposals, contracts, invoice terms, email reminders, and project task/checklist sets."
        info="Apply checklist or task-set blueprints directly to active projects with one click."
        icon={<Layers className="h-3.5 w-3.5" />}
        actions={
          <Button variant="primary" size="md" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>New template</span>
          </Button>
        }
      />

      <MetricStrip columns={3}>
        <MetricStripItem
          label="Saved Blueprints"
          value={String(templates.length)}
          info="All reusable studio templates and checklists."
        />
        <MetricStripItem
          label="Checklists & Tasks"
          value={String(workflowCount)}
          info="Operational sets deployable straight to project workflows."
          badge={<StatusChip tone="mint">Applicable</StatusChip>}
        />
        <MetricStripItem
          label="Commercial Docs"
          value={String(docsCount)}
          info="Proposals, contracts, and standard invoice terms."
          trailing={<span>{projects.length} target projects</span>}
        />
      </MetricStrip>

      <SectionRaiser />

      <div>
        <SegmentedControl
          value={kindFilter}
          onChange={setKindFilter}
          options={[
            { id: "ALL", label: "All", count: templates.length },
            ...KINDS.map((k) => ({
              id: k,
              label: k.replaceAll("_", " "),
              count: templates.filter((t) => t.kind === k).length,
            })),
          ]}
        />
      </div>

      {notice ? (
        <div className="rounded-[10px] border border-[#D1FAE5] bg-[#E4F3EA] px-3 py-2 text-[12px] text-[#1F5E3B]">
          {notice}
        </div>
      ) : null}

      {templates.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-4 w-4" />}
          title="No templates yet"
          description="Save repeatable checklists, task sets, and email reminder templates."
          action={
            <Button variant="primary" size="md" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Create template</span>
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-4 w-4" />}
          title="No templates in this category"
          description="Create a template of this type or switch back to All."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tpl) => {
            const applicable =
              (tpl.kind === "CHECKLIST" || tpl.kind === "TASK_SET") && projects.length > 0;
            return (
              <RecessedCard key={tpl.id} className="flex flex-col justify-between">
                <RecessedCardHeader>
                  <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                    <StatusDot tone={applicable ? "mint" : "lilac"} />
                    <StatusChip tone="lilac">{tpl.kind.replaceAll("_", " ")}</StatusChip>
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete template"
                    onClick={async () => {
                      await deleteTemplateAction(tpl.id);
                      router.refresh();
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </RecessedCardHeader>

                <div className="p-4 flex-1 space-y-2">
                  <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                    {tpl.name}
                  </h2>
                  {tpl.subject ? (
                    <p className="text-[11.5px] font-medium text-[#6E6E73]">
                      Subject: {tpl.subject}
                    </p>
                  ) : null}
                  <p className="text-[12px] text-[#6E6E73] whitespace-pre-line line-clamp-4 leading-relaxed">
                    {tpl.previewText}
                  </p>
                </div>

                <RecessedCardFooter>
                  <span className="text-[#86868B]">
                    {applicable ? "Ready for project deploy" : "Reference copy"}
                  </span>
                  {applicable ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setApplyTarget(tpl);
                        setTargetProjectId(projects[0]?.id ?? "");
                      }}
                    >
                      <Play className="h-3 w-3" />
                      <span>Apply</span>
                    </Button>
                  ) : null}
                </RecessedCardFooter>
              </RecessedCard>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="New template">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const res = await createTemplateAction({ kind, name, subject, content });
              setBusy(false);
              if (res.ok) {
                setOpen(false);
                setName("");
                setSubject("");
                setContent("");
                router.refresh();
              }
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <Select
                value={kind}
                onChange={(e) => setKind(e.target.value as (typeof KINDS)[number])}
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k.replaceAll("_", " ")}
                  </option>
                ))}
              </Select>
              <Input
                required
                placeholder="Template name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {kind === "EMAIL_REMINDER" || kind === "PROPOSAL" ? (
              <Input
                placeholder="Subject line"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            ) : null}

            <Textarea
              required
              placeholder={
                kind === "CHECKLIST" || kind === "TASK_SET"
                  ? "One item per line..."
                  : "Template body..."
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EDEDEA]">
              <Button variant="secondary" size="md" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                Save template
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(applyTarget)} onOpenChange={(o) => !o && setApplyTarget(null)}>
        <DialogContent title={`Apply "${applyTarget?.name}"`}>
          {applyTarget ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                const res = await applyTemplateToProjectAction(applyTarget.id, targetProjectId);
                setBusy(false);
                if (res.ok) {
                  setApplyTarget(null);
                  setNotice(
                    `Added ${res.data?.count ?? 0} items from "${applyTarget.name}" to project.`
                  );
                  router.refresh();
                }
              }}
              className="space-y-3"
            >
              <Select
                value={targetProjectId}
                onChange={(e) => setTargetProjectId(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="md" onClick={() => setApplyTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" disabled={busy}>
                  Apply items
                </Button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
