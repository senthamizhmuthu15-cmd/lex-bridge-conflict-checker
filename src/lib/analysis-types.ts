import { z } from "zod";

export const DISCLAIMER =
  "LexForge provides compliance-engineering drafts and does not constitute formal legal advice.";

export const SUGGESTION_LABEL = "AI-generated recommendation — requires legal review";

export const COUNTRIES = [
  "Australia",
  "Brazil",
  "Canada",
  "China",
  "European Union",
  "France",
  "Germany",
  "India",
  "Indonesia",
  "Ireland",
  "Israel",
  "Italy",
  "Japan",
  "Mexico",
  "Netherlands",
  "New Zealand",
  "Nigeria",
  "Saudi Arabia",
  "Singapore",
  "South Africa",
  "South Korea",
  "Spain",
  "Sweden",
  "Switzerland",
  "Turkey",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Vietnam",
] as const;

/** Text sent to the AI per document is capped so a request stays a workable size. */
export const MAX_DOC_CHARS = 150_000;

export const statusSchema = z.enum(["potential_conflict", "no_conflict", "unverified"]);
export type ConflictStatus = z.infer<typeof statusSchema>;

export const STATUS_LABELS: Record<ConflictStatus, string> = {
  potential_conflict: "Potential Conflict",
  no_conflict: "No Conflict",
  unverified: "Unverified",
};

export const pageSchema = z.object({ page: z.number().int().min(1), text: z.string() });
export type DocPage = z.infer<typeof pageSchema>;

export const requirementSchema = z.object({
  id: z.string(),
  topic: z.string(),
  requirement: z.string(),
  quote: z.string(),
  page: z.number().int().nullable(),
  verified: z.boolean(),
});
export type Requirement = z.infer<typeof requirementSchema>;

export const comparisonSchema = z.object({
  topic: z.string(),
  aId: z.string().nullable(),
  bId: z.string().nullable(),
  status: statusSchema,
  explanation: z.string(),
});
export type Comparison = z.infer<typeof comparisonSchema>;

export const suggestionSchema = z.object({ title: z.string(), description: z.string() });
export type Suggestion = z.infer<typeof suggestionSchema>;

export const resultSchema = z.object({
  summary: z.string(),
  requirementsA: z.array(requirementSchema),
  requirementsB: z.array(requirementSchema),
  comparisons: z.array(comparisonSchema),
  suggestions: z.array(suggestionSchema),
  truncatedA: z.boolean(),
  truncatedB: z.boolean(),
});
export type AnalysisResult = z.infer<typeof resultSchema>;

/** What the AI returns before its quotes are checked against the documents. */
export const rawResultSchema = z.object({
  summary: z.string(),
  requirements_a: z.array(
    z.object({
      id: z.string(),
      topic: z.string(),
      requirement: z.string(),
      quote: z.string(),
      page: z.number().int().nullable(),
    }),
  ),
  requirements_b: z.array(
    z.object({
      id: z.string(),
      topic: z.string(),
      requirement: z.string(),
      quote: z.string(),
      page: z.number().int().nullable(),
    }),
  ),
  comparisons: z.array(
    z.object({
      topic: z.string(),
      a_id: z.string().nullable(),
      b_id: z.string().nullable(),
      status: statusSchema,
      explanation: z.string(),
    }),
  ),
  suggestions: z.array(suggestionSchema),
});
export type RawResult = z.infer<typeof rawResultSchema>;

export const analyzeInputSchema = z.object({
  countryA: z.string().trim().min(1).max(80),
  countryB: z.string().trim().min(1).max(80),
  productDescription: z.string().trim().min(1).max(2000),
  docA: z.object({ name: z.string().min(1).max(300), pages: z.array(pageSchema).min(1).max(3000) }),
  docB: z.object({ name: z.string().min(1).max(300), pages: z.array(pageSchema).min(1).max(3000) }),
});
export type AnalyzeInput = z.infer<typeof analyzeInputSchema>;

export interface AnalysisSummary {
  id: string;
  createdAt: string;
  countryA: string;
  countryB: string;
  productDescription: string;
  docAName: string;
  docBName: string;
  requirementsCount: number;
  conflictsCount: number;
  unverifiedCount: number;
}

export interface AnalysisDetail extends AnalysisSummary {
  docAPages: number;
  docBPages: number;
  result: AnalysisResult;
}

export function formatUtc(iso: string): string {
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}
