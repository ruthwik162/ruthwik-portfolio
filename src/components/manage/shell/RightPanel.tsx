"use client";

import * as React from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { Activity, MessageSquare, Sparkles } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import {
  gsap,
  useGSAP,
  PRIME,
  PRIME_DURATION,
  ScrollTrigger,
  prefersReducedMotion,
} from "@/lib/manage/motion";
import type { ShellActivityItem } from "@/lib/manage/shell-data";
import { useManageShell } from "./ManageShellContext";

interface RightPanelProps {
  recentActivity: ShellActivityItem[];
  dbConnected: boolean;
}

export function RightPanel({ recentActivity, dbConnected }: RightPanelProps) {
  const { rightPanelOpen, rightPanelOverride } = useManageShell();
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const mountedRef = React.useRef(false);

  useGSAP(
    () => {
      if (!wrapperRef.current) return;
      if (!mountedRef.current) {
        mountedRef.current = true;
        return;
      }
      if (prefersReducedMotion()) return;

      gsap.to(wrapperRef.current, {
        width: rightPanelOpen ? 320 : 0,
        marginLeft: rightPanelOpen ? 10 : 0,
        opacity: rightPanelOpen ? 1 : 0,
        duration: PRIME_DURATION,
        ease: PRIME,
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { dependencies: [rightPanelOpen] }
  );

  const title = rightPanelOverride?.title ?? "Workspace Activity";
  const subtitle =
    rightPanelOverride?.subtitle ??
    (dbConnected ? "Live studio log & quick context" : "Awaiting database connection");

  const activityItems = rightPanelOverride?.activity ?? recentActivity;

  return (
    <div
      ref={wrapperRef}
      aria-hidden={!rightPanelOpen}
      className={cn(
        "hidden xl:flex shrink-0 h-full overflow-hidden",
        rightPanelOpen ? "w-[320px] ml-[10px] opacity-100" : "w-0 ml-0 opacity-0 pointer-events-none"
      )}
    >
      <aside
        aria-label="Contextual inspector"
        className="w-[320px] shrink-0 h-full rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_44px_-18px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col justify-between overflow-y-auto"
      >
        <div className="p-5 space-y-5">
          <div className="space-y-0.5 pb-3.5 border-b border-black/[0.06]">
            <p className="text-[13px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">{title}</p>
            <p className="text-[12px] text-[#86868B]">{subtitle}</p>
          </div>

          {/* Quick facts when on an entity detail view */}
          {rightPanelOverride?.facts && rightPanelOverride.facts.length > 0 ? (
            <div className="rounded-[14px] border border-black/[0.06] bg-[#F9F9FB] p-3.5 space-y-2">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#86868B]">
                Quick facts
              </p>
              <dl className="space-y-1.5">
                {rightPanelOverride.facts.map((fact) => (
                  <div key={fact.label} className="flex items-center justify-between gap-2 text-[12px]">
                    <dt className="text-[#6E6E73]">{fact.label}</dt>
                    <dd className="font-medium text-[#1D1D1F] tabular-nums text-right">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {/* Comments if provided */}
          {rightPanelOverride?.comments && rightPanelOverride.comments.length > 0 ? (
            <div className="space-y-2.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#86868B] flex items-center gap-1.5">
                <MessageSquare className="h-3 w-3" />
                Comments
              </p>
              <div className="space-y-2">
                {rightPanelOverride.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-[12px] border border-black/[0.06] bg-[#F9F9FB] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#1D1D1F]">{comment.authorName}</span>
                      <span className="text-[#86868B]">
                        {formatDistanceToNowStrict(new Date(comment.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#6E6E73]">{comment.body}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Activity feed (never empty) */}
          <div className="space-y-2.5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#86868B] flex items-center gap-1.5">
              <Activity className="h-3 w-3" />
              Recent Activity
            </p>

            {activityItems.length > 0 ? (
              <div className="divide-y divide-black/[0.05] rounded-[14px] border border-black/[0.06] bg-white overflow-hidden">
                {activityItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 space-y-1 hover:bg-[#FAFAFC] transition-colors"
                  >
                    <p className="text-[12px] text-[#1D1D1F] leading-snug">{item.summary}</p>
                    <p className="text-[11px] text-[#86868B]">
                      {formatDistanceToNowStrict(new Date(item.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[14px] border border-black/[0.06] bg-[#F9F9FB] p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#1D1D1F]">
                  <Sparkles className="h-3.5 w-3.5 text-[#6E6E73]" />
                  <span>Calm workspace ready</span>
                </div>
                <p className="text-[12px] text-[#6E6E73] leading-relaxed">
                  Actions on clients, project stages, tasks, and invoices appear here automatically so
                  you always have a clean audit trail.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-black/[0.05] bg-[#F9F9FB] text-[11px] text-[#86868B] flex items-center justify-between">
          <span>Manage CRM</span>
          <span>Private · Single Owner</span>
        </div>
      </aside>
    </div>
  );
}
