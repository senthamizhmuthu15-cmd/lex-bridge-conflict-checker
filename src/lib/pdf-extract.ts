import type { DocPage } from "./analysis-types";

export class NoReadableTextError extends Error {
  constructor() {
    super(
      "This PDF contains no readable text. It may be a scanned image — please upload a text-based PDF.",
    );
  }
}

/** Reads the text of each page in the browser. Call it from an event handler only. */
export async function extractPdfPages(file: File): Promise<DocPage[]> {
  const pdfjs = await import("pdfjs-dist");
  const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: DocPage[] = [];
  let total = 0;
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : ""))
      .join("")
      .replace(/[ \t]+/g, " ")
      .trim();
    total += text.length;
    pages.push({ page: i, text });
  }
  await doc.destroy();
  if (total < 40) throw new NoReadableTextError();
  return pages;
}
