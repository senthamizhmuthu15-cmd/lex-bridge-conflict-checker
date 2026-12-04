import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { AnalysisList } from "@/components/AnalysisList";
import { PageHeader } from "@/components/AppShell";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { analysesQuery } from "@/lib/analysis-queries";

export const Route = createFileRoute("/_authenticated/analyses/")({
  head: () => ({
    meta: [
      { title: "History – LexForge" },
      { name: "description", content: "All of your past compliance analyses." },
      { property: "og:title", content: "History – LexForge" },
      { property: "og:description", content: "All of your past compliance analyses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(analysesQuery),
  component: HistoryPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function HistoryPage() {
  const { data } = useSuspenseQuery(analysesQuery);
  return (
    <>
      <PageHeader title="History" description="Your past analyses, newest first." />
      <AnalysisList items={data} />
    </>
  );
}
