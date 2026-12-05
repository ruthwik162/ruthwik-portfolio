"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, Trash2 } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { Dialog, DialogContent } from "@/components/manage/ui/Dialog";
import { Button } from "@/components/manage/ui/Button";
import { Input, Select } from "@/components/manage/ui/Input";
import { BILLING_TYPES, PRIORITIES, PROJECT_STAGES } from "@/lib/manage/validation";
import { createProjectAction } from "@/app/manage/projects/actions";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";

export interface ClientOption {
  id: string;
  label: string;
  currency: string;
}

interface MilestoneDraft {
  title: string;
  dueDate: string;
  amountMajor: string;
}

const PROJECT_COLORS = [
  "#6B8E78",
  "#8D7B9B",
  "#9A7D65",
  "#5E7C94",
  "#A26D6D",
  "#252525",
];

const STEPS = [
  { num: 1, title: "Client & basics", subtitle: "Who it is for & timeline" },
  { num: 2, title: "Scope & budget", subtitle: "Billing model & links" },
  { num: 3, title: "Milestones", subtitle: "Payment & delivery checkpoints" },
];

function ProjectCreateStepperBody({
  onOpenChange,
  clients,
  defaultClientId,
}: {
  onOpenChange: (open: boolean) => void;
  clients: ClientOption[];
  defaultClientId?: string | null;
}) {
  const router = useRouter();
  const { href } = useManageShell();

  const initialClient = clients.find((c) => c.id === (defaultClientId || clients[0]?.id));

  const [step, setStep] = React.useState(1);
  const [clientId, setClientId] = React.useState(initialClient?.id ?? "");
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [type, setType] = React.useState("Web Platform");
  const [stage, setStage] = React.useState<(typeof PROJECT_STAGES)[number]>("DISCOVERY");
  const [priority, setPriority] = React.useState<(typeof PRIORITIES)[number]>("MEDIUM");
  const [color, setColor] = React.useState(PROJECT_COLORS[0]);
  const [startDate, setStartDate] = React.useState("");
  const [deadline, setDeadline] = React.useState("");

  const [billingType, setBillingType] = React.useState<(typeof BILLING_TYPES)[number]>("FIXED");
  const [budgetMajor, setBudgetMajor] = React.useState("0");
  const [hourlyRateMajor, setHourlyRateMajor] = React.useState("");
  const [currency, setCurrency] = React.useState(initialClient?.currency ?? "INR");
  const [repoUrl, setRepoUrl] = React.useState("");
  const [liveUrl, setLiveUrl] = React.useState("");
  const [techStack, setTechStack] = React.useState("Next.js, TypeScript, PostgreSQL");
  const [includeDefaultChecklist, setIncludeDefaultChecklist] = React.useState(true);

  const [milestones, setMilestones] = React.useState<MilestoneDraft[]>([
    { title: "Kickoff & Architecture", dueDate: "", amountMajor: "" },
  ]);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  function handleClientChange(id: string) {
    setClientId(id);
    const found = clients.find((c) => c.id === id);
    if (found) setCurrency(found.currency);
  }

  async function handleFinish() {
    setError(null);
    if (!clientId) {
      setError("Please select a client first.");
      setStep(1);
      return;
    }
    if (!name.trim()) {
      setError("Project name is required.");
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await createProjectAction({
        clientId,
        name,
        code,
        type,
        stage,
        status: "ACTIVE",
        priority,
        billingType,
        budgetMajor: Number(budgetMajor) || 0,
        hourlyRateMajor: hourlyRateMajor ? Number(hourlyRateMajor) : undefined,
        currency,
        color,
        startDate,
        deadline,
        repoUrl,
        liveUrl,
        techStack,
        includeDefaultChecklist,
        milestones: milestones
          .filter((m) => m.title.trim().length > 0)
          .map((m) => ({
            title: m.title.trim(),
            dueDate: m.dueDate,
            amountMajor: m.amountMajor ? Number(m.amountMajor) : undefined,
          })),
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      onOpenChange(false);
      router.refresh();
      if (res.data?.id) {
        router.push(href(`/manage/projects/${res.data.id}`));
      }
    } catch {
      setError("Failed to create project.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-5">
      <ol className="space-y-4 border-b md:border-b-0 md:border-r border-[#EDEDEA] pb-3 md:pb-0 md:pr-4">
        {STEPS.map((s) => {
          const done = step > s.num;
          const current = step === s.num;
          return (
            <li key={s.num} className="flex items-start gap-2.5">
              <span
                className={cn(
                  "h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0 mt-0.5",
                  done && "bg-[#E4F3EA] text-[#1F5E3B]",
                  current && "border border-dashed border-[#252525] text-[#252525]",
                  !done && !current && "border border-[#EDEDEA] text-[#9A9A96]"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : s.num}
              </span>
              <button
                type="button"
                onClick={() => setStep(s.num)}
                className="text-left cursor-pointer"
              >
                <p
                  className={cn(
                    "text-[13px] leading-tight",
                    current ? "font-semibold text-[#252525]" : "font-medium text-[#6B6B68]"
                  )}
                >
                  {s.title}
                </p>
                <p className="text-[11px] text-[#9A9A96] mt-0.5">{s.subtitle}</p>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="space-y-3">
        {step === 1 ? (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#252525]">Client *</label>
              <Select value={clientId} onChange={(e) => handleClientChange(e.target.value)}>
                {clients.length === 0 ? (
                  <option value="">No clients available</option>
                ) : (
                  clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))
                )}
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2 space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Project name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Booking & CRM Portal"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Code</label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="MAE-01"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Type</label>
                <Input value={type} onChange={(e) => setType(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Stage</label>
                <Select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as (typeof PROJECT_STAGES)[number])}
                >
                  {PROJECT_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st.replaceAll("_", " ")}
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Start date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Deadline</label>
                <Input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#252525]">
                Calendar colour
              </label>
              <div className="flex items-center gap-2 pt-0.5">
                {PROJECT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColor(hex)}
                    aria-label={`Select color ${hex}`}
                    className={cn(
                      "h-6 w-6 rounded-full cursor-pointer transition-transform",
                      color === hex && "ring-2 ring-[#252525] ring-offset-2 scale-105"
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Billing</label>
                <Select
                  value={billingType}
                  onChange={(e) =>
                    setBillingType(e.target.value as (typeof BILLING_TYPES)[number])
                  }
                >
                  {BILLING_TYPES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Currency</label>
                <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Budget ({currency})
                </label>
                <Input
                  type="number"
                  min={0}
                  value={budgetMajor}
                  onChange={(e) => setBudgetMajor(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Hourly rate</label>
                <Input
                  type="number"
                  min={0}
                  value={hourlyRateMajor}
                  onChange={(e) => setHourlyRateMajor(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Repository URL
                </label>
                <Input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/..."
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Live URL</label>
                <Input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#252525]">
                Tech stack (comma-separated)
              </label>
              <Input
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="Next.js, TypeScript, Prisma"
              />
            </div>

            <label className="flex items-center gap-2 text-[12px] text-[#252525] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={includeDefaultChecklist}
                onChange={(e) => setIncludeDefaultChecklist(e.target.checked)}
                className="rounded border-[#EDEDEA]"
              />
              <span>
                Pre-populate standard 5-step onboarding checklist (Contract, Advance, Assets,
                Domain, Kickoff)
              </span>
            </label>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-[#252525]">Initial milestones</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setMilestones((prev) => [
                    ...prev,
                    { title: "", dueDate: "", amountMajor: "" },
                  ])
                }
              >
                <Plus className="h-3 w-3" />
                <span>Add row</span>
              </Button>
            </div>

            <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
              {milestones.map((m, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_120px_100px_28px] gap-1.5 items-center"
                >
                  <Input
                    placeholder="Milestone title"
                    value={m.title}
                    onChange={(e) =>
                      setMilestones((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row))
                      )
                    }
                  />
                  <Input
                    type="date"
                    value={m.dueDate}
                    onChange={(e) =>
                      setMilestones((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, dueDate: e.target.value } : row
                        )
                      )
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Amount"
                    value={m.amountMajor}
                    onChange={(e) =>
                      setMilestones((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, amountMajor: e.target.value } : row
                        )
                      )
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove milestone"
                    onClick={() => setMilestones((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-[8px] bg-[#FAE7EA] px-2.5 py-2 text-[12px] text-[#7D2F3D]">
            {error}
          </div>
        ) : null}

        <div className="flex items-center justify-between pt-3 border-t border-[#EDEDEA]">
          <Button
            variant="secondary"
            size="md"
            onClick={() => (step === 1 ? onOpenChange(false) : setStep((s) => s - 1))}
          >
            {step === 1 ? "Cancel" : "Back"}
          </Button>
          {step < 3 ? (
            <Button variant="primary" size="md" onClick={() => setStep((s) => s + 1)}>
              Next step
            </Button>
          ) : (
            <Button variant="primary" size="md" disabled={submitting} onClick={handleFinish}>
              {submitting ? "Creating..." : "Create project"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProjectCreateStepper({
  open,
  onOpenChange,
  clients,
  defaultClientId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clients: ClientOption[];
  defaultClientId?: string | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[720px]"
        title="New project"
        description="Set up client context, billing scope, and initial delivery milestones."
      >
        {open ? (
          <ProjectCreateStepperBody
            key={defaultClientId ?? "default"}
            onOpenChange={onOpenChange}
            clients={clients}
            defaultClientId={defaultClientId}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
