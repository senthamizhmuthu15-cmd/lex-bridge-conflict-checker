import { AlertTriangle, CheckCircle2, Lightbulb } from "lucide-react";

import { StatusBadge } from "@/components/StatusBadge";
import {
  DISCLAIMER,
  SUGGESTION_LABEL,
  type AnalysisDetail,
  type Requirement,
} from "@/lib/analysis-types";

function Evidence({ req, docName }: { req: Requirement | undefined; docName: string }) {
  if (!req) {
    return <p className="text-sm italic text-muted-foreground">No matching clause found in {docName}.</p>;
  }
  return (
    <div className="space-y-2">
      <p className="text-sm">{req.requirement}</p>
      <blockquote className="border-l-2 border-primary/40 pl-3 text-xs text-muted-foreground">
        “{req.quote}”
      </blockquote>
      {req.verified ? (
        <p className="flex items-center gap-1 text-xs text-success">
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
          Quote found in {docName}
          {req.page !== null ? `, page ${req.page}` : ""}
        </p>
      ) : (
        <p className="flex items-center gap-1 text-xs text-warning-foreground">
          <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
          Unverified — this wording was not found in {docName}
        </p>
      )}
    </div>
  );
}

function RequirementList({
  title,
  docName,
  items,
}: {
  title: string;
  docName: string;
  items: Requirement[];
}) {
  return (
    <div className="min-w-0 rounded-lg border bg-card p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="truncate text-xs text-muted-foreground">{docName}</p>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No requirements were extracted.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {items.map((r) => (
            <li key={r.id} className="border-t pt-4 first:border-t-0 first:pt-0">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">
                {r.topic}
              </p>
              <Evidence req={r} docName={docName} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AnalysisResultView({ analysis }: { analysis: AnalysisDetail }) {
  const { result } = analysis;
  const byA = new Map(result.requirementsA.map((r) => [r.id, r]));
  const byB = new Map(result.requirementsB.map((r) => [r.id, r]));

  return (
    <div className="space-y-8">
      <section className="rounded-lg border bg-card p-4">
        <h2 className="text-lg font-semibold">Summary</h2>
        <p className="mt-2 text-sm leading-relaxed">{result.summary}</p>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-md bg-muted p-3">
            <dt className="text-xs text-muted-foreground">Requirements</dt>
            <dd className="text-xl font-semibold">{analysis.requirementsCount}</dd>
          </div>
          <div className="rounded-md bg-muted p-3">
            <dt className="text-xs text-muted-foreground">Potential conflicts</dt>
            <dd className="text-xl font-semibold text-destructive">{analysis.conflictsCount}</dd>
          </div>
          <div className="rounded-md bg-muted p-3">
            <dt className="text-xs text-muted-foreground">Unverified</dt>
            <dd className="text-xl font-semibold text-warning-foreground">
              {analysis.unverifiedCount}
            </dd>
          </div>
        </dl>
        {result.truncatedA || result.truncatedB ? (
          <p className="mt-3 text-xs text-warning-foreground">
            Note: {[result.truncatedA ? analysis.docAName : null, result.truncatedB ? analysis.docBName : null]
              .filter(Boolean)
              .join(" and ")}{" "}
            was too long to read in full, so only the first part was analyzed.
          </p>
        ) : null}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Conflict comparison</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Conflicts shown here are potential, not confirmed. Every clause is taken from your uploaded
          documents; anything that could not be matched to them is marked Unverified.
        </p>
        <div className="mt-3 overflow-x-auto rounded-lg border bg-card">
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="w-[38%] px-4 py-3 font-semibold">
                  {analysis.countryA} Requirement
                </th>
                <th scope="col" className="w-[38%] px-4 py-3 font-semibold">
                  {analysis.countryB} Requirement
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Conflict Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {result.comparisons.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No comparable requirements were found in the two documents.
                  </td>
                </tr>
              ) : (
                result.comparisons.map((c, i) => (
                  <tr key={i} className="align-top">
                    <td className="px-4 py-4">
                      <Evidence req={c.aId ? byA.get(c.aId) : undefined} docName={analysis.docAName} />
                    </td>
                    <td className="px-4 py-4">
                      <Evidence req={c.bId ? byB.get(c.bId) : undefined} docName={analysis.docBName} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={c.status} />
                      <p className="mt-2 text-xs font-semibold">{c.topic}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{c.explanation}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Extracted legal requirements</h2>
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          <RequirementList
            title={analysis.countryA}
            docName={analysis.docAName}
            items={result.requirementsA}
          />
          <RequirementList
            title={analysis.countryB}
            docName={analysis.docBName}
            items={result.requirementsB}
          />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Suggested solutions</h2>
        <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Lightbulb className="size-3.5 shrink-0" aria-hidden />
          {SUGGESTION_LABEL}
        </p>
        {result.suggestions.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No suggestions were generated.</p>
        ) : (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {result.suggestions.map((s, i) => (
              <li key={i} className="rounded-lg border bg-card p-4">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="rounded-lg border border-primary/20 bg-accent p-4 text-sm font-medium text-accent-foreground">
        {DISCLAIMER}
      </p>
    </div>
  );
}
