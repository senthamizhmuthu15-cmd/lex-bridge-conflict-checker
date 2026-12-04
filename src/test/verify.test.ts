import { describe, expect, it } from "vitest";

import type { RawResult } from "@/lib/analysis-types";
import { countResult, verifyResult } from "@/lib/verify";

const pagesA = [
  { page: 1, text: "Introduction to the act." },
  { page: 2, text: "Personal data must be  stored within the national territory at all times." },
];
const pagesB = [
  { page: 1, text: "Controllers may transfer personal data abroad with the consent of the data subject." },
];

function raw(overrides: Partial<RawResult> = {}): RawResult {
  return {
    summary: "s",
    requirements_a: [
      {
        id: "A1",
        topic: "Data location",
        requirement: "Data stays in the country.",
        quote: "Personal data must be stored within the national territory",
        page: 7,
      },
    ],
    requirements_b: [
      {
        id: "B1",
        topic: "Transfers",
        requirement: "Transfers allowed with consent.",
        quote: "Controllers may transfer personal data abroad with the consent of the data subject.",
        page: 1,
      },
    ],
    comparisons: [
      { topic: "Data location", a_id: "A1", b_id: "B1", status: "potential_conflict", explanation: "e" },
    ],
    suggestions: [],
    ...overrides,
  };
}

describe("evidence comes only from the uploaded documents", () => {
  it("keeps a quote found in the document and reports the page it is really on", () => {
    const result = verifyResult(raw(), pagesA, pagesB);
    expect(result.requirementsA[0]).toMatchObject({ verified: true, page: 2 });
    expect(result.comparisons[0]?.status).toBe("potential_conflict");
  });

  it("marks a quote that is not in the document as unverified, with no page number", () => {
    const base = raw();
    const result = verifyResult(
      raw({
        requirements_b: [{ ...base.requirements_b[0]!, quote: "Section 12 forbids all foreign transfers." }],
      }),
      pagesA,
      pagesB,
    );
    expect(result.requirementsB[0]).toMatchObject({ verified: false, page: null });
    expect(result.comparisons[0]?.status).toBe("unverified");
  });

  it("marks a comparison with no clause on one side as unverified", () => {
    const result = verifyResult(
      raw({
        comparisons: [
          { topic: "Data location", a_id: "A1", b_id: null, status: "potential_conflict", explanation: "e" },
        ],
      }),
      pagesA,
      pagesB,
    );
    expect(result.comparisons[0]?.status).toBe("unverified");
  });

  it("counts potential conflicts and unverified claims for the dashboard", () => {
    const ok = countResult(verifyResult(raw(), pagesA, pagesB));
    expect(ok).toEqual({ requirements: 2, conflicts: 1, unverified: 0 });
    const bad = countResult(verifyResult(raw({ requirements_a: [{ ...raw().requirements_a[0]!, quote: "An invented clause about data." }] }), pagesA, pagesB));
    expect(bad).toEqual({ requirements: 2, conflicts: 0, unverified: 1 });
  });
});
