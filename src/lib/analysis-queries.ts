import { queryOptions } from "@tanstack/react-query";

import { getAnalysis, getDashboard, listAnalyses } from "./analysis.functions";

export const dashboardQuery = queryOptions({
  queryKey: ["dashboard"],
  queryFn: () => getDashboard(),
});

export const analysesQuery = queryOptions({
  queryKey: ["analyses"],
  queryFn: () => listAnalyses(),
});

export const analysisQuery = (id: string) =>
  queryOptions({
    queryKey: ["analyses", id],
    queryFn: () => getAnalysis({ data: { id } }),
  });
