import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FileSearch, GitCompareArrows, ShieldCheck } from "lucide-react";
import { useEffect } from "react";

import { Brand } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { DISCLAIMER } from "@/lib/analysis-types";

const TITLE = "LexForge – AI Legal Compliance Checker";
const DESCRIPTION =
  "Upload two legal PDFs, pick two countries and see where their requirements may conflict — with quotes taken only from your documents.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const POINTS = [
  {
    icon: FileSearch,
    title: "Reads your documents",
    text: "Extracts the legal requirements from two uploaded PDFs, with exact quotes and page numbers.",
  },
  {
    icon: GitCompareArrows,
    title: "Compares two countries",
    text: "Lines up requirements side by side and flags potential conflicts in plain language.",
  },
  {
    icon: ShieldCheck,
    title: "Nothing invented",
    text: "Any claim that cannot be matched to your documents is marked Unverified.",
  },
];

function Index() {
  const navigate = useNavigate();

  // Signed-in visitors (including those returning from sign-in) go straight to their dashboard.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  return (
    <div className="flex min-h-screen flex-col bg-sidebar text-sidebar-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5">
        <Brand />
        <Button asChild variant="secondary" size="sm">
          <Link to="/auth">Sign in</Link>
        </Button>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 md:py-20">
        <p className="text-sm font-semibold uppercase tracking-widest text-sidebar-primary">
          AI Legal Compliance Checker
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
          Find regulatory conflicts between two countries before you launch.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-sidebar-foreground/75">{DESCRIPTION}</p>
        <Button asChild size="lg" className="mt-8">
          <Link to="/auth">Get started</Link>
        </Button>
        <ul className="mt-14 grid gap-4 md:grid-cols-3">
          {POINTS.map((p) => (
            <li key={p.title} className="rounded-lg border border-sidebar-border bg-sidebar-accent/50 p-5">
              <p.icon className="size-5 text-sidebar-primary" aria-hidden />
              <h2 className="mt-3 font-semibold">{p.title}</h2>
              <p className="mt-1 text-sm text-sidebar-foreground/75">{p.text}</p>
            </li>
          ))}
        </ul>
      </main>
      <footer className="px-4 py-5 text-center text-xs text-sidebar-foreground/60">{DISCLAIMER}</footer>
    </div>
  );
}
