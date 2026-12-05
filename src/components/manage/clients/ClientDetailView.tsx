"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  IndianRupee,
  Clock,
  CalendarClock,
  Briefcase,
  Pencil,
  Trash2,
  Plus,
  ExternalLink,
  Star,
  Send,
} from "@/components/manage/ui/Icons";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { RightPanelSync } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  Card,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  KpiTile,
  RecessedCardHeader,
  StatusChip,
  StatusDot,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type StatusTone,
} from "@/components/manage/ui";
import { Input, Select, Textarea } from "@/components/manage/ui/Input";
import { formatMoney } from "@/lib/manage/money";
import { FILE_PROVIDERS, LEAD_STAGES } from "@/lib/manage/validation";
import {
  addContactAction,
  addEntityCommentAction,
  addFileLinkAction,
  addNoteAction,
  deleteContactAction,
  setClientFollowUpAction,
  setPrimaryContactAction,
  softDeleteClientAction,
  updateClientStageAction,
} from "@/app/manage/clients/actions";
import { ClientFormDialog, type ClientEditableData } from "./ClientFormDialog";

export interface ClientDetailPayload {
  client: ClientEditableData & { createdAt: string };
  ltvMinor: number;
  outstandingMinor: number;
  avgPaymentDelayDays: number | null;
  contacts: Array<{
    id: string;
    name: string;
    role: string | null;
    email: string | null;
    phone: string | null;
    isPrimary: boolean;
  }>;
  projects: Array<{
    id: string;
    name: string;
    code: string | null;
    stage: string;
    status: string;
    budgetMinor: number;
    currency: string;
    color: string;
    deadline: string | null;
  }>;
  invoices: Array<{
    id: string;
    number: string;
    kind: string;
    status: string;
    issueDate: string;
    dueDate: string;
    totalMinor: number;
    balanceMinor: number;
    currency: string;
  }>;
  payments: Array<{
    id: string;
    amountMinor: number;
    currency: string;
    paidAt: string;
    method: string;
    reference: string | null;
  }>;
  files: Array<{
    id: string;
    name: string;
    provider: string;
    url: string;
    notes: string | null;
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

const INVOICE_TONE: Record<string, StatusTone> = {
  PAID: "mint",
  PARTIALLY_PAID: "sky",
  OVERDUE: "rose",
  SENT: "lilac",
  VIEWED: "peach",
  DRAFT: "neutral",
  VOID: "neutral",
};

export function ClientDetailView({ data }: { data: ClientDetailPayload }) {
  const router = useRouter();
  const { href } = useManageShell();
  const { client } = data;

  const [editOpen, setEditOpen] = React.useState(false);
  const [followUpDate, setFollowUpDate] = React.useState(
    client.nextFollowUpAt ? client.nextFollowUpAt.slice(0, 10) : ""
  );
  const [contactName, setContactName] = React.useState("");
  const [contactRole, setContactRole] = React.useState("");
  const [contactEmail, setContactEmail] = React.useState("");
  const [contactPhone, setContactPhone] = React.useState("");

  const [fileName, setFileName] = React.useState("");
  const [fileProvider, setFileProvider] =
    React.useState<(typeof FILE_PROVIDERS)[number]>("DRIVE");
  const [fileUrl, setFileUrl] = React.useState("");

  const [noteTitle, setNoteTitle] = React.useState("");
  const [noteContent, setNoteContent] = React.useState("");
  const [commentBody, setCommentBody] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const rightPanelData = React.useMemo(
    () => ({
      title: client.company || client.name,
      subtitle: `${client.leadStage.replaceAll("_", " ")} · ${client.currency}`,
      facts: [
        { label: "Contact", value: client.name },
        { label: "Terms", value: `Net ${client.paymentTermsDays} days` },
        { label: "GSTIN", value: client.gstin || "—" },
        { label: "Lifetime Value", value: formatMoney(data.ltvMinor, client.currency) },
        { label: "Outstanding", value: formatMoney(data.outstandingMinor, client.currency) },
      ],
      comments: data.comments,
      activity: data.activities,
    }),
    [client, data.ltvMinor, data.outstandingMinor, data.comments, data.activities]
  );

  const [nowMs] = React.useState(() => Date.now());
  const overdueFollowUp =
    client.nextFollowUpAt && new Date(client.nextFollowUpAt).getTime() < nowMs;

  async function handleSaveFollowUp() {
    setBusy(true);
    await setClientFollowUpAction({
      clientId: client.id,
      nextFollowUpAt: followUpDate || null,
    });
    setBusy(false);
    router.refresh();
  }

  async function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    if (!contactName.trim()) return;
    setBusy(true);
    const res = await addContactAction({
      clientId: client.id,
      name: contactName,
      role: contactRole,
      email: contactEmail,
      phone: contactPhone,
      isPrimary: data.contacts.length === 0,
    });
    setBusy(false);
    if (res.ok) {
      setContactName("");
      setContactRole("");
      setContactEmail("");
      setContactPhone("");
      router.refresh();
    }
  }

  async function handleAddFile(e: React.FormEvent) {
    e.preventDefault();
    if (!fileName.trim() || !fileUrl.trim()) return;
    setBusy(true);
    const res = await addFileLinkAction({
      clientId: client.id,
      name: fileName,
      provider: fileProvider,
      url: fileUrl,
    });
    setBusy(false);
    if (res.ok) {
      setFileName("");
      setFileUrl("");
      router.refresh();
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    setBusy(true);
    const res = await addNoteAction({
      clientId: client.id,
      title: noteTitle,
      content: noteContent,
    });
    setBusy(false);
    if (res.ok) {
      setNoteTitle("");
      setNoteContent("");
      router.refresh();
    }
  }

  async function handlePostComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setBusy(true);
    const res = await addEntityCommentAction({
      entityType: "CLIENT",
      entityId: client.id,
      body: commentBody,
    });
    setBusy(false);
    if (res.ok) {
      setCommentBody("");
      router.refresh();
    }
  }

  return (
    <div className="space-y-5 w-full">
      <RightPanelSync data={rightPanelData} />

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#252525]">
              {client.company || client.name}
            </h1>
            <StatusChip tone={client.status === "ACTIVE" ? "mint" : "sky"}>
              {client.status}
            </StatusChip>
            {client.tags.map((tag) => (
              <StatusChip key={tag} tone="neutral">
                {tag}
              </StatusChip>
            ))}
          </div>
          <p className="text-[13px] text-[#6B6B68]">
            {client.name}
            {client.email ? ` · ${client.email}` : ""}
            {client.phone ? ` · ${client.phone}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-[148px]">
            <Select
              aria-label="Lead stage"
              value={client.leadStage}
              onChange={async (e) => {
                await updateClientStageAction({
                  clientId: client.id,
                  leadStage: e.target.value as (typeof LEAD_STAGES)[number],
                });
                router.refresh();
              }}
            >
              {LEAD_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
          </div>
          <Link href={href(`/manage/projects?new=1&clientId=${client.id}`)}>
            <Button variant="primary" size="md">
              <Plus className="h-3.5 w-3.5" />
              <span>Project</span>
            </Button>
          </Link>
          <Button variant="secondary" size="md" onClick={() => setEditOpen(true)}>
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Archive client"
            onClick={async () => {
              await softDeleteClientAction(client.id);
              router.push(href("/manage/clients"));
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* 4/5 Ratio Overview KpiTile Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiTile
          label="Lifetime value"
          value={formatMoney(data.ltvMinor, client.currency, { compact: true })}
          delta="Paid"
          deltaTone="mint"
          accent="emerald"
          metaLeft="Total settled"
          metaRight={formatMoney(data.ltvMinor, client.currency)}
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <KpiTile
          label="Outstanding balance"
          value={formatMoney(data.outstandingMinor, client.currency, { compact: true })}
          delta={data.outstandingMinor > 0 ? "Open" : "Settled"}
          deltaTone={data.outstandingMinor > 0 ? "peach" : "mint"}
          accent={data.outstandingMinor > 0 ? "amber" : "emerald"}
          metaLeft="Payment terms"
          metaRight={`Net ${client.paymentTermsDays} days`}
          icon={<Clock className="h-4 w-4" />}
        />
        <KpiTile
          label="Avg payment delay"
          value={data.avgPaymentDelayDays !== null ? `${data.avgPaymentDelayDays}d` : "—"}
          delta={
            data.avgPaymentDelayDays !== null && data.avgPaymentDelayDays > 0
              ? "Past due"
              : "On time"
          }
          deltaTone={
            data.avgPaymentDelayDays !== null && data.avgPaymentDelayDays > 0
              ? "rose"
              : "sky"
          }
          accent={
            data.avgPaymentDelayDays !== null && data.avgPaymentDelayDays > 0
              ? "rose"
              : "sky"
          }
          metaLeft="Settlement benchmark"
          metaRight="vs due date"
          icon={<CalendarClock className="h-4 w-4" />}
        />
        <KpiTile
          label="Projects"
          value={String(data.projects.length)}
          delta={
            client.nextFollowUpAt
              ? format(new Date(client.nextFollowUpAt), "dd MMM")
              : "No follow-up"
          }
          deltaTone={overdueFollowUp ? "rose" : "lilac"}
          accent="violet"
          metaLeft="Next follow-up"
          metaRight={`${data.invoices.length} invoices`}
          icon={<Briefcase className="h-4 w-4" />}
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="projects">Projects ({data.projects.length})</TabsTrigger>
          <TabsTrigger value="invoices">Invoices ({data.invoices.length})</TabsTrigger>
          <TabsTrigger value="payments">Payments ({data.payments.length})</TabsTrigger>
          <TabsTrigger value="files">Files ({data.files.length})</TabsTrigger>
          <TabsTrigger value="notes">Notes ({data.notesList.length})</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[#252525]">Client Profile</h2>
                {overdueFollowUp ? <StatusChip tone="rose">Follow-up overdue</StatusChip> : null}
              </div>
              <dl className="grid grid-cols-2 gap-y-2 gap-x-4 text-[13px]">
                <div>
                  <dt className="text-[11px] text-[#9A9A96]">GSTIN / Tax ID</dt>
                  <dd className="font-medium text-[#252525]">{client.gstin || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#9A9A96]">Source</dt>
                  <dd className="font-medium text-[#252525]">{client.source || "—"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[11px] text-[#9A9A96]">Address</dt>
                  <dd className="text-[#252525]">{client.address || "—"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[11px] text-[#9A9A96]">Notes</dt>
                  <dd className="text-[#6B6B68] whitespace-pre-wrap">{client.notes || "—"}</dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#EDEDEA] flex flex-wrap items-end gap-2">
                <div className="flex-1 min-w-[160px] space-y-1">
                  <label className="block text-[11px] font-medium text-[#6B6B68]">
                    Follow-up reminder date
                  </label>
                  <Input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                  />
                </div>
                <Button
                  variant="secondary"
                  size="md"
                  disabled={busy}
                  onClick={handleSaveFollowUp}
                >
                  Save reminder
                </Button>
                {followUpDate ? (
                  <Button
                    variant="ghost"
                    size="md"
                    disabled={busy}
                    onClick={async () => {
                      setFollowUpDate("");
                      await setClientFollowUpAction({ clientId: client.id, nextFollowUpAt: null });
                      router.refresh();
                    }}
                  >
                    Clear
                  </Button>
                ) : null}
              </div>
            </Card>

            <Card className="space-y-3">
              <h2 className="text-[14px] font-semibold text-[#252525]">Contacts</h2>
              <div className="space-y-2">
                {data.contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between gap-2 rounded-[8px] border border-[#EDEDEA] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-medium text-[#252525] truncate">
                          {contact.name}
                        </span>
                        {contact.isPrimary ? <StatusChip tone="mint">Primary</StatusChip> : null}
                      </div>
                      <p className="text-[12px] text-[#6B6B68] truncate">
                        {[contact.role, contact.email, contact.phone].filter(Boolean).join(" · ") ||
                          "No details"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {!contact.isPrimary ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Set as primary"
                          onClick={async () => {
                            await setPrimaryContactAction(client.id, contact.id);
                            router.refresh();
                          }}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Remove contact"
                        onClick={async () => {
                          await deleteContactAction(client.id, contact.id);
                          router.refresh();
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddContact} className="pt-2 border-t border-[#EDEDEA] space-y-2">
                <p className="text-[12px] font-medium text-[#252525]">Add contact</p>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Name *"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                  />
                  <Input
                    placeholder="Role (e.g. Ops)"
                    value={contactRole}
                    onChange={(e) => setContactRole(e.target.value)}
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                  <Input
                    placeholder="Phone"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="secondary" size="sm" disabled={busy}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add contact</span>
                </Button>
              </form>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="projects">
          <EnterpriseTable>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="mint" />
                <span>Client Projects</span>
                <span className="text-[11px] text-[#86868B] tabular-nums">
                  ({data.projects.length})
                </span>
              </span>
            </RecessedCardHeader>

            {data.projects.length === 0 ? (
              <EnterpriseTableEmpty title="No projects yet for this client" />
            ) : (
              <>
                <EnterpriseTableHead>
                  <span className="col-span-4">Project</span>
                  <span className="col-span-3">Stage</span>
                  <span className="col-span-2">Status</span>
                  <span className="col-span-2 text-right">Budget</span>
                  <span className="col-span-1 text-right">Due</span>
                </EnterpriseTableHead>
                <EnterpriseTableBody>
                  {data.projects.map((p) => (
                    <EnterpriseTableRow key={p.id} href={href(`/manage/projects/${p.id}`)}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <div className="md:col-span-4 flex items-center gap-2 min-w-0">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: p.color }}
                          />
                          <span className="font-medium text-[13px] text-[#1D1D1F] truncate">
                            {p.name}
                          </span>
                        </div>
                        <div className="md:col-span-3">
                          <StatusChip tone="lilac">{p.stage.replaceAll("_", " ")}</StatusChip>
                        </div>
                        <div className="md:col-span-2">
                          <StatusChip tone={p.status === "ACTIVE" ? "mint" : "neutral"}>
                            {p.status}
                          </StatusChip>
                        </div>
                        <span className="md:col-span-2 md:text-right text-[12.5px] font-medium tabular-nums text-[#1D1D1F]">
                          {formatMoney(p.budgetMinor, p.currency)}
                        </span>
                        <span className="md:col-span-1 md:text-right text-[11.5px] text-[#6E6E73] tabular-nums">
                          {p.deadline ? format(new Date(p.deadline), "dd MMM") : "—"}
                        </span>
                      </div>
                    </EnterpriseTableRow>
                  ))}
                </EnterpriseTableBody>
              </>
            )}
          </EnterpriseTable>
        </TabsContent>

        <TabsContent value="invoices">
          <EnterpriseTable>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="sky" />
                <span>Client Invoices</span>
                <span className="text-[11px] text-[#86868B] tabular-nums">
                  ({data.invoices.length})
                </span>
              </span>
            </RecessedCardHeader>

            {data.invoices.length === 0 ? (
              <EnterpriseTableEmpty title="No invoices issued yet" />
            ) : (
              <>
                <EnterpriseTableHead>
                  <span className="col-span-3">Number</span>
                  <span className="col-span-2">Status</span>
                  <span className="col-span-2">Issued</span>
                  <span className="col-span-2">Due</span>
                  <span className="col-span-1 text-right">Total</span>
                  <span className="col-span-2 text-right">Balance</span>
                </EnterpriseTableHead>
                <EnterpriseTableBody>
                  {data.invoices.map((inv) => (
                    <EnterpriseTableRow key={inv.id} href={href(`/manage/invoices/${inv.id}`)}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <span className="md:col-span-3 font-medium text-[13px] text-[#1D1D1F]">
                          {inv.number}
                        </span>
                        <div className="md:col-span-2">
                          <StatusChip tone={INVOICE_TONE[inv.status] ?? "neutral"}>
                            {inv.status.replaceAll("_", " ")}
                          </StatusChip>
                        </div>
                        <span className="md:col-span-2 text-[12px] text-[#6E6E73] tabular-nums">
                          {format(new Date(inv.issueDate), "dd MMM yyyy")}
                        </span>
                        <span className="md:col-span-2 text-[12px] text-[#6E6E73] tabular-nums">
                          {format(new Date(inv.dueDate), "dd MMM yyyy")}
                        </span>
                        <span className="md:col-span-1 md:text-right text-[12px] tabular-nums text-[#6E6E73]">
                          {formatMoney(inv.totalMinor, inv.currency, { compact: true })}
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

        <TabsContent value="payments">
          <EnterpriseTable>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="mint" />
                <span>Recorded Payments</span>
                <span className="text-[11px] text-[#86868B] tabular-nums">
                  ({data.payments.length})
                </span>
              </span>
            </RecessedCardHeader>

            {data.payments.length === 0 ? (
              <EnterpriseTableEmpty title="No payments recorded yet" />
            ) : (
              <>
                <EnterpriseTableHead>
                  <span className="col-span-3">Date</span>
                  <span className="col-span-3">Method</span>
                  <span className="col-span-3">Reference</span>
                  <span className="col-span-3 text-right">Amount</span>
                </EnterpriseTableHead>
                <EnterpriseTableBody>
                  {data.payments.map((pay) => (
                    <EnterpriseTableRow key={pay.id}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <span className="md:col-span-3 text-[12px] text-[#6E6E73] tabular-nums">
                          {format(new Date(pay.paidAt), "dd MMM yyyy")}
                        </span>
                        <div className="md:col-span-3">
                          <StatusChip tone="mint">{pay.method.replaceAll("_", " ")}</StatusChip>
                        </div>
                        <span className="md:col-span-3 text-[12px] text-[#6E6E73] truncate">
                          {pay.reference || "—"}
                        </span>
                        <span className="md:col-span-3 md:text-right text-[12.5px] font-semibold tabular-nums text-[#1D1D1F]">
                          {formatMoney(pay.amountMinor, pay.currency)}
                        </span>
                      </div>
                    </EnterpriseTableRow>
                  ))}
                </EnterpriseTableBody>
              </>
            )}
          </EnterpriseTable>
        </TabsContent>

        <TabsContent value="files" className="space-y-3">
          <Card className="space-y-3">
            <form onSubmit={handleAddFile} className="flex flex-wrap items-center gap-2">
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

        <TabsContent value="notes" className="space-y-3">
          <Card className="space-y-3">
            <form onSubmit={handleAddNote} className="space-y-2">
              <Input
                placeholder="Note title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                required
              />
              <Textarea
                placeholder="Write meeting notes, constraints, or decisions..."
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

        <TabsContent value="activity" className="space-y-3">
          <Card className="space-y-3">
            <form onSubmit={handlePostComment} className="flex items-center gap-2">
              <Input
                placeholder="Add an internal comment..."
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

      <ClientFormDialog open={editOpen} onOpenChange={setEditOpen} initial={client} />
    </div>
  );
}
