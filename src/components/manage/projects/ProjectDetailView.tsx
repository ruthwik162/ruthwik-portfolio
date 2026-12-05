"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Accordion from "@radix-ui/react-accordion";
import { format } from "date-fns";
import {
  CheckCircle2,
  CircleDashed,
  ChevronDown,
  ExternalLink,
  FileText,
  Link2,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { formatMoney } from "@/lib/manage/money";
import {
  BILLING_TYPES,
  FILE_PROVIDERS,
  MILESTONE_STATUSES,
  PRIORITIES,
  PROJECT_STAGES,
  PROJECT_STATUSES,
  SCOPE_CHANGE_STATUSES,
} from "@/lib/manage/validation";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { RightPanelSync } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  Card,
  Dialog,
  DialogContent,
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
  Select,
  StatusChip,
  StatusDot,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  type StatusTone,
} from "@/components/manage/ui";
import {
  addChecklistItemAction,
  addMilestoneAction,
  addScopeChangeAction,
  createLinkedTaskForChecklistAction,
  generateInvoiceFromMilestoneAction,
  generateInvoiceFromScopeChangeAction,
  softDeleteProjectAction,
  toggleChecklistItemAction,
  updateMilestoneStatusAction,
  updateProjectAction,
  updateProjectStageAction,
  updateScopeChangeStatusAction,
} from "@/app/manage/projects/actions";
import {
  addEntityCommentAction,
  addFileLinkAction,
  addNoteAction,
} from "@/app/manage/clients/actions";
import { createManualTimeEntryAction } from "@/app/manage/workflow/actions";

export interface ProjectDetailPayload {
  project: {
    id: string;
    clientId: string;
    clientName: string;
    name: string;
    code: string | null;
    type: string;
    stage: (typeof PROJECT_STAGES)[number];
    status: (typeof PROJECT_STATUSES)[number];
    priority: (typeof PRIORITIES)[number];
    billingType: (typeof BILLING_TYPES)[number];
    budgetMinor: number;
    hourlyRateMinor: number | null;
    currency: string;
    color: string;
    startDate: string | null;
    deadline: string | null;
    repoUrl: string | null;
    liveUrl: string | null;
    techStack: string[];
  };
  invoicedMinor: number;
  paidMinor: number;
  expensesMinor: number;
  totalMinutes: number;
  checklist: Array<{
    id: string;
    title: string;
    category: string;
    completed: boolean;
    linkedTaskId: string | null;
  }>;
  milestones: Array<{
    id: string;
    title: string;
    description: string | null;
    dueDate: string | null;
    amountMinor: number | null;
    status: (typeof MILESTONE_STATUSES)[number];
    invoiceId: string | null;
  }>;
  scopeChanges: Array<{
    id: string;
    title: string;
    description: string | null;
    amountMinor: number;
    status: (typeof SCOPE_CHANGE_STATUSES)[number];
    invoiceId: string | null;
    createdAt: string;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    dueDate: string | null;
  }>;
  events: Array<{
    id: string;
    title: string;
    type: string;
    startsAt: string;
  }>;
  timeEntries: Array<{
    id: string;
    description: string | null;
    startedAt: string;
    durationMinutes: number;
    billable: boolean;
  }>;
  invoices: Array<{
    id: string;
    number: string;
    status: string;
    issueDate: string;
    dueDate: string;
    totalMinor: number;
    balanceMinor: number;
    currency: string;
  }>;
  files: Array<{
    id: string;
    name: string;
    provider: string;
    url: string;
  }>;
  notesList: Array<{
    id: string;
    title: string;
    content: string;
    createdAt: string;
  }>;
  comments: Array<{
    id: string;
    authorName: string;
    body: string;
    createdAt: string;
  }>;
  activities: Array<{
    id: string;
    action: string;
    summary: string;
    createdAt: string;
  }>;
}

const STAGE_LABEL: Record<string, string> = {
  DISCOVERY: "Discovery",
  PROPOSAL: "Proposal",
  CONTRACT: "Contract",
  KICKOFF: "Kickoff",
  DESIGN: "Design",
  DEVELOPMENT: "Development",
  REVIEW: "Review",
  LAUNCH: "Launch",
  MAINTENANCE: "Maintenance",
};

const MILESTONE_TONE: Record<string, StatusTone> = {
  PENDING: "neutral",
  IN_PROGRESS: "sky",
  COMPLETED: "mint",
  INVOICED: "lilac",
};

const SCOPE_TONE: Record<string, StatusTone> = {
  PROPOSED: "neutral",
  APPROVED: "mint",
  INVOICED: "lilac",
  REJECTED: "rose",
};

export function ProjectDetailView({ data }: { data: ProjectDetailPayload }) {
  const router = useRouter();
  const { href } = useManageShell();
  const { project } = data;

  const [busy, setBusy] = React.useState(false);
  const [banner, setBanner] = React.useState<{ tone: "mint" | "rose"; text: string } | null>(null);
  const [editOpen, setEditOpen] = React.useState(false);

  // Edit project form state
  const [editName, setEditName] = React.useState(project.name);
  const [editCode, setEditCode] = React.useState(project.code ?? "");
  const [editType, setEditType] = React.useState(project.type);
  const [editStatus, setEditStatus] = React.useState(project.status);
  const [editPriority, setEditPriority] = React.useState(project.priority);
  const [editBilling, setEditBilling] = React.useState(project.billingType);
  const [editBudget, setEditBudget] = React.useState(String(project.budgetMinor / 100));
  const [editColor, setEditColor] = React.useState(project.color);
  const [editDeadline, setEditDeadline] = React.useState(
    project.deadline ? project.deadline.slice(0, 10) : ""
  );
  const [editRepo, setEditRepo] = React.useState(project.repoUrl ?? "");
  const [editLive, setEditLive] = React.useState(project.liveUrl ?? "");
  const [editStack, setEditStack] = React.useState(project.techStack.join(", "));

  // Inline creation forms
  const [newChecklistTitle, setNewChecklistTitle] = React.useState("");
  const [msTitle, setMsTitle] = React.useState("");
  const [msDue, setMsDue] = React.useState("");
  const [msAmount, setMsAmount] = React.useState("");
  const [scTitle, setScTitle] = React.useState("");
  const [scAmount, setScAmount] = React.useState("");
  const [scDesc, setScDesc] = React.useState("");

  const [fileName, setFileName] = React.useState("");
  const [fileProvider, setFileProvider] =
    React.useState<(typeof FILE_PROVIDERS)[number]>("FIGMA");
  const [fileUrl, setFileUrl] = React.useState("");
  const [noteTitle, setNoteTitle] = React.useState("");
  const [noteContent, setNoteContent] = React.useState("");
  const [commentBody, setCommentBody] = React.useState("");
  const [timeMins, setTimeMins] = React.useState("");
  const [timeDesc, setTimeDesc] = React.useState("");

  const netProfitMinor = data.paidMinor - data.expensesMinor;
  const maxBar = Math.max(
    project.budgetMinor,
    data.invoicedMinor,
    data.paidMinor,
    data.expensesMinor,
    1
  );

  const rightPanelData = React.useMemo(
    () => ({
      title: project.name,
      subtitle: `${project.clientName} · ${STAGE_LABEL[project.stage] ?? project.stage}`,
      facts: [
        { label: "Budget", value: formatMoney(project.budgetMinor, project.currency) },
        { label: "Invoiced", value: formatMoney(data.invoicedMinor, project.currency) },
        { label: "Paid", value: formatMoney(data.paidMinor, project.currency) },
        { label: "Expenses", value: formatMoney(data.expensesMinor, project.currency) },
        {
          label: "Logged time",
          value: `${Math.floor(data.totalMinutes / 60)}h ${data.totalMinutes % 60}m`,
        },
      ],
      comments: data.comments,
      activity: data.activities,
    }),
    [project, data]
  );

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await updateProjectAction({
      id: project.id,
      name: editName,
      code: editCode,
      type: editType,
      status: editStatus,
      priority: editPriority,
      billingType: editBilling,
      budgetMajor: Number(editBudget) || 0,
      color: editColor,
      startDate: project.startDate ? project.startDate.slice(0, 10) : "",
      deadline: editDeadline,
      repoUrl: editRepo,
      liveUrl: editLive,
      techStack: editStack,
    });
    setBusy(false);
    if (res.ok) {
      setEditOpen(false);
      router.refresh();
    } else {
      setBanner({ tone: "rose", text: res.error });
    }
  }

  return (
    <div className="space-y-5 w-full">
      <RightPanelSync data={rightPanelData} />

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: project.color }}
            />
            <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#252525]">
              {project.name}
            </h1>
            {project.code ? <StatusChip tone="neutral">{project.code}</StatusChip> : null}
            <StatusChip tone={project.status === "ACTIVE" ? "mint" : "peach"}>
              {project.status}
            </StatusChip>
          </div>
          <p className="text-[13px] text-[#6B6B68]">
            <Link
              href={href(`/manage/clients/${project.clientId}`)}
              className="hover:text-[#252525] underline decoration-[#EDEDEA]"
            >
              {project.clientName}
            </Link>
            <span> · {project.type}</span>
            {project.deadline ? (
              <span> · Due {format(new Date(project.deadline), "dd MMM yyyy")}</span>
            ) : null}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary" size="sm">
                <ExternalLink className="h-3 w-3" />
                <span>Live</span>
              </Button>
            </a>
          ) : null}
          {project.repoUrl ? (
            <a href={project.repoUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary" size="sm">
                <ExternalLink className="h-3 w-3" />
                <span>Repo</span>
              </Button>
            </a>
          ) : null}
          <Button variant="secondary" size="md" onClick={() => setEditOpen(true)}>
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Archive project"
            onClick={async () => {
              await softDeleteProjectAction(project.id);
              router.push(href("/manage/projects"));
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <MetricStrip columns={4}>
        <MetricStripItem
          label="Contract Budget"
          value={formatMoney(project.budgetMinor, project.currency, { compact: true })}
          info="Target budget agreed for this engagement."
        />
        <MetricStripItem
          label="Invoiced"
          value={formatMoney(data.invoicedMinor, project.currency, { compact: true })}
          info="Total billed across non-void invoices for this project."
        />
        <MetricStripItem
          label="Collected"
          value={formatMoney(data.paidMinor, project.currency, { compact: true })}
          info="Payments received toward project invoices."
        />
        <MetricStripItem
          label="Time Logged"
          value={`${Math.floor(data.totalMinutes / 60)}h ${data.totalMinutes % 60}m`}
          info="Total billable and tracked effort on this project."
          trailing={<span>{data.tasks.length} tasks</span>}
        />
      </MetricStrip>

      {/* 9-stage project workflow bar */}
      <RecessedCard>
        <RecessedCardHeader className="px-3.5 py-2">
          <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.04em] text-[#6E6E73]">
            <StatusDot tone="mint" />
            <span>Project Stage Workflow</span>
          </span>
          <span className="text-[11px] text-[#86868B]">Click any stage to transition &amp; log</span>
        </RecessedCardHeader>
        <div className="p-3 flex items-center gap-1 overflow-x-auto">
          {PROJECT_STAGES.map((stage, idx) => {
            const currentIdx = PROJECT_STAGES.indexOf(project.stage);
            const active = stage === project.stage;
            const past = idx < currentIdx;
            return (
              <button
                key={stage}
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await updateProjectStageAction({ projectId: project.id, stage });
                  setBusy(false);
                  router.refresh();
                }}
                className={cn(
                  "h-7 px-2.5 rounded-[8px] text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0",
                  active && "bg-[#1D1D1F] text-white",
                  past && !active && "bg-[#E4F3EA] text-[#1F5E3B] hover:bg-[#d5ecdf]",
                  !active && !past && "bg-[#F4F4F6] text-[#6E6E73] hover:bg-[#EAEAEF]"
                )}
              >
                {STAGE_LABEL[stage]}
              </button>
            );
          })}
        </div>
      </RecessedCard>

      {banner ? (
        <div
          className={cn(
            "rounded-[8px] px-3 py-2 text-[12px]",
            banner.tone === "mint"
              ? "bg-[#E4F3EA] text-[#1F5E3B]"
              : "bg-[#FAE7EA] text-[#7D2F3D]"
          )}
        >
          {banner.text}
        </div>
      ) : null}

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({data.tasks.length})</TabsTrigger>
          <TabsTrigger value="milestones">Milestones ({data.milestones.length})</TabsTrigger>
          <TabsTrigger value="calendar">Calendar ({data.events.length})</TabsTrigger>
          <TabsTrigger value="time">Time ({data.timeEntries.length})</TabsTrigger>
          <TabsTrigger value="invoices">Invoices ({data.invoices.length})</TabsTrigger>
          <TabsTrigger value="files">Files ({data.files.length})</TabsTrigger>
          <TabsTrigger value="notes">Notes ({data.notesList.length})</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Profitability bar */}
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-semibold text-[#252525]">
                  Project Profitability
                </h2>
                <p className="text-[12px] text-[#6B6B68]">
                  Budget vs invoiced vs paid vs direct expenses
                </p>
              </div>
              <StatusChip tone={netProfitMinor >= 0 ? "mint" : "rose"}>
                Net collected {formatMoney(netProfitMinor, project.currency)}
              </StatusChip>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
              {[
                { label: "Budget", val: project.budgetMinor, barColor: "bg-[#252525]" },
                { label: "Invoiced", val: data.invoicedMinor, barColor: "bg-[#5E7C94]" },
                { label: "Paid", val: data.paidMinor, barColor: "bg-[#1F5E3B]" },
                { label: "Expenses", val: data.expensesMinor, barColor: "bg-[#A26D6D]" },
              ].map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B6B68]">{row.label}</span>
                    <span className="font-semibold text-[#252525] tabular-nums">
                      {formatMoney(row.val, project.currency)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EDEDEA] overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", row.barColor)}
                      style={{ width: `${Math.min(100, Math.round((row.val / maxBar) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Setup Checklist Accordion Cards (Reference Image 2 style) */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[#252525]">Project setup</h2>
                <span className="text-[12px] text-[#6B6B68] tabular-nums">
                  {data.checklist.filter((c) => c.completed).length}/{data.checklist.length} ready
                </span>
              </div>

              <Accordion.Root type="multiple" className="rounded-[10px] border border-[#EDEDEA] divide-y divide-[#EDEDEA] overflow-hidden">
                {data.checklist.map((item) => (
                  <Accordion.Item key={item.id} value={item.id} className="bg-white">
                    <Accordion.Header>
                      <Accordion.Trigger className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F5F5F3]/60 transition-colors cursor-pointer group">
                        <span className="flex items-center gap-2 min-w-0">
                          {item.completed ? (
                            <CheckCircle2 className="h-4 w-4 text-[#1F5E3B] shrink-0" />
                          ) : (
                            <CircleDashed className="h-4 w-4 text-[#9A9A96] shrink-0" />
                          )}
                          <span className="text-[13px] font-medium text-[#252525] truncate">
                            {item.title}
                          </span>
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          {item.completed ? <StatusChip tone="mint">Ready</StatusChip> : null}
                          <ChevronDown className="h-3.5 w-3.5 text-[#9A9A96] transition-transform duration-150 group-data-[state=open]:rotate-180" />
                        </span>
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content className="px-3 pb-3 pt-1 flex flex-wrap items-center justify-between gap-2 bg-[#F5F5F3]/40">
                      <Button
                        variant={item.completed ? "secondary" : "primary"}
                        size="sm"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          await toggleChecklistItemAction(item.id, !item.completed);
                          setBusy(false);
                          router.refresh();
                        }}
                      >
                        {item.completed ? "Mark incomplete" : "Mark ready"}
                      </Button>

                      {item.linkedTaskId ? (
                        <Link href={href("/manage/workflow")}>
                          <StatusChip tone="sky">
                            <Link2 className="h-3 w-3" />
                            <span>Linked to workflow task</span>
                          </StatusChip>
                        </Link>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            await createLinkedTaskForChecklistAction(item.id);
                            setBusy(false);
                            router.refresh();
                          }}
                        >
                          <Link2 className="h-3 w-3" />
                          <span>Create linked task</span>
                        </Button>
                      )}
                    </Accordion.Content>
                  </Accordion.Item>
                ))}
              </Accordion.Root>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newChecklistTitle.trim()) return;
                  setBusy(true);
                  await addChecklistItemAction(project.id, newChecklistTitle);
                  setNewChecklistTitle("");
                  setBusy(false);
                  router.refresh();
                }}
                className="flex items-center gap-2 pt-1"
              >
                <Input
                  placeholder="Add setup step..."
                  value={newChecklistTitle}
                  onChange={(e) => setNewChecklistTitle(e.target.value)}
                />
                <Button type="submit" variant="secondary" size="md" disabled={busy}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </Button>
              </form>
            </Card>

            {/* Scope-Change Log */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[#252525]">Scope-change log</h2>
                <span className="text-[12px] text-[#6B6B68]">Extra requests &amp; pricing</span>
              </div>

              <div className="space-y-2">
                {data.scopeChanges.length === 0 ? (
                  <p className="text-[12px] text-[#9A9A96] py-3">
                    No extra scope requests recorded.
                  </p>
                ) : (
                  data.scopeChanges.map((sc) => (
                    <div
                      key={sc.id}
                      className="rounded-[10px] border border-[#EDEDEA] p-2.5 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-medium text-[#252525]">{sc.title}</p>
                          {sc.description ? (
                            <p className="text-[12px] text-[#6B6B68]">{sc.description}</p>
                          ) : null}
                        </div>
                        <span className="text-[13px] font-semibold text-[#252525] tabular-nums shrink-0">
                          {formatMoney(sc.amountMinor, project.currency)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5">
                          <StatusChip tone={SCOPE_TONE[sc.status] ?? "neutral"}>
                            {sc.status}
                          </StatusChip>
                          {!sc.invoiceId ? (
                            <select
                              aria-label="Scope change status"
                              value={sc.status}
                              onChange={async (e) => {
                                await updateScopeChangeStatusAction(
                                  sc.id,
                                  e.target.value as (typeof SCOPE_CHANGE_STATUSES)[number]
                                );
                                router.refresh();
                              }}
                              className="h-6 rounded-[6px] border border-[#EDEDEA] bg-[#F5F5F3] px-1.5 text-[11px]"
                            >
                              {SCOPE_CHANGE_STATUSES.filter((s) => s !== "INVOICED").map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          ) : null}
                        </div>

                        {sc.invoiceId ? (
                          <Link href={href("/manage/invoices")}>
                            <StatusChip tone="lilac">Invoiced</StatusChip>
                          </Link>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={busy || sc.amountMinor <= 0}
                            onClick={async () => {
                              setBusy(true);
                              const res = await generateInvoiceFromScopeChangeAction(sc.id);
                              setBusy(false);
                              if (res.ok && res.data) {
                                setBanner({
                                  tone: "mint",
                                  text: `Created draft invoice ${res.data.invoiceNumber} from scope change.`,
                                });
                                router.refresh();
                              } else if (!res.ok) {
                                setBanner({ tone: "rose", text: res.error });
                              }
                            }}
                          >
                            <FileText className="h-3 w-3" />
                            <span>Invoice this</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!scTitle.trim()) return;
                  setBusy(true);
                  await addScopeChangeAction({
                    projectId: project.id,
                    title: scTitle,
                    description: scDesc,
                    amountMajor: Number(scAmount) || 0,
                  });
                  setScTitle("");
                  setScAmount("");
                  setScDesc("");
                  setBusy(false);
                  router.refresh();
                }}
                className="pt-2 border-t border-[#EDEDEA] space-y-2"
              >
                <div className="grid grid-cols-[1fr_110px] gap-2">
                  <Input
                    placeholder="Extra request title *"
                    value={scTitle}
                    onChange={(e) => setScTitle(e.target.value)}
                    required
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder={`Price (${project.currency})`}
                    value={scAmount}
                    onChange={(e) => setScAmount(e.target.value)}
                    required
                  />
                </div>
                <Input
                  placeholder="Optional scope notes"
                  value={scDesc}
                  onChange={(e) => setScDesc(e.target.value)}
                />
                <Button type="submit" variant="secondary" size="sm" disabled={busy}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Log scope change</span>
                </Button>
              </form>
            </Card>
          </div>
        </TabsContent>

        {/* Milestones tab with 1-click invoice generation */}
        <TabsContent value="milestones" className="space-y-3">
          <Card className="space-y-3">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!msTitle.trim()) return;
                setBusy(true);
                await addMilestoneAction({
                  projectId: project.id,
                  title: msTitle,
                  dueDate: msDue,
                  amountMajor: msAmount ? Number(msAmount) : undefined,
                });
                setMsTitle("");
                setMsDue("");
                setMsAmount("");
                setBusy(false);
                router.refresh();
              }}
              className="grid grid-cols-1 sm:grid-cols-[1fr_140px_120px_auto] gap-2"
            >
              <Input
                placeholder="Milestone title *"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                required
              />
              <Input type="date" value={msDue} onChange={(e) => setMsDue(e.target.value)} />
              <Input
                type="number"
                min={0}
                placeholder={`Amount (${project.currency})`}
                value={msAmount}
                onChange={(e) => setMsAmount(e.target.value)}
              />
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add milestone</span>
              </Button>
            </form>

            <div className="divide-y divide-[#EDEDEA] border-t border-[#EDEDEA]">
              {data.milestones.length === 0 ? (
                <p className="py-6 text-center text-[12px] text-[#9A9A96]">No milestones yet.</p>
              ) : (
                data.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-[#252525]">{m.title}</span>
                        <StatusChip tone={MILESTONE_TONE[m.status] ?? "neutral"}>
                          {m.status.replaceAll("_", " ")}
                        </StatusChip>
                      </div>
                      <p className="text-[12px] text-[#6B6B68]">
                        {m.dueDate ? `Due ${format(new Date(m.dueDate), "dd MMM yyyy")}` : "No due date"}
                        {m.amountMinor
                          ? ` · ${formatMoney(m.amountMinor, project.currency)}`
                          : " · Unpriced checkpoint"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {!m.invoiceId ? (
                        <select
                          aria-label={`Status for ${m.title}`}
                          value={m.status}
                          onChange={async (e) => {
                            await updateMilestoneStatusAction(
                              m.id,
                              e.target.value as (typeof MILESTONE_STATUSES)[number]
                            );
                            router.refresh();
                          }}
                          className="h-7 rounded-[8px] border border-[#EDEDEA] bg-white px-2 text-[12px]"
                        >
                          {MILESTONE_STATUSES.filter((s) => s !== "INVOICED").map((s) => (
                            <option key={s} value={s}>
                              {s.replaceAll("_", " ")}
                            </option>
                          ))}
                        </select>
                      ) : null}

                      {m.invoiceId ? (
                        <Link href={href("/manage/invoices")}>
                          <Button variant="secondary" size="sm">
                            <FileText className="h-3 w-3" />
                            <span>View draft invoice</span>
                          </Button>
                        </Link>
                      ) : m.amountMinor && m.amountMinor > 0 ? (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            const res = await generateInvoiceFromMilestoneAction(m.id);
                            setBusy(false);
                            if (res.ok && res.data) {
                              setBanner({
                                tone: "mint",
                                text: `Generated draft invoice ${res.data.invoiceNumber} from "${m.title}".`,
                              });
                              router.refresh();
                            } else if (!res.ok) {
                              setBanner({ tone: "rose", text: res.error });
                            }
                          }}
                        >
                          <FileText className="h-3 w-3" />
                          <span>Generate invoice</span>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-3">
          <div className="flex items-center justify-end">
            <Link href={href("/manage/workflow?new=1")}>
              <Button variant="secondary" size="sm">
                <Plus className="h-3 w-3" />
                <span>Open in Workflow</span>
              </Button>
            </Link>
          </div>
          <EnterpriseTable>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="sky" />
                <span>Project Tasks</span>
                <span className="text-[11px] text-[#86868B] tabular-nums">({data.tasks.length})</span>
              </span>
            </RecessedCardHeader>

            {data.tasks.length === 0 ? (
              <EnterpriseTableEmpty title="No tasks linked to this project yet" />
            ) : (
              <>
                <EnterpriseTableHead>
                  <span className="col-span-5">Task</span>
                  <span className="col-span-3">Status</span>
                  <span className="col-span-2">Priority</span>
                  <span className="col-span-2 text-right">Due</span>
                </EnterpriseTableHead>
                <EnterpriseTableBody>
                  {data.tasks.map((t) => (
                    <EnterpriseTableRow key={t.id} href={href("/manage/workflow")}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <span className="md:col-span-5 font-medium text-[13px] text-[#1D1D1F] truncate">
                          {t.title}
                        </span>
                        <div className="md:col-span-3">
                          <StatusChip tone="sky">{t.status.replaceAll("_", " ")}</StatusChip>
                        </div>
                        <div className="md:col-span-2">
                          <StatusChip tone={t.priority === "URGENT" ? "rose" : "neutral"}>
                            {t.priority}
                          </StatusChip>
                        </div>
                        <span className="md:col-span-2 md:text-right text-[12px] text-[#6E6E73] tabular-nums">
                          {t.dueDate ? format(new Date(t.dueDate), "dd MMM yyyy") : "—"}
                        </span>
                      </div>
                    </EnterpriseTableRow>
                  ))}
                </EnterpriseTableBody>
              </>
            )}
          </EnterpriseTable>
        </TabsContent>

        <TabsContent value="calendar">
          <Card className="space-y-2">
            {data.events.length === 0 ? (
              <p className="py-4 text-center text-[12px] text-[#9A9A96]">
                No calendar events for this project yet.
              </p>
            ) : (
              data.events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-[8px] border border-[#EDEDEA] px-3 py-2 text-[13px]"
                >
                  <span className="font-medium text-[#252525]">{ev.title}</span>
                  <div className="flex items-center gap-2">
                    <StatusChip tone="lilac">{ev.type}</StatusChip>
                    <span className="text-[12px] text-[#6B6B68]">
                      {format(new Date(ev.startsAt), "dd MMM yyyy")}
                    </span>
                  </div>
                </div>
              ))
            )}
          </Card>
        </TabsContent>

        <TabsContent value="time">
          <Card className="space-y-3">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!timeMins) return;
                setBusy(true);
                await createManualTimeEntryAction({
                  projectId: project.id,
                  description: timeDesc,
                  durationMinutes: Number(timeMins),
                  billable: true,
                });
                setTimeMins("");
                setTimeDesc("");
                setBusy(false);
                router.refresh();
              }}
              className="grid grid-cols-1 sm:grid-cols-[110px_1fr_auto] gap-2"
            >
              <Input
                type="number"
                min={1}
                placeholder="Minutes *"
                value={timeMins}
                onChange={(e) => setTimeMins(e.target.value)}
                required
              />
              <Input
                placeholder="What did you work on?"
                value={timeDesc}
                onChange={(e) => setTimeDesc(e.target.value)}
              />
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                <Plus className="h-3.5 w-3.5" />
                <span>Log time</span>
              </Button>
            </form>

            {data.timeEntries.length === 0 ? (
              <p className="py-4 text-center text-[12px] text-[#9A9A96]">
                No time entries logged yet.
              </p>
            ) : (
              <div className="space-y-2 border-t border-[#EDEDEA] pt-2">
                {data.timeEntries.map((te) => (
                  <div
                    key={te.id}
                    className="flex items-center justify-between rounded-[8px] border border-[#EDEDEA] px-3 py-2 text-[13px]"
                  >
                    <div>
                      <span className="font-medium text-[#252525]">
                        {te.description || "Work session"}
                      </span>
                      <span className="ml-2 text-[11px] text-[#9A9A96]">
                        {format(new Date(te.startedAt), "dd MMM, HH:mm")}
                      </span>
                    </div>
                    <span className="tabular-nums font-medium">{te.durationMinutes} min</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <EnterpriseTable>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="mint" />
                <span>Project Invoices</span>
                <span className="text-[11px] text-[#86868B] tabular-nums">
                  ({data.invoices.length})
                </span>
              </span>
            </RecessedCardHeader>

            {data.invoices.length === 0 ? (
              <EnterpriseTableEmpty title="No invoices linked to this project yet" />
            ) : (
              <>
                <EnterpriseTableHead>
                  <span className="col-span-3">Number</span>
                  <span className="col-span-3">Status</span>
                  <span className="col-span-2">Due</span>
                  <span className="col-span-2 text-right">Total</span>
                  <span className="col-span-2 text-right">Balance</span>
                </EnterpriseTableHead>
                <EnterpriseTableBody>
                  {data.invoices.map((inv) => (
                    <EnterpriseTableRow key={inv.id} href={href(`/manage/invoices/${inv.id}`)}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <span className="md:col-span-3 font-medium text-[13px] text-[#1D1D1F]">
                          {inv.number}
                        </span>
                        <div className="md:col-span-3">
                          <StatusChip tone="sky">{inv.status.replaceAll("_", " ")}</StatusChip>
                        </div>
                        <span className="md:col-span-2 text-[12px] text-[#6E6E73] tabular-nums">
                          {format(new Date(inv.dueDate), "dd MMM yyyy")}
                        </span>
                        <span className="md:col-span-2 md:text-right text-[12px] tabular-nums text-[#6E6E73]">
                          {formatMoney(inv.totalMinor, inv.currency)}
                        </span>
                        <span className="md:col-span-2 md:text-right text-[12.5px] font-semibold tabular-nums text-[#1D1D1F]">
                          {formatMoney(inv.balanceMinor, inv.currency)}
                        </span>
                      </div>
                    </EnterpriseTableRow>
                  ))}
                </EnterpriseTableBody>
              </>
            )}
          </EnterpriseTable>
        </TabsContent>

        <TabsContent value="files">
          <Card className="space-y-3">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!fileName.trim() || !fileUrl.trim()) return;
                setBusy(true);
                await addFileLinkAction({
                  projectId: project.id,
                  name: fileName,
                  provider: fileProvider,
                  url: fileUrl,
                });
                setFileName("");
                setFileUrl("");
                setBusy(false);
                router.refresh();
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <Input
                className="flex-1 min-w-[160px]"
                placeholder="Resource title"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                required
              />
              <div className="w-[120px]">
                <Select
                  value={fileProvider}
                  onChange={(e) =>
                    setFileProvider(e.target.value as (typeof FILE_PROVIDERS)[number])
                  }
                >
                  {FILE_PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
              <Input
                type="url"
                className="flex-1 min-w-[200px]"
                placeholder="https://..."
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                <Plus className="h-3.5 w-3.5" />
                <span>Link file</span>
              </Button>
            </form>

            <div className="space-y-2">
              {data.files.map((f) => (
                <a
                  key={f.id}
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-[8px] border border-[#EDEDEA] px-3 py-2 hover:bg-[#F5F5F3]"
                >
                  <div className="flex items-center gap-2">
                    <StatusChip tone="sky">{f.provider}</StatusChip>
                    <span className="text-[13px] font-medium text-[#252525]">{f.name}</span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-[#9A9A96]" />
                </a>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card className="space-y-3">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!noteTitle.trim() || !noteContent.trim()) return;
                setBusy(true);
                await addNoteAction({
                  projectId: project.id,
                  title: noteTitle,
                  content: noteContent,
                });
                setNoteTitle("");
                setNoteContent("");
                setBusy(false);
                router.refresh();
              }}
              className="space-y-2"
            >
              <Input
                placeholder="Note title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                required
              />
              <Textarea
                placeholder="Architecture notes, client feedback, launch checklist..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="sm" disabled={busy}>
                Save note
              </Button>
            </form>

            <div className="space-y-2 pt-2 border-t border-[#EDEDEA]">
              {data.notesList.map((n) => (
                <div key={n.id} className="rounded-[10px] border border-[#EDEDEA] p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-medium text-[#252525]">{n.title}</p>
                    <span className="text-[11px] text-[#9A9A96]">
                      {format(new Date(n.createdAt), "dd MMM yyyy")}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#6B6B68] whitespace-pre-wrap">{n.content}</p>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card className="space-y-3">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!commentBody.trim()) return;
                setBusy(true);
                await addEntityCommentAction({
                  entityType: "PROJECT",
                  entityId: project.id,
                  body: commentBody,
                });
                setCommentBody("");
                setBusy(false);
                router.refresh();
              }}
              className="flex items-center gap-2"
            >
              <Input
                placeholder="Post project update comment..."
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
              />
              <Button type="submit" variant="secondary" size="md" disabled={busy}>
                <Send className="h-3.5 w-3.5" />
                <span>Post</span>
              </Button>
            </form>

            <div className="space-y-2">
              {data.activities.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-[8px] border border-[#EDEDEA] px-3 py-2 text-[12px]"
                >
                  <span className="text-[#252525]">{a.summary}</span>
                  <span className="text-[#9A9A96] shrink-0 ml-2">
                    {format(new Date(a.createdAt), "dd MMM, HH:mm")}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Project Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent title="Edit project">
          <form onSubmit={handleSaveEdit} className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Name</label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Code</label>
                <Input value={editCode} onChange={(e) => setEditCode(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Status</label>
                <Select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as (typeof PROJECT_STATUSES)[number])
                  }
                >
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Priority</label>
                <Select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as (typeof PRIORITIES)[number])}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Billing</label>
                <Select
                  value={editBilling}
                  onChange={(e) =>
                    setEditBilling(e.target.value as (typeof BILLING_TYPES)[number])
                  }
                >
                  {BILLING_TYPES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Budget ({project.currency})
                </label>
                <Input
                  type="number"
                  min={0}
                  value={editBudget}
                  onChange={(e) => setEditBudget(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Deadline</label>
                <Input
                  type="date"
                  value={editDeadline}
                  onChange={(e) => setEditDeadline(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Colour</label>
                <Input value={editColor} onChange={(e) => setEditColor(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Type"
                value={editType}
                onChange={(e) => setEditType(e.target.value)}
              />
              <Input
                placeholder="Tech stack"
                value={editStack}
                onChange={(e) => setEditStack(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="url"
                placeholder="Repository URL"
                value={editRepo}
                onChange={(e) => setEditRepo(e.target.value)}
              />
              <Input
                type="url"
                placeholder="Live URL"
                value={editLive}
                onChange={(e) => setEditLive(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EDEDEA]">
              <Button variant="secondary" size="md" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                Save changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
