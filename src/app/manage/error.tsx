"use client";

import * as React from "react";
import { AlertCircle, RotateCcw } from "@/components/manage/ui/Icons";
import { Button } from "@/components/manage/ui/Button";

export default function ManageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-[12px] border border-[#EDEDEA] bg-white p-6 max-w-[460px] mx-auto my-10 space-y-3">
      <div className="h-9 w-9 rounded-full bg-[#FAE7EA] text-[#7D2F3D] flex items-center justify-center">
        <AlertCircle className="h-4 w-4" />
      </div>
      <div className="space-y-1">
        <h2 className="text-[14px] font-semibold text-[#252525]">
          Something went wrong in this view
        </h2>
        <p className="text-[13px] text-[#6B6B68]">
          {error.message || "An unexpected error occurred while loading workspace data."}
        </p>
      </div>
      <Button variant="secondary" size="md" onClick={reset}>
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Try again</span>
      </Button>
    </div>
  );
}
