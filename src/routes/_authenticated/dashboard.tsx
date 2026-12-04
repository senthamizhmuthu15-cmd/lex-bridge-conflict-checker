import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, FileText, HelpCircle, ListChecks } from "lucide-react";

import { AnalysisList } from "@/components/AnalysisList";
import { PageHeader } from "@/components/AppShell";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { dashboardQuery } from "@/lib/analysis-queries";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard – LexForge" },
      { name: "description", content: "Your compliance analysis totals and recent history." },
      { property: "og:title", content: "Dashboard – LexForge" },
      { property: "og:description", content: "Your compliance analysis totals and recent history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Dashboard,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Dashboard() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const stats = [
    { label: "Documents uploaded", value: data.documents, icon: FileText, tone: "text-primary" },
    { label: "Regulations analyzed", value: data.requirements, icon: ListChecks, tone: "text-primary" },
    {
      label: "Potential conflicts detected",
      value: data.conflicts,
      icon: AlertTriangle,
      tone: "text-destructive",
    },
    {
      label: "Unverified legal claims",
      value: data.unverified,
      icon: HelpCircle,
      tone: "text-warning-foreground",
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of your compliance analyses."
        action={
          <Button asChild>
            <Link to="/analyze">New Analysis</Link>
          </Button>
        }
      />
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border bg-card p-4">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <s.icon className={`size-4 shrink-0 ${s.tone}`} aria-hidden />
              <span className="min-w-0">{s.label}</span>
            </dt>
            <dd className="mt-2 text-3xl font-semibold tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mb-3 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent analysis history</h2>
        <Link to="/analyses" className="text-sm text-primary hover:underline">
          View all
        </Link>
      </div>
      <AnalysisList items={data.recent} />
    </>
  );
}
