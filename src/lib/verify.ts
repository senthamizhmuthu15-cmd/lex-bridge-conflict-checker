import type { AnalysisResult, DocPage, RawResult, Requirement } from "./analysis-types";
import { MAX_DOC_CHARS } from "./analysis-types";

/** Shortest quote we accept as evidence; shorter strings match by accident. */
const MIN_QUOTE_CHARS = 12;

export function normalizeText(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** Page on which the quote starts in the document, or null when it is not in the document. */
export function findQuotePage(quote: string, pages: DocPage[]): number | null {
  const needle = normalizeText(quote);
  if (needle.length < MIN_QUOTE_CHARS) return null;
  let joined = "";
  const starts: { page: number; offset: number }[] = [];
  for (const p of pages) {
    starts.push({ page: p.page, offset: joined.length });
    joined += `${normalizeText(p.text)} `;
  }
  const at = joined.indexOf(needle);
  if (at < 0) return null;
  let found: number | null = null;
  for (const s of starts) {
    if (s.offset <= at) found = s.page;
    else break;
  }
  return found;
}

/** Keep whole pages until the character budget is used up. */
export function capPages(pages: DocPage[]): { pages: DocPage[]; truncated: boolean } {
  const kept: DocPage[] = [];
  let total = 0;
  for (const p of pages) {
    if (total + p.text.length > MAX_DOC_CHARS) {
      const room = MAX_DOC_CHARS - total;
      if (room > 500) kept.push({ page: p.page, text: p.text.slice(0, room) });
      return { pages: kept, truncated: true };
    }
    kept.push(p);
    total += p.text.length;
  }
  return { pages: kept, truncated: false };
}

function checkRequirements(raw: RawResult["requirements_a"], pages: DocPage[]): Requirement[] {
  return raw.map((r) => {
    const page = findQuotePage(r.quote, pages);
    return {
      id: r.id,
      topic: r.topic,
      requirement: r.requirement,
      quote: r.quote,
      page,
      verified: page !== null,
    };
  });
}

/**
 * Checks every quote the AI returned against the uploaded text. A quote that is not in the
 * document is marked unverified and loses its page number, and a comparison that leans on a
 * missing or unverified clause can only be "unverified".
 */
export function verifyResult(
  raw: RawResult,
  pagesA: DocPage[],
  pagesB: DocPage[],
  truncated: { a: boolean; b: boolean } = { a: false, b: false },
): AnalysisResult {
  const requirementsA = checkRequirements(raw.requirements_a, pagesA);
  const requirementsB = checkRequirements(raw.requirements_b, pagesB);
  const okA = new Set(requirementsA.filter((r) => r.verified).map((r) => r.id));
  const okB = new Set(requirementsB.filter((r) => r.verified).map((r) => r.id));

  const comparisons = raw.comparisons.map((c) => {
    const supported = c.a_id !== null && c.b_id !== null && okA.has(c.a_id) && okB.has(c.b_id);
    return {
      topic: c.topic,
      aId: c.a_id,
      bId: c.b_id,
      status: supported ? c.status : ("unverified" as const),
      explanation: c.explanation,
    };
  });

  return {
    summary: raw.summary,
    requirementsA,
    requirementsB,
    comparisons,
    suggestions: raw.suggestions,
    truncatedA: truncated.a,
    truncatedB: truncated.b,
  };
}

export function countResult(result: AnalysisResult) {
  const unverifiedRows = result.comparisons.filter((c) => c.status === "unverified");
  const covered = new Set<string>();
  for (const c of unverifiedRows) {
    if (c.aId) covered.add(`A:${c.aId}`);
    if (c.bId) covered.add(`B:${c.bId}`);
  }
  const looseA = result.requirementsA.filter((r) => !r.verified && !covered.has(`A:${r.id}`));
  const looseB = result.requirementsB.filter((r) => !r.verified && !covered.has(`B:${r.id}`));
  return {
    requirements: result.requirementsA.length + result.requirementsB.length,
    conflicts: result.comparisons.filter((c) => c.status === "potential_conflict").length,
    unverified: unverifiedRows.length + looseA.length + looseB.length,
  };
}
