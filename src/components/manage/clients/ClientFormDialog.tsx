"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/manage/ui/Dialog";
import { Button } from "@/components/manage/ui/Button";
import { Input, Select, Textarea } from "@/components/manage/ui/Input";
import { createClientAction, updateClientAction } from "@/app/manage/clients/actions";
import { CLIENT_STATUSES, LEAD_STAGES } from "@/lib/manage/validation";

export interface ClientEditableData {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  gstin: string | null;
  currency: string;
  paymentTermsDays: number;
  source: string | null;
  leadStage: (typeof LEAD_STAGES)[number];
  status: (typeof CLIENT_STATUSES)[number];
  notes: string | null;
  nextFollowUpAt: string | null;
  tags: string[];
}

interface ClientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: ClientEditableData | null;
  onCreated?: (created: {
    id: string;
    name: string;
    company: string | null;
    currency: string;
    leadStage: string;
  }) => void;
}

function ClientFormBody({
  onOpenChange,
  initial,
  onCreated,
}: Omit<ClientFormDialogProps, "open">) {
  const router = useRouter();
  const isEdit = Boolean(initial);

  const [name, setName] = React.useState(initial?.name ?? "");
  const [company, setCompany] = React.useState(initial?.company ?? "");
  const [email, setEmail] = React.useState(initial?.email ?? "");
  const [phone, setPhone] = React.useState(initial?.phone ?? "");
  const [address, setAddress] = React.useState(initial?.address ?? "");
  const [gstin, setGstin] = React.useState(initial?.gstin ?? "");
  const [currency, setCurrency] = React.useState(initial?.currency ?? "INR");
  const [paymentTermsDays, setPaymentTermsDays] = React.useState(
    String(initial?.paymentTermsDays ?? 14)
  );
  const [source, setSource] = React.useState(initial?.source ?? "");
  const [leadStage, setLeadStage] = React.useState<(typeof LEAD_STAGES)[number]>(
    initial?.leadStage ?? "LEAD"
  );
  const [status, setStatus] = React.useState<(typeof CLIENT_STATUSES)[number]>(
    initial?.status ?? "PROSPECT"
  );
  const [nextFollowUpAt, setNextFollowUpAt] = React.useState(
    initial?.nextFollowUpAt ? initial.nextFollowUpAt.slice(0, 10) : ""
  );
  const [tags, setTags] = React.useState(initial?.tags.join(", ") ?? "");
  const [notes, setNotes] = React.useState(initial?.notes ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        name,
        company,
        email,
        phone,
        address,
        gstin,
        currency,
        paymentTermsDays: Number(paymentTermsDays) || 14,
        source,
        leadStage,
        status,
        nextFollowUpAt,
        tags,
        notes,
      };

      const res =
        isEdit && initial
          ? await updateClientAction({ ...payload, id: initial.id })
          : await createClientAction(payload);

      if (!res.ok) {
        setError(res.error);
        return;
      }

      onOpenChange(false);
      router.refresh();
      if (!isEdit && res.data?.id) {
        onCreated?.({
          id: res.data.id,
          name,
          company: company || null,
          currency,
          leadStage,
        });
      }
    } catch {
      setError("Failed to save client.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">
            Primary contact name *
          </label>
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Aarav Mehta"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Company / Studio</label>
          <Input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Maéra Luxury Group"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Email</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Phone</label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98480 00000"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Stage</label>
          <Select
            value={leadStage}
            onChange={(e) => setLeadStage(e.target.value as (typeof LEAD_STAGES)[number])}
          >
            {LEAD_STAGES.map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Status</label>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as (typeof CLIENT_STATUSES)[number])}
          >
            {CLIENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Currency</label>
          <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Terms (days)</label>
          <Input
            type="number"
            min={0}
            max={180}
            value={paymentTermsDays}
            onChange={(e) => setPaymentTermsDays(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">GSTIN / Tax ID</label>
          <Input
            value={gstin}
            onChange={(e) => setGstin(e.target.value)}
            placeholder="36ABCDE1234F1Z5"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Lead source</label>
          <Input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Referral / Portfolio"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Next follow-up</label>
          <Input
            type="date"
            value={nextFollowUpAt}
            onChange={(e) => setNextFollowUpAt(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">Address</label>
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="City, State, Postal Code"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[#252525]">
            Tags (comma-separated)
          </label>
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="retainer, enterprise, design"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-[12px] font-medium text-[#252525]">Notes</label>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Communication preferences, billing notes, context..."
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
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Create client"}
        </Button>
      </div>
    </form>
  );
}

export function ClientFormDialog({
  open,
  onOpenChange,
  initial,
  onCreated,
}: ClientFormDialogProps) {
  const isEdit = Boolean(initial);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEdit ? "Edit client" : "New client or lead"}
        description="Leads and active clients share one record across stages."
      >
        {open ? (
          <ClientFormBody
            key={initial?.id ?? "new"}
            onOpenChange={onOpenChange}
            initial={initial}
            onCreated={onCreated}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
