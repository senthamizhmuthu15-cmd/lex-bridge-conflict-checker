import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Printer } from "lucide-react";

import { AnalysisResultView } from "@/components/AnalysisResultView";
import { PageHeader } from "@/components/AppShell";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { formatUtc } from "@/lib/analysis-types";
import { analysisQuery } from "@/lib/analysis-queries";

export const Route = createFileRoute("/_authenticated/analyses/$id")({
  head: () => ({
    meta: [
      { title: "Analysis results – LexForge" },
      { name: "description", content: "Requirements, potential conflicts and suggested solutions." },
      { property: "og:title", content: "Analysis results – LexForge" },
      { property: "og:description", content: "Requirements, potential conflicts and suggested solutions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(analysisQuery(params.id)),
  component: ResultPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ResultPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(analysisQuery(id));
  return (
    <>
      <PageHeader
        title={`${data.countryA} vs ${data.countryB}`}
        description={`${data.productDescription} · ${formatUtc(data.createdAt)}`}
        action={
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="size-4" aria-hidden />
            Print / Save as PDF
          </Button>
        }
      />
      <AnalysisResultView analysis={data} />
    </>
  );
}
