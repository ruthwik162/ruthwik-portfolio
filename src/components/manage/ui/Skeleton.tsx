import { cn } from "@/lib/manage/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("manage-skeleton rounded-[8px]", className)} aria-hidden="true" />;
}

export function ManagePageSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-7 w-28" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Skeleton className="aspect-[4/5] w-full rounded-[12px]" />
        <Skeleton className="aspect-[4/5] w-full rounded-[12px]" />
        <Skeleton className="aspect-[4/5] w-full rounded-[12px]" />
        <Skeleton className="aspect-[4/5] w-full rounded-[12px]" />
      </div>
      <Skeleton className="h-64 w-full rounded-[12px]" />
    </div>
  );
}
