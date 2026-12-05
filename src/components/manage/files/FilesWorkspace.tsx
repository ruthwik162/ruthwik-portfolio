"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, FolderOpen, Plus, Search, Trash2 } from "@/components/manage/ui/Icons";
import { FILE_PROVIDERS } from "@/lib/manage/validation";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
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
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  Select,
  StatusChip,
  StatusDot,
} from "@/components/manage/ui";
import { addFileLinkAction } from "@/app/manage/clients/actions";
import { deleteFileLinkAction } from "@/app/manage/files/actions";

export interface FileLinkRow {
  id: string;
  name: string;
  provider: string;
  url: string;
  notes: string | null;
  clientId: string | null;
  clientName: string | null;
  projectId: string | null;
  projectName: string | null;
}

type ProviderTab = "ALL" | (typeof FILE_PROVIDERS)[number];

export function FilesWorkspace({
  files,
  clients,
  projects,
}: {
  files: FileLinkRow[];
  clients: Array<{ id: string; label: string }>;
  projects: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const { href } = useManageShell();

  const [search, setSearch] = React.useState("");
  const [providerFilter, setProviderFilter] = React.useState<ProviderTab>("ALL");
  const [open, setOpen] = React.useState(false);

  const [name, setName] = React.useState("");
  const [provider, setProvider] = React.useState<(typeof FILE_PROVIDERS)[number]>("DRIVE");
  const [url, setUrl] = React.useState("");
  const [clientId, setClientId] = React.useState("");
  const [projectId, setProjectId] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const filtered = files.filter((f) => {
    if (providerFilter !== "ALL" && f.provider !== providerFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      (f.clientName?.toLowerCase().includes(q) ?? false) ||
      (f.projectName?.toLowerCase().includes(q) ?? false)
    );
  });

  const linkedToClients = files.filter((f) => f.clientId !== null).length;
  const linkedToProjects = files.filter((f) => f.projectId !== null).length;

  return (
    <div className="space-y-5 w-full">
      <SectionHeader
        title="Files Library"
        subtitle="Central link directory across Drive, Figma, GitHub, and Notion."
        info="Index external design files, repos, and client handoff docs without uploading binaries."
        icon={<FolderOpen className="h-3.5 w-3.5" />}
        actions={
          <Button variant="primary" size="md" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>Link file</span>
          </Button>
        }
      />

      <MetricStrip columns={3}>
        <MetricStripItem
          label="Total Resources"
          value={String(files.length)}
          info="All indexed external file links across providers."
        />
        <MetricStripItem
          label="Client-Linked"
          value={String(linkedToClients)}
          info="Assets associated with a specific client record."
        />
        <MetricStripItem
          label="Project-Linked"
          value={String(linkedToProjects)}
          info="Design or repo deliverables attached to active projects."
        />
      </MetricStrip>

      <SectionRaiser />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={providerFilter}
          onChange={setProviderFilter}
          options={[
            { id: "ALL", label: "All", count: files.length },
            ...FILE_PROVIDERS.map((p) => ({
              id: p,
              label: p,
              count: files.filter((f) => f.provider === p).length,
            })),
          ]}
        />

        <div className="relative flex-1 min-w-[200px] max-w-[300px]">
          <Search className="h-3.5 w-3.5 text-[#9A9A96] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter files, client, project..."
            className="pl-7"
          />
        </div>
      </div>

      {files.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-4 w-4" />}
          title="No linked files yet"
          description="Keep Drive folders, Figma canvases, and GitHub repositories organized by client and project."
          action={
            <Button variant="primary" size="md" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Link first file</span>
            </Button>
          }
        />
      ) : (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone="sky" />
              <span>Linked Resources</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">({filtered.length})</span>
            </span>
            <span className="text-[11px] text-[#86868B]">External asset directory</span>
          </RecessedCardHeader>

          {filtered.length === 0 ? (
            <EnterpriseTableEmpty title="No matching files" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-4">Resource</span>
                <span className="col-span-2">Provider</span>
                <span className="col-span-3">Client</span>
                <span className="col-span-2">Project</span>
                <span className="col-span-1 text-right">Actions</span>
              </EnterpriseTableHead>
              <EnterpriseTableBody>
                {filtered.map((f) => (
                  <EnterpriseTableRow key={f.id}>
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                      <div className="md:col-span-4 min-w-0">
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-[13px] text-[#1D1D1F] hover:underline truncate max-w-full"
                        >
                          <span className="truncate">{f.name}</span>
                          <ExternalLink className="h-3 w-3 text-[#86868B] shrink-0" />
                        </a>
                        {f.notes ? (
                          <p className="text-[11px] text-[#86868B] truncate">{f.notes}</p>
                        ) : null}
                      </div>

                      <div className="md:col-span-2">
                        <StatusChip tone="sky">{f.provider}</StatusChip>
                      </div>

                      <div className="md:col-span-3 text-[12.5px] text-[#6E6E73] truncate">
                        {f.clientId ? (
                          <Link href={href(`/manage/clients/${f.clientId}`)} className="hover:underline">
                            {f.clientName}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </div>

                      <div className="md:col-span-2 text-[12.5px] text-[#6E6E73] truncate">
                        {f.projectId ? (
                          <Link
                            href={href(`/manage/projects/${f.projectId}`)}
                            className="hover:underline"
                          >
                            {f.projectName}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </div>

                      <div className="md:col-span-1 flex justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete link"
                          onClick={async () => {
                            await deleteFileLinkAction(f.id);
                            router.refresh();
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </EnterpriseTableRow>
                ))}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Link external resource">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setBusy(true);
              const res = await addFileLinkAction({
                name,
                provider,
                url,
                clientId: clientId || undefined,
                projectId: projectId || undefined,
                notes,
              });
              setBusy(false);
              if (!res.ok) {
                setError(res.error);
                return;
              }
              setOpen(false);
              setName("");
              setUrl("");
              setNotes("");
              router.refresh();
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Title *</label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Design System Figma"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Provider</label>
                <Select
                  value={provider}
                  onChange={(e) =>
                    setProvider(e.target.value as (typeof FILE_PROVIDERS)[number])
                  }
                >
                  {FILE_PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#252525]">URL *</label>
              <Input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">Any client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
              <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                <option value="">Any project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>

            <Input
              placeholder="Optional notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            {error ? (
              <div className="rounded-[8px] bg-[#FAE7EA] px-2.5 py-2 text-[12px] text-[#7D2F3D]">
                {error}
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EDEDEA]">
              <Button variant="secondary" size="md" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                {busy ? "Saving..." : "Save link"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
