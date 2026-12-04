import { Link } from "@tanstack/react-router";

import { formatUtc, type AnalysisSummary } from "@/lib/analysis-types";

export function AnalysisList({ items }: { items: AnalysisSummary[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
        No analyses yet. Run your first one from New Analysis.
      </p>
    );
  }
  return (
    <ul className="divide-y rounded-lg border bg-card">
      {items.map((a) => (
        <li key={a.id}>
          <Link
            to="/analyses/$id"
            params={{ id: a.id }}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 hover:bg-accent/60"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">
                {a.countryA} vs {a.countryB}
              </p>
              <p className="truncate text-sm text-muted-foreground">{a.productDescription}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{formatUtc(a.createdAt)}</p>
            </div>
            <div className="shrink-0 text-right text-xs text-muted-foreground">
              <p>
                <span className="font-semibold text-destructive">{a.conflictsCount}</span> potential
                conflicts
              </p>
              <p>
                <span className="font-semibold text-warning-foreground">{a.unverifiedCount}</span>{" "}
                unverified
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
