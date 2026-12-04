import { STATUS_LABELS, type ConflictStatus } from "@/lib/analysis-types";
import { cn } from "@/lib/utils";

const STYLES: Record<ConflictStatus, string> = {
  potential_conflict: "border-destructive/30 bg-destructive/10 text-destructive",
  no_conflict: "border-success/30 bg-success/10 text-success",
  unverified: "border-warning/50 bg-warning/20 text-warning-foreground",
};

export function StatusBadge({ status }: { status: ConflictStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
