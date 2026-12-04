import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="rounded-lg border bg-card p-8 text-center">
      <h2 className="text-lg font-semibold">This page didn't load</h2>
      <p className="mt-1 text-sm text-muted-foreground">Something went wrong. Please try again.</p>
      <Button
        className="mt-4"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="rounded-lg border bg-card p-8 text-center">
      <h2 className="text-lg font-semibold">Analysis not found</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        It may have been removed, or it belongs to another account.
      </p>
      <Button asChild className="mt-4">
        <Link to="/analyses">Back to history</Link>
      </Button>
    </div>
  );
}
