import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";

import { analyzeDocuments } from "./analysis.server";
import {
  analyzeInputSchema,
  resultSchema,
  type AnalysisDetail,
  type AnalysisSummary,
} from "./analysis-types";
import { countResult } from "./verify";

const SUMMARY_COLUMNS =
  "id, created_at, country_a, country_b, product_description, doc_a_name, doc_b_name, requirements_count, conflicts_count, unverified_count";

interface SummaryRow {
  id: string;
  created_at: string;
  country_a: string;
  country_b: string;
  product_description: string;
  doc_a_name: string;
  doc_b_name: string;
  requirements_count: number;
  conflicts_count: number;
  unverified_count: number;
}

function toSummary(row: SummaryRow): AnalysisSummary {
  return {
    id: row.id,
    createdAt: new Date(row.created_at).toISOString(),
    countryA: row.country_a,
    countryB: row.country_b,
    productDescription: row.product_description,
    docAName: row.doc_a_name,
    docBName: row.doc_b_name,
    requirementsCount: row.requirements_count,
    conflictsCount: row.conflicts_count,
    unverifiedCount: row.unverified_count,
  };
}

type RunResult = { ok: true; id: string } | { ok: false; error: string };

export const runAnalysis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => analyzeInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<RunResult> => {
    let result;
    try {
      result = await analyzeDocuments(data);
    } catch (error) {
      console.error("analysis failed", error);
      const { GatewayError, PaymentRequiredError, RateLimitError } = await import(
        "@lovable.dev/ai-gateway"
      );
      if (error instanceof PaymentRequiredError) {
        return { ok: false, error: "The AI credits for this workspace have run out. Add credits, then try again." };
      }
      if (error instanceof RateLimitError) {
        return { ok: false, error: "The AI service is busy right now. Please wait a minute and try again." };
      }
      if (error instanceof GatewayError) {
        return { ok: false, error: "The AI service could not complete the analysis. Please try again." };
      }
      return { ok: false, error: "The analysis could not be completed. Please try again." };
    }

    const counts = countResult(result);
    const { data: row, error } = await context.supabase
      .from("analyses")
      .insert({
        user_id: context.userId,
        country_a: data.countryA,
        country_b: data.countryB,
        product_description: data.productDescription,
        doc_a_name: data.docA.name,
        doc_b_name: data.docB.name,
        doc_a_pages: data.docA.pages.length,
        doc_b_pages: data.docB.pages.length,
        requirements_count: counts.requirements,
        conflicts_count: counts.conflicts,
        unverified_count: counts.unverified,
        result: JSON.parse(JSON.stringify(result)) as Json,
      })
      .select("id")
      .single();
    if (error || !row) {
      console.error("saving analysis failed", error);
      return { ok: false, error: "The analysis finished but could not be saved. Please try again." };
    }
    return { ok: true, id: row.id };
  });

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [stats, recent] = await Promise.all([
      context.supabase.rpc("analysis_stats"),
      context.supabase
        .from("analyses")
        .select(SUMMARY_COLUMNS)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);
    if (stats.error) throw new Error(stats.error.message);
    if (recent.error) throw new Error(recent.error.message);
    const s = stats.data[0];
    const totalAnalyses = Number(s?.total_analyses ?? 0);
    return {
      documents: totalAnalyses * 2,
      requirements: Number(s?.total_requirements ?? 0),
      conflicts: Number(s?.total_conflicts ?? 0),
      unverified: Number(s?.total_unverified ?? 0),
      recent: recent.data.map(toSummary),
    };
  });

export const listAnalyses = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AnalysisSummary[]> => {
    const { data, error } = await context.supabase
      .from("analyses")
      .select(SUMMARY_COLUMNS)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return data.map(toSummary);
  });

export const getAnalysis = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }): Promise<AnalysisDetail> => {
    const { data: row, error } = await context.supabase
      .from("analyses")
      .select(`${SUMMARY_COLUMNS}, doc_a_pages, doc_b_pages, result`)
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw notFound();
    return {
      ...toSummary(row),
      docAPages: row.doc_a_pages,
      docBPages: row.doc_b_pages,
      result: resultSchema.parse(row.result),
    };
  });
