"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Download, KeyRound, Settings, ShieldCheck, Trash2 } from "@/components/manage/ui/Icons";
import {
  Button,
  Card,
  Input,
  MetricStrip,
  MetricStripItem,
  SectionHeader,
  SectionRaiser,
  Select,
  StatusChip,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@/components/manage/ui";
import {
  beginTotpSetupAction,
  changePasswordAction,
  clearReadNotificationsAction,
  disableTotpAction,
  revokeSessionAction,
  updateBusinessSettingsAction,
  verifyAndEnableTotpAction,
} from "@/app/manage/settings/actions";

export interface SettingsPayload {
  profile: {
    businessName: string;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    logoUrl: string;
    gstin: string;
    pan: string;
    defaultCurrency: string;
    invoicePrefix: string;
    invoiceNextSeq: number;
    gstEnabled: boolean;
    tdsEnabled: boolean;
    tdsBps: number;
    lateFeeBps: number;
    defaultNotes: string;
    defaultTerms: string;
    bankName: string;
    accountName: string;
    accountNumber: string;
    ifscCode: string;
    upiId: string;
    razorpayEnabled: boolean;
  };
  totpEnabled: boolean;
  resendConfigured: boolean;
  currentJti: string | null;
  sessions: Array<{
    id: string;
    jti: string;
    userAgent: string | null;
    ipAddress: string | null;
    lastSeenAt: string;
    revokedAt: string | null;
  }>;
}

export function SettingsWorkspace({ data }: { data: SettingsPayload }) {
  const router = useRouter();
  const [form, setForm] = React.useState(data.profile);
  const [notice, setNotice] = React.useState<{ tone: "mint" | "rose"; text: string } | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Security states
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [totpSetup, setTotpSetup] = React.useState<{
    secret: string;
    otpAuthUri: string;
  } | null>(null);
  const [totpCode, setTotpCode] = React.useState("");
  const [recoveryCodes, setRecoveryCodes] = React.useState<string[]>([]);
  const [disablePass, setDisablePass] = React.useState("");

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    const res = await updateBusinessSettingsAction(form);
    setBusy(false);
    setNotice(
      res.ok
        ? { tone: "mint", text: "Settings saved." }
        : { tone: "rose", text: res.error }
    );
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-5 w-full max-w-[960px]">
      <SectionHeader
        title="Settings"
        subtitle="Studio identity, GST/TDS defaults, invoice numbering, security, and full data backup."
        info="Configure billing defaults, payment channels, two-factor authentication, and full JSON backups."
        icon={<Settings className="h-3.5 w-3.5" />}
      />

      <MetricStrip columns={4}>
        <MetricStripItem
          label="Default Currency"
          value={form.defaultCurrency}
          trailing={<span>{form.invoicePrefix}-</span>}
        />
        <MetricStripItem
          label="Tax Mode"
          value={form.gstEnabled ? "GST Active" : "No Tax"}
          badge={
            form.tdsEnabled ? (
              <StatusChip tone="sky">TDS {form.tdsBps / 100}%</StatusChip>
            ) : undefined
          }
        />
        <MetricStripItem
          label="2FA Security"
          value={data.totpEnabled ? "Enabled" : "Off"}
          badge={
            <StatusChip tone={data.totpEnabled ? "mint" : "peach"}>
              {data.totpEnabled ? "Protected" : "Optional"}
            </StatusChip>
          }
        />
        <MetricStripItem
          label="Active Sessions"
          value={String(data.sessions.filter((s) => !s.revokedAt).length)}
          trailing={<span>{data.resendConfigured ? "Email Live" : "Email Local"}</span>}
        />
      </MetricStrip>

      <SectionRaiser />

      {notice ? (
        <div
          className={
            notice.tone === "mint"
              ? "rounded-[8px] bg-[#E4F3EA] px-3 py-2 text-[12px] text-[#1F5E3B]"
              : "rounded-[8px] bg-[#FAE7EA] px-3 py-2 text-[12px] text-[#7D2F3D]"
          }
        >
          {notice.text}
        </div>
      ) : null}

      <Tabs defaultValue="business">
        <TabsList>
          <TabsTrigger value="business">Business &amp; Billing</TabsTrigger>
          <TabsTrigger value="payments">Payment &amp; Email</TabsTrigger>
          <TabsTrigger value="security">Security &amp; 2FA</TabsTrigger>
          <TabsTrigger value="backup">Backup &amp; Danger Zone</TabsTrigger>
        </TabsList>

        <TabsContent value="business">
          <Card>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Business / Studio Name
                  </label>
                  <Input
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Owner Name</label>
                  <Input
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Email</label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Phone</label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Address</label>
                <Input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">GSTIN</label>
                  <Input
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">PAN</label>
                  <Input
                    value={form.pan}
                    onChange={(e) => setForm({ ...form, pan: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Invoice Prefix
                  </label>
                  <Input
                    value={form.invoicePrefix}
                    onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Next Sequence #
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={form.invoiceNextSeq}
                    onChange={(e) =>
                      setForm({ ...form, invoiceNextSeq: Number(e.target.value) || 1 })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Default Currency
                  </label>
                  <Select
                    value={form.defaultCurrency}
                    onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </Select>
                </div>
                <label className="flex items-center gap-2 text-[12px] text-[#252525] h-[30px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.gstEnabled}
                    onChange={(e) => setForm({ ...form, gstEnabled: e.target.checked })}
                  />
                  <span>Enable GST by default</span>
                </label>
                <label className="flex items-center gap-2 text-[12px] text-[#252525] h-[30px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.tdsEnabled}
                    onChange={(e) => setForm({ ...form, tdsEnabled: e.target.checked })}
                  />
                  <span>Enable TDS ({form.tdsBps / 100}%)</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Default Invoice Notes
                  </label>
                  <Textarea
                    value={form.defaultNotes}
                    onChange={(e) => setForm({ ...form, defaultNotes: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Default Terms
                  </label>
                  <Textarea
                    value={form.defaultTerms}
                    onChange={(e) => setForm({ ...form, defaultTerms: e.target.value })}
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" size="md" disabled={busy}>
                {busy ? "Saving..." : "Save business settings"}
              </Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Bank Name</label>
                  <Input
                    value={form.bankName}
                    onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Account Holder
                  </label>
                  <Input
                    value={form.accountName}
                    onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Account Number
                  </label>
                  <Input
                    value={form.accountNumber}
                    onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">IFSC Code</label>
                  <Input
                    value={form.ifscCode}
                    onChange={(e) => setForm({ ...form, ifscCode: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">UPI ID</label>
                  <Input
                    value={form.upiId}
                    onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-[12px] text-[#252525] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.razorpayEnabled}
                  onChange={(e) => setForm({ ...form, razorpayEnabled: e.target.checked })}
                />
                <span>Enable Razorpay payment method option (feature flag)</span>
              </label>

              <div className="rounded-[10px] border border-[#EDEDEA] bg-[#F5F5F3]/70 p-3 flex items-center justify-between text-[12px]">
                <span>Resend Email Integration</span>
                <StatusChip tone={data.resendConfigured ? "mint" : "peach"}>
                  {data.resendConfigured ? "Configured" : "Add RESEND_API_KEY in .env"}
                </StatusChip>
              </div>

              <Button type="submit" variant="primary" size="md" disabled={busy}>
                Save payment settings
              </Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#252525]" />
                <h2 className="text-[14px] font-semibold text-[#252525]">Change Password</h2>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  const res = await changePasswordAction({ currentPassword, newPassword });
                  setBusy(false);
                  if (res.ok) {
                    setCurrentPassword("");
                    setNewPassword("");
                    setNotice({ tone: "mint", text: "Password updated." });
                  } else {
                    setNotice({ tone: "rose", text: res.error });
                  }
                }}
                className="space-y-2.5"
              >
                <Input
                  type="password"
                  required
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <Input
                  type="password"
                  required
                  minLength={8}
                  placeholder="New password (min 8 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <Button type="submit" variant="primary" size="md" disabled={busy}>
                  Update password
                </Button>
              </form>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#252525]" />
                  <h2 className="text-[14px] font-semibold text-[#252525]">TOTP 2FA</h2>
                </div>
                <StatusChip tone={data.totpEnabled ? "mint" : "neutral"}>
                  {data.totpEnabled ? "Enabled" : "Disabled"}
                </StatusChip>
              </div>

              {!data.totpEnabled && !totpSetup ? (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={async () => {
                    const res = await beginTotpSetupAction();
                    if (res.ok && res.data) setTotpSetup(res.data);
                  }}
                >
                  Set up authenticator app
                </Button>
              ) : null}

              {totpSetup ? (
                <div className="space-y-2.5 text-[12px]">
                  <p className="text-[#6B6B68]">
                    Add this secret key to 1Password / Google Authenticator / Authy:
                  </p>
                  <code className="block rounded-[8px] border border-[#EDEDEA] bg-[#F5F5F3] p-2 font-mono text-[11px] break-all">
                    {totpSetup.secret}
                  </code>
                  <p className="text-[11px] text-[#9A9A96] break-all">
                    URI: {totpSetup.otpAuthUri}
                  </p>
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="6-digit code"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                    />
                    <Button
                      variant="primary"
                      size="md"
                      onClick={async () => {
                        const res = await verifyAndEnableTotpAction(totpSetup.secret, totpCode);
                        if (res.ok && res.data) {
                          setRecoveryCodes(res.data.recoveryCodes);
                          setTotpSetup(null);
                          setTotpCode("");
                          router.refresh();
                        } else if (!res.ok) {
                          setNotice({ tone: "rose", text: res.error });
                        }
                      }}
                    >
                      Verify &amp; enable
                    </Button>
                  </div>
                </div>
              ) : null}

              {recoveryCodes.length > 0 ? (
                <div className="rounded-[8px] bg-[#E4F3EA] p-3 space-y-1 text-[12px] text-[#1F5E3B]">
                  <p className="font-semibold">Save these single-use recovery codes:</p>
                  <p className="font-mono text-[11px]">{recoveryCodes.join(" · ")}</p>
                </div>
              ) : null}

              {data.totpEnabled ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const res = await disableTotpAction(disablePass);
                    if (res.ok) {
                      setDisablePass("");
                      setNotice({ tone: "mint", text: "2FA disabled." });
                      router.refresh();
                    } else {
                      setNotice({ tone: "rose", text: res.error });
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Input
                    type="password"
                    required
                    placeholder="Confirm password to disable 2FA"
                    value={disablePass}
                    onChange={(e) => setDisablePass(e.target.value)}
                  />
                  <Button type="submit" variant="secondary" size="md">
                    Disable
                  </Button>
                </form>
              ) : null}
            </Card>
          </div>

          <Card className="space-y-3">
            <h2 className="text-[14px] font-semibold text-[#252525]">Active Sessions</h2>
            <div className="space-y-2">
              {data.sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-[8px] border border-[#EDEDEA] px-3 py-2 text-[12px]"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#252525] truncate">
                      {s.userAgent || "Browser session"}
                      {s.jti === data.currentJti ? (
                        <StatusChip tone="mint" className="ml-2">
                          Current
                        </StatusChip>
                      ) : null}
                    </p>
                    <p className="text-[11px] text-[#9A9A96]">
                      IP {s.ipAddress || "local"} · {format(new Date(s.lastSeenAt), "dd MMM, HH:mm")}
                    </p>
                  </div>
                  {s.revokedAt ? (
                    <StatusChip tone="rose">Revoked</StatusChip>
                  ) : s.jti !== data.currentJti ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        await revokeSessionAction(s.id);
                        router.refresh();
                      }}
                    >
                      Revoke
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="backup" className="space-y-4">
          <Card className="space-y-3">
            <h2 className="text-[14px] font-semibold text-[#252525]">Export Workspace Data</h2>
            <p className="text-[12px] text-[#6B6B68]">
              Download a complete snapshot of all clients, projects, invoices, payments, expenses,
              tasks, and notes.
            </p>
            <div className="flex flex-wrap gap-2">
              <a href="/api/manage/backup?format=json">
                <Button variant="primary" size="md">
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Full JSON Backup</span>
                </Button>
              </a>
              <a href="/api/manage/backup?format=csv">
                <Button variant="secondary" size="md">
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CSV Ledger Bundle</span>
                </Button>
              </a>
            </div>
          </Card>

          <Card className="space-y-3 border-[#E8B8C1]">
            <h2 className="text-[14px] font-semibold text-[#7D2F3D]">Danger Zone</h2>
            <p className="text-[12px] text-[#6B6B68]">
              Housekeeping actions for read notifications. Core records use soft delete for safety.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await clearReadNotificationsAction();
                setNotice({ tone: "mint", text: "Cleared read notifications." });
                router.refresh();
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Purge read notifications</span>
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
