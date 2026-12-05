"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import { BellOff, Check, CheckCheck, Inbox, Trash2 } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import {
  Button,
  EmptyState,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  MetricStrip,
  MetricStripItem,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  StatusChip,
  StatusDot,
} from "@/components/manage/ui";
import {
  deleteNotificationAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
  snoozeNotificationAction,
} from "@/app/manage/inbox/actions";

export interface InboxItem {
  id: string;
  type: string;
  title: string;
  body: string;
  linkHref: string | null;
  readAt: string | null;
  snoozedUntil: string | null;
  createdAt: string;
}

export function InboxWorkspace({ items }: { items: InboxItem[] }) {
  const router = useRouter();
  const { href } = useManageShell();
  const [filter, setFilter] = React.useState<"UNREAD" | "ALL">("UNREAD");
  const [busy, setBusy] = React.useState(false);

  const visible = items.filter((it) => (filter === "UNREAD" ? !it.readAt : true));
  const unreadCount = items.filter((it) => !it.readAt).length;
  const overdueCount = items.filter((it) => it.type.includes("OVERDUE")).length;
  const paymentCount = items.filter(
    (it) => it.type.includes("PAID") || it.type.includes("PAYMENT")
  ).length;

  return (
    <div className="space-y-5 w-full">
      <SectionHeader
        title="Inbox"
        subtitle="Invoice views, payments, overdue alerts, follow-ups, and deadline reminders."
        info="Real-time operational feed for payment events, overdue alerts, and upcoming studio reminders."
        icon={<Inbox className="h-3.5 w-3.5" />}
        actions={
          <>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { id: "UNREAD", label: "Unread", count: unreadCount },
                { id: "ALL", label: "All", count: items.length },
              ]}
            />
            {unreadCount > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await markAllNotificationsReadAction();
                  setBusy(false);
                  router.refresh();
                }}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </Button>
            ) : null}
          </>
        }
      />

      <MetricStrip columns={3}>
        <MetricStripItem
          label="Unread Queue"
          value={String(unreadCount)}
          info="Notifications waiting for review or acknowledgment."
          badge={
            <StatusChip tone={unreadCount > 0 ? "peach" : "mint"}>
              {unreadCount > 0 ? "Pending" : "Clear"}
            </StatusChip>
          }
        />
        <MetricStripItem
          label="Overdue Alerts"
          value={String(overdueCount)}
          info="Follow-ups or invoices flagged past due."
          badge={
            <StatusChip tone={overdueCount > 0 ? "rose" : "neutral"}>
              {overdueCount > 0 ? "Action" : "Healthy"}
            </StatusChip>
          }
        />
        <MetricStripItem
          label="Payment Events"
          value={String(paymentCount)}
          info="Recorded payments and settled receipts in feed."
          trailing={<span>{items.length} total</span>}
        />
      </MetricStrip>

      <SectionRaiser />

      {items.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-4 w-4" />}
          title="Inbox zero"
          description="No unread notifications or pending reminders right now."
        />
      ) : (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone={unreadCount > 0 ? "peach" : "mint"} />
              <span>{filter === "UNREAD" ? "Unread Notifications" : "All Activity"}</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">({visible.length})</span>
            </span>
            <span className="text-[11px] text-[#86868B]">Latest updates first</span>
          </RecessedCardHeader>

          {visible.length === 0 ? (
            <EnterpriseTableEmpty
              title="All caught up"
              subtitle="Switch to All to review previously acknowledged items."
            />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-6">Alert &amp; Summary</span>
                <span className="col-span-2">Category</span>
                <span className="col-span-2">Time</span>
                <span className="col-span-2 text-right">Actions</span>
              </EnterpriseTableHead>

              <EnterpriseTableBody>
                {visible.map((item) => {
                  const tone = item.type.includes("OVERDUE")
                    ? "rose"
                    : item.type.includes("PAID") || item.type.includes("PAYMENT")
                      ? "mint"
                      : "sky";
                  return (
                    <EnterpriseTableRow
                      key={item.id}
                      padding="none"
                      className={cn(!item.readAt && "bg-[#F9F9FB]/60")}
                    >
                      <div className="px-4 py-3 grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <div className="md:col-span-6 min-w-0">
                          <div className="flex items-center gap-2">
                            <StatusDot tone={!item.readAt ? tone : "neutral"} />
                            {item.linkHref ? (
                              <Link
                                href={href(item.linkHref)}
                                className="text-[13px] font-medium text-[#1D1D1F] hover:underline truncate"
                              >
                                {item.title}
                              </Link>
                            ) : (
                              <span className="text-[13px] font-medium text-[#1D1D1F] truncate">
                                {item.title}
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-[#6E6E73] pl-4 mt-0.5 truncate">
                            {item.body}
                          </p>
                        </div>

                        <div className="md:col-span-2 flex items-center">
                          <StatusChip tone={tone}>{item.type.replaceAll("_", " ")}</StatusChip>
                        </div>

                        <span className="md:col-span-2 text-[11px] text-[#86868B] tabular-nums">
                          {formatDistanceToNowStrict(new Date(item.createdAt), { addSuffix: true })}
                        </span>

                        <div className="md:col-span-2 flex items-center justify-end gap-1">
                          {!item.readAt ? (
                            <Button
                              variant="subtle"
                              size="sm"
                              onClick={async () => {
                                await markNotificationReadAction(item.id);
                                router.refresh();
                              }}
                            >
                              <Check className="h-3 w-3" />
                              <span>Read</span>
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Snooze 1 day"
                            onClick={async () => {
                              await snoozeNotificationAction(item.id, 1);
                              router.refresh();
                            }}
                          >
                            <BellOff className="h-3 w-3" />
                            <span>1d</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Delete notification"
                            onClick={async () => {
                              await deleteNotificationAction(item.id);
                              router.refresh();
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </EnterpriseTableRow>
                  );
                })}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      )}
    </div>
  );
}
