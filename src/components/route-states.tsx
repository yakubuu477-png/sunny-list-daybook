import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function PageLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="grid gap-3">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}

export function PageError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div role="alert" className="rounded-xl border bg-card p-8 text-center">
      <h1 className="text-xl font-semibold text-card-foreground">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error && error.message ? error.message : "This page didn't load."}
      </p>
      <Button
        className="mt-5"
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

export function ListNotFound() {
  return (
    <div className="rounded-xl border bg-card p-8 text-center">
      <h1 className="text-xl font-semibold text-card-foreground">List not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This list doesn't exist, or it belongs to another account.
      </p>
      <Button asChild className="mt-5">
        <Link to="/lists">Back to my lists</Link>
      </Button>
    </div>
  );
}
