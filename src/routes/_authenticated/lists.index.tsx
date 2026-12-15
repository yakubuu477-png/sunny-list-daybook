import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DeleteListDialog, RenameListDialog } from "@/components/list-dialogs";
import { ListNotFound, PageError, PageLoading } from "@/components/route-states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createList, listsQuery, type ListSummary } from "@/lib/todos";
import { firstIssue, LIST_NAME_MAX, listNameSchema } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/lists/")({
  head: () => ({
    meta: [
      { title: "My lists — Listwise" },
      { name: "description", content: "All of your to-do lists in one place." },
      { property: "og:title", content: "My lists — Listwise" },
      { property: "og:description", content: "All of your to-do lists in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  // Always fetch: task changes on a list page alter the counts shown here.
  loader: ({ context }) => context.queryClient.fetchQuery(listsQuery),
  pendingComponent: () => <PageLoading label="Loading your lists" />,
  errorComponent: PageError,
  notFoundComponent: ListNotFound,
  component: ListsPage,
});

function ListsPage() {
  const { data: lists } = useSuspenseQuery(listsQuery);
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: createList,
    onSuccess: async () => {
      setName("");
      await queryClient.invalidateQueries({ queryKey: ["lists"] });
      toast.success("List created");
    },
    onError: (e) => setError(e.message),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = listNameSchema.safeParse(name);
    if (!parsed.success) {
      setError(firstIssue(parsed.error));
      return;
    }
    setError(null);
    create.mutate(parsed.data);
  }

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">My lists</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {lists.length === 0
            ? "You don't have any lists yet."
            : `${lists.length} ${lists.length === 1 ? "list" : "lists"}`}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-2">
        <Label htmlFor="new-list-name">New list name</Label>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Input
            id="new-list-name"
            value={name}
            maxLength={LIST_NAME_MAX}
            placeholder="e.g. Groceries"
            onChange={(e) => setName(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "new-list-error" : undefined}
            className="h-10 bg-card"
          />
          <Button type="submit" disabled={create.isPending} className="h-10">
            <Plus aria-hidden="true" />
            {create.isPending ? "Creating…" : "Create list"}
          </Button>
        </div>
        {error ? (
          <p id="new-list-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </form>

      {lists.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card px-6 py-12 text-center">
          <ClipboardList className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-card-foreground">No lists yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Name your first list above to start adding tasks.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3" aria-label="Your lists">
          {lists.map((list) => (
            <ListCard key={list.id} list={list} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ListCard({ list }: { list: ListSummary }) {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remaining =
    list.totalCount === 0
      ? "No tasks yet"
      : list.incompleteCount === 0
        ? "All done"
        : `${list.incompleteCount} to do`;

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border bg-card p-3 pl-4 transition-colors hover:border-primary/40">
      <Link
        to="/lists/$listId"
        params={{ listId: list.id }}
        className="grid min-w-0 gap-1 rounded-md py-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        <span className="truncate font-medium text-card-foreground">{list.name}</span>
        <span>
          <Badge variant={list.incompleteCount > 0 ? "default" : "secondary"}>
            <span className="sr-only">Incomplete tasks: </span>
            {remaining}
          </Badge>
        </span>
      </Link>
      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Rename list ${list.name}`}
          onClick={() => setRenaming(true)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete list ${list.name}`}
          onClick={() => setDeleting(true)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      <RenameListDialog list={list} open={renaming} onOpenChange={setRenaming} />
      <DeleteListDialog list={list} open={deleting} onOpenChange={setDeleting} />
    </li>
  );
}
