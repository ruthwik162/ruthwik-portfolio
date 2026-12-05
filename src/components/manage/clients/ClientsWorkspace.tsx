"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from "@tanstack/react-table";
import {
  Plus,
  Search,
  Kanban,
  List,
  CalendarClock,
  ArrowUpDown,
  Users,
  Briefcase,
} from "@/components/manage/ui/Icons";
import { format } from "date-fns";
import { cn } from "@/lib/manage/cn";
import { formatMoney } from "@/lib/manage/money";
import { LEAD_STAGES } from "@/lib/manage/validation";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { TopBarViewSwitcher } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  Dialog,
  DialogContent,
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
  StatusChip,
  StatusDot,
  type StatusTone,
} from "@/components/manage/ui";
import { updateClientStageAction } from "@/app/manage/clients/actions";
import { ClientFormDialog } from "./ClientFormDialog";

export interface ClientListItem {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  currency: string;
  leadStage: (typeof LEAD_STAGES)[number];
  status: "ACTIVE" | "PROSPECT" | "PAUSED" | "ARCHIVED";
  source: string | null;
  nextFollowUpAt: string | null;
  projectCount: number;
  ltvMinor: number;
  outstandingMinor: number;
  tags: string[];
}

const STAGE_META: Record<
  (typeof LEAD_STAGES)[number],
  { label: string; tone: StatusTone }
> = {
  LEAD: { label: "Lead", tone: "neutral" },
  CONTACTED: { label: "Contacted", tone: "sky" },
  PROPOSAL_SENT: { label: "Proposal sent", tone: "lilac" },
  NEGOTIATION: { label: "Negotiation", tone: "peach" },
  WON: { label: "Won", tone: "mint" },
  LOST: { label: "Lost", tone: "rose" },
};

const STATUS_TONE: Record<ClientListItem["status"], StatusTone> = {
  ACTIVE: "mint",
  PROSPECT: "sky",
  PAUSED: "peach",
  ARCHIVED: "neutral",
};

function KanbanClientCard({
  client,
  detailHref,
  onMoveStage,
}: {
  client: ClientListItem;
  detailHref: string;
  onMoveStage: (clientId: string, stage: (typeof LEAD_STAGES)[number]) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: client.id,
  });

  const style: React.CSSProperties | undefined = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  const [nowMs] = React.useState(() => Date.now());
  const isOverdueFollowUp =
    client.nextFollowUpAt && new Date(client.nextFollowUpAt).getTime() < nowMs;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "rounded-[13px] border border-black/[0.06] bg-white p-3 space-y-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] cursor-grab active:cursor-grabbing transition-shadow",
        isDragging && "opacity-80 shadow-[var(--m-shadow-popover)] z-20"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Link
          href={detailHref}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-[13px] font-medium text-[#1D1D1F] hover:underline leading-snug"
        >
          {client.company || client.name}
        </Link>
        <StatusChip tone={STATUS_TONE[client.status]}>{client.status}</StatusChip>
      </div>

      {client.company ? (
        <p className="text-[12px] text-[#6E6E73] truncate">{client.name}</p>
      ) : null}

      <div className="flex items-center justify-between text-[11px] text-[#6E6E73] pt-1.5 border-t border-black/[0.05]">
        <span className="tabular-nums font-medium text-[#1D1D1F]">
          LTV {formatMoney(client.ltvMinor, client.currency, { compact: true })}
        </span>
        <span>{client.projectCount} proj</span>
      </div>

      {client.nextFollowUpAt ? (
        <div className="flex items-center justify-between gap-1">
          <StatusChip tone={isOverdueFollowUp ? "rose" : "neutral"}>
            <CalendarClock className="h-3 w-3" />
            <span>{format(new Date(client.nextFollowUpAt), "dd MMM")}</span>
          </StatusChip>
          <select
            aria-label={`Change stage for ${client.company || client.name}`}
            value={client.leadStage}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) =>
              onMoveStage(client.id, e.target.value as (typeof LEAD_STAGES)[number])
            }
            className="h-6 rounded-[6px] border border-black/[0.08] bg-[#F7F7F9] px-1 text-[10px] text-[#6E6E73]"
          >
            {LEAD_STAGES.map((st) => (
              <option key={st} value={st}>
                {STAGE_META[st].label}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  );
}

function KanbanColumn({
  stage,
  clients,
  href,
  onMoveStage,
}: {
  stage: (typeof LEAD_STAGES)[number];
  clients: ClientListItem[];
  href: (p: string) => string;
  onMoveStage: (clientId: string, stage: (typeof LEAD_STAGES)[number]) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const meta = STAGE_META[stage];

  return (
    <RecessedCard
      nested
      className={cn(
        "w-[262px] shrink-0 bg-[#F9F9FB] flex flex-col min-h-[390px] transition-colors",
        isOver && "bg-[#EFEFF4] border-black/[0.2]"
      )}
    >
      <div ref={setNodeRef} className="flex flex-col flex-1">
        <RecessedCardHeader className="bg-white/80 px-3 py-2">
          <StatusChip tone={meta.tone}>{meta.label}</StatusChip>
          <span className="text-[11px] font-medium text-[#86868B] tabular-nums">
            {clients.length}
          </span>
        </RecessedCardHeader>

        <div className="space-y-2 p-2.5 flex-1">
          {clients.map((client) => (
            <KanbanClientCard
              key={client.id}
              client={client}
              detailHref={href(`/manage/clients/${client.id}`)}
              onMoveStage={onMoveStage}
            />
          ))}
        </div>
      </div>
    </RecessedCard>
  );
}

type ClientStatusTab = "ALL" | "ACTIVE" | "PROSPECT" | "PAUSED" | "ARCHIVED";

export function ClientsWorkspace({ initialClients }: { initialClients: ClientListItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { href } = useManageShell();

  const [clients, setClients] = React.useState(initialClients);
  const [view, setView] = React.useState<"board" | "table">("board");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ClientStatusTab>("ALL");
  const [createOpen, setCreateOpen] = React.useState(searchParams.get("new") === "1");
  const [wonPromptClient, setWonPromptClient] = React.useState<ClientListItem | null>(null);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [feedbackError, setFeedbackError] = React.useState<string | null>(null);
  const [nowMs] = React.useState(() => Date.now());

  React.useEffect(() => {
    setClients(initialClients);
  }, [initialClients]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const filteredClients = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.company?.toLowerCase().includes(q) ?? false) ||
        (c.email?.toLowerCase().includes(q) ?? false) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [clients, search, statusFilter]);

  const moveStage = React.useCallback(
    async (clientId: string, nextStage: (typeof LEAD_STAGES)[number]) => {
      const target = clients.find((c) => c.id === clientId);
      if (!target || target.leadStage === nextStage) return;

      const prev = clients;
      setFeedbackError(null);
      setClients((curr) =>
        curr.map((c) =>
          c.id === clientId
            ? {
                ...c,
                leadStage: nextStage,
                status: nextStage === "WON" && c.status === "PROSPECT" ? "ACTIVE" : c.status,
              }
            : c
        )
      );

      const res = await updateClientStageAction({ clientId, leadStage: nextStage });
      if (!res.ok) {
        setClients(prev);
        setFeedbackError(res.error);
        return;
      }

      if (nextStage === "WON") {
        setWonPromptClient(target);
      }
      router.refresh();
    },
    [clients, router]
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const clientId = String(active.id);
    const nextStage = String(over.id) as (typeof LEAD_STAGES)[number];
    if (LEAD_STAGES.includes(nextStage)) {
      void moveStage(clientId, nextStage);
    }
  }

  const columnHelper = createColumnHelper<ClientListItem>();
  const columns = React.useMemo(
    () => [
      columnHelper.accessor((row) => row.company || row.name, {
        id: "name",
        header: "Client",
        cell: (info) => {
          const row = info.row.original;
          return (
            <Link
              href={href(`/manage/clients/${row.id}`)}
              className="font-medium text-[#1D1D1F] hover:underline"
            >
              {row.company || row.name}
              {row.company ? (
                <span className="ml-1.5 font-normal text-[#86868B]">{row.name}</span>
              ) : null}
            </Link>
          );
        },
      }),
      columnHelper.accessor("leadStage", {
        header: "Stage",
        cell: (info) => {
          const meta = STAGE_META[info.getValue()];
          return <StatusChip tone={meta.tone}>{meta.label}</StatusChip>;
        },
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => (
          <StatusChip tone={STATUS_TONE[info.getValue()]}>{info.getValue()}</StatusChip>
        ),
      }),
      columnHelper.accessor("projectCount", {
        header: "Projects",
        cell: (info) => <span className="tabular-nums text-[#6E6E73]">{info.getValue()}</span>,
      }),
      columnHelper.accessor("ltvMinor", {
        header: "Lifetime value",
        cell: (info) => (
          <span className="tabular-nums font-medium text-[#1D1D1F]">
            {formatMoney(info.getValue(), info.row.original.currency)}
          </span>
        ),
      }),
      columnHelper.accessor("outstandingMinor", {
        header: "Outstanding",
        cell: (info) => (
          <span className="tabular-nums text-[#6E6E73]">
            {formatMoney(info.getValue(), info.row.original.currency)}
          </span>
        ),
      }),
      columnHelper.accessor("nextFollowUpAt", {
        header: "Follow-up",
        cell: (info) => {
          const val = info.getValue();
          if (!val) return <span className="text-[#86868B]">—</span>;
          const overdue = new Date(val).getTime() < nowMs;
          return (
            <StatusChip tone={overdue ? "rose" : "neutral"}>
              {format(new Date(val), "dd MMM yyyy")}
            </StatusChip>
          );
        },
      }),
    ],
    [columnHelper, href, nowMs]
  );

  const table = useReactTable({
    data: filteredClients,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const activeCount = clients.filter((c) => c.status === "ACTIVE").length;
  const prospectCount = clients.filter((c) => c.status === "PROSPECT").length;
  const totalLtvMinor = clients.reduce((s, c) => s + c.ltvMinor, 0);
  const totalOutstandingMinor = clients.reduce((s, c) => s + c.outstandingMinor, 0);

  const colSpanClass = (colId: string) => {
    switch (colId) {
      case "name":
        return "md:col-span-3";
      case "leadStage":
      case "status":
      case "ltvMinor":
      case "nextFollowUpAt":
        return "md:col-span-2";
      default:
        return "md:col-span-1";
    }
  };

  const viewPill = (
    <SegmentedControl
      size="xs"
      value={view}
      onChange={setView}
      options={[
        { id: "board", label: "Board", icon: <Kanban className="h-3 w-3" /> },
        { id: "table", label: "Table", icon: <List className="h-3 w-3" /> },
      ]}
    />
  );

  return (
    <div className="space-y-5 w-full">
      <TopBarViewSwitcher>{viewPill}</TopBarViewSwitcher>

      <SectionHeader
        title="Clients & Pipeline"
        subtitle="One record from first lead through retained client delivery."
        info="Track active accounts, pipeline conversion stages, lifetime revenue, and scheduled follow-ups."
        icon={<Users className="h-3.5 w-3.5" />}
        actions={
          <>
            <div className="lg:hidden">{viewPill}</div>
            <Button variant="primary" size="md" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>New client</span>
            </Button>
          </>
        }
      />

      <MetricStrip columns={4}>
        <MetricStripItem
          label="Active Accounts"
          value={String(activeCount)}
          info="Retained and active studio client accounts."
          badge={<StatusChip tone="mint">{clients.length} total</StatusChip>}
        />
        <MetricStripItem
          label="Open Prospects"
          value={String(prospectCount)}
          info="Leads actively progressing through your sales pipeline."
        />
        <MetricStripItem
          label="Lifetime Value"
          value={formatMoney(totalLtvMinor, "INR", { compact: true })}
          info="Total historical collected value across all clients."
        />
        <MetricStripItem
          label="Outstanding"
          value={formatMoney(totalOutstandingMinor, "INR", { compact: true })}
          info="Unpaid open balances across client invoices."
          badge={
            totalOutstandingMinor > 0 ? (
              <StatusChip tone="peach">Receivable</StatusChip>
            ) : (
              <StatusChip tone="mint">Settled</StatusChip>
            )
          }
        />
      </MetricStrip>

      <SectionRaiser />

      {/* Switch tabs + Filter input */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { id: "ALL", label: "All", count: clients.length },
            { id: "ACTIVE", label: "Active", count: activeCount },
            { id: "PROSPECT", label: "Prospect", count: prospectCount },
            {
              id: "PAUSED",
              label: "Paused",
              count: clients.filter((c) => c.status === "PAUSED").length,
            },
          ]}
        />

        <div className="relative flex-1 min-w-[200px] max-w-[300px]">
          <Search className="h-3.5 w-3.5 text-[#9A9A96] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by client, company, email..."
            className="pl-7"
          />
        </div>
      </div>

      {feedbackError ? (
        <div className="rounded-[10px] bg-[#FAE7EA] px-3 py-2 text-[12px] text-[#7D2F3D]">
          {feedbackError}
        </div>
      ) : null}

      {clients.length === 0 ? (
        <EmptyState
          icon={<Users className="h-4 w-4" />}
          title="No clients yet"
          description="Add your first lead or client to track pipeline stages, contacts, follow-ups, and invoices."
          action={
            <Button variant="primary" size="md" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add client</span>
            </Button>
          }
        />
      ) : view === "board" ? (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="flex items-start gap-3 overflow-x-auto pb-2">
            {LEAD_STAGES.map((stage) => (
              <KanbanColumn
                key={stage}
                stage={stage}
                clients={filteredClients.filter((c) => c.leadStage === stage)}
                href={href}
                onMoveStage={moveStage}
              />
            ))}
          </div>
        </DndContext>
      ) : (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone="mint" />
              <span>Client Directory</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">
                ({table.getRowModel().rows.length})
              </span>
            </span>
            <span className="text-[11px] text-[#86868B]">Click column headers to sort</span>
          </RecessedCardHeader>

          {table.getRowModel().rows.length === 0 ? (
            <EnterpriseTableEmpty title="No matching clients" />
          ) : (
            <>
              {table.getHeaderGroups().map((hg) => (
                <EnterpriseTableHead key={hg.id}>
                  {hg.headers.map((header) => (
                    <button
                      key={header.id}
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className={cn(
                        "inline-flex items-center gap-1 text-left hover:text-[#1D1D1F] cursor-pointer select-none",
                        colSpanClass(header.column.id)
                      )}
                    >
                      <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  ))}
                </EnterpriseTableHead>
              ))}

              <EnterpriseTableBody>
                {table.getRowModel().rows.map((row) => (
                  <EnterpriseTableRow key={row.id}>
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                      {row.getVisibleCells().map((cell) => (
                        <div key={cell.id} className={cn("min-w-0 truncate", colSpanClass(cell.column.id))}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </div>
                      ))}
                    </div>
                  </EnterpriseTableRow>
                ))}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      )}

      <ClientFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(created) => {
          if (created.leadStage === "WON") {
            setWonPromptClient({
              id: created.id,
              name: created.name,
              company: created.company,
              email: null,
              phone: null,
              currency: created.currency,
              leadStage: "WON",
              status: "ACTIVE",
              source: null,
              nextFollowUpAt: null,
              projectCount: 0,
              ltvMinor: 0,
              outstandingMinor: 0,
              tags: [],
            });
          }
        }}
      />

      {/* Prompt when moving client to WON */}
      <Dialog open={Boolean(wonPromptClient)} onOpenChange={(o) => !o && setWonPromptClient(null)}>
        <DialogContent
          title="Client moved to Won"
          description="Would you like to spin up a project pre-filled for this client right now?"
        >
          <div className="space-y-4">
            <div className="rounded-[12px] border border-black/[0.06] bg-[#F9F9FB] p-3 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-white border border-black/[0.07] flex items-center justify-center">
                <Briefcase className="h-4 w-4 text-[#1D1D1F]" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-[#1D1D1F]">
                  {wonPromptClient?.company || wonPromptClient?.name}
                </p>
                <p className="text-[12px] text-[#6E6E73]">
                  Currency: {wonPromptClient?.currency ?? "INR"}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button variant="secondary" size="md" onClick={() => setWonPromptClient(null)}>
                Later
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  const id = wonPromptClient?.id;
                  setWonPromptClient(null);
                  if (id) {
                    router.push(href(`/manage/projects?new=1&clientId=${id}`));
                  }
                }}
              >
                Create project
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
