import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, FileText, Loader2 } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { PageHeader } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { runAnalysis } from "@/lib/analysis.functions";
import { COUNTRIES, type DocPage } from "@/lib/analysis-types";
import { extractPdfPages } from "@/lib/pdf-extract";

export const Route = createFileRoute("/_authenticated/analyze")({
  head: () => ({
    meta: [
      { title: "New Analysis – LexForge" },
      { name: "description", content: "Upload two legal PDFs and compare requirements between two countries." },
      { property: "og:title", content: "New Analysis – LexForge" },
      { property: "og:description", content: "Upload two legal PDFs and compare requirements between two countries." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyzePage,
});

type DocState =
  | { status: "empty" }
  | { status: "reading"; name: string }
  | { status: "ready"; name: string; pages: DocPage[]; chars: number }
  | { status: "error"; name: string; message: string };

const MAX_FILE_BYTES = 25 * 1024 * 1024;

function DocumentUpload({
  id,
  label,
  doc,
  onChange,
}: {
  id: string;
  label: string;
  doc: DocState;
  onChange: (doc: DocState) => void;
}) {
  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      onChange({ status: "empty" });
      return;
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      onChange({ status: "error", name: file.name, message: "Please upload a PDF file." });
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      onChange({ status: "error", name: file.name, message: "This PDF is larger than 25 MB." });
      return;
    }
    onChange({ status: "reading", name: file.name });
    try {
      const pages = await extractPdfPages(file);
      const chars = pages.reduce((n, p) => n + p.text.length, 0);
      onChange({ status: "ready", name: file.name, pages, chars });
    } catch (error) {
      console.error(error);
      onChange({
        status: "error",
        name: file.name,
        message:
          error instanceof Error && error.name !== "InvalidPDFException" && error.message.startsWith("This PDF")
            ? error.message
            : "This file could not be read as a PDF. It may be damaged or password-protected.",
      });
    }
  }

  return (
    <div className="min-w-0 rounded-lg border bg-card p-4">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="file" accept="application/pdf,.pdf" onChange={handleFile} className="mt-2" />
      <div className="mt-3 min-h-10 text-sm" aria-live="polite">
        {doc.status === "empty" ? (
          <p className="text-muted-foreground">No document selected.</p>
        ) : null}
        {doc.status === "reading" ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
            <span className="min-w-0 truncate">Reading {doc.name}…</span>
          </p>
        ) : null}
        {doc.status === "ready" ? (
          <>
            <p className="flex items-center gap-2 font-medium">
              <FileText className="size-4 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 truncate">{doc.name}</span>
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-success">
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
              Text extracted: {doc.pages.length} {doc.pages.length === 1 ? "page" : "pages"},{" "}
              {doc.chars.toLocaleString("en-US")} characters
            </p>
          </>
        ) : null}
        {doc.status === "error" ? (
          <>
            <p className="truncate font-medium">{doc.name}</p>
            <p role="alert" className="mt-1 text-destructive">
              {doc.message}
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}

function CountrySelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="mt-2">
          <SelectValue placeholder="Select a country" />
        </SelectTrigger>
        <SelectContent>
          {COUNTRIES.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function AnalyzePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const analyze = useServerFn(runAnalysis);
  const [countryA, setCountryA] = useState("");
  const [countryB, setCountryB] = useState("");
  const [product, setProduct] = useState("");
  const [docA, setDocA] = useState<DocState>({ status: "empty" });
  const [docB, setDocB] = useState<DocState>({ status: "empty" });
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: analyze,
    onSuccess: async (result) => {
      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["analyses"] });
      void navigate({ to: "/analyses/$id", params: { id: result.id } });
    },
    onError: () => setFormError("The analysis could not be completed. Please try again."),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!countryA || !countryB) return setFormError("Select both countries.");
    if (countryA === countryB) return setFormError("Select two different countries.");
    if (!product.trim()) return setFormError("Enter a product description.");
    if (docA.status !== "ready" || docB.status !== "ready") {
      return setFormError("Upload a readable PDF for each country.");
    }
    mutation.mutate({
      data: {
        countryA,
        countryB,
        productDescription: product.trim(),
        docA: { name: docA.name, pages: docA.pages },
        docB: { name: docB.name, pages: docB.pages },
      },
    });
  }

  return (
    <>
      <PageHeader
        title="New Analysis"
        description="Choose two countries, describe your product and upload one legal document for each country."
      />
      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-lg border bg-card p-4">
          <h2 className="font-semibold">1. Countries and product</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <CountrySelect id="country-a" label="Country A" value={countryA} onChange={setCountryA} />
            <CountrySelect id="country-b" label="Country B" value={countryB} onChange={setCountryB} />
          </div>
          <div className="mt-4">
            <Label htmlFor="product">Product description</Label>
            <Textarea
              id="product"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="e.g. A mobile health app that stores patient records and shares them with clinics."
              className="mt-2"
            />
          </div>
        </section>

        <section>
          <h2 className="font-semibold">2. Legal documents</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Text-based PDFs only. These documents are the only source of legal evidence used.
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <DocumentUpload
              id="doc-a"
              label={`${countryA || "Country A"} document (PDF)`}
              doc={docA}
              onChange={setDocA}
            />
            <DocumentUpload
              id="doc-b"
              label={`${countryB || "Country B"} document (PDF)`}
              doc={docB}
              onChange={setDocB}
            />
          </div>
        </section>

        {formError ? (
          <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" disabled={mutation.isPending}>
            {mutation.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            Analyze Compliance
          </Button>
          {mutation.isPending ? (
            <p className="text-sm text-muted-foreground" role="status">
              Analyzing both documents… this can take a minute or two.
            </p>
          ) : null}
        </div>
      </form>
    </>
  );
}
