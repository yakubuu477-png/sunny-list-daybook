import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, ListTodo, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DeleteListDialog, RenameListDialog } from "@/components/list-dialogs";
import { ListNotFound, PageError, PageLoading } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createTask,
  deleteTask,
  listQuery,
  tasksQuery,
  updateTask,
  type Task,
} from "@/lib/todos";
import { cn } from "@/lib/utils";
import { firstIssue, TASK_DESCRIPTION_MAX, taskDescriptionSchema } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/lists/$listId")({
  head: () => ({
    meta: [
      { title: "List — Listwise" },
      { name: "description", content: "The tasks in this to-do list." },
      { property: "og:title", content: "List — Listwise" },
      { property: "og:description", content: "The tasks in this to-do list." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context, params }) => {
    const [list] = await Promise.all([
      context.queryClient.ensureQueryData(listQuery(params.listId)),
      context.queryClient.ensureQueryData(tasksQuery(params.listId)),
    ]);
    if (!list) throw notFound();
  },
  pendingComponent: () => <PageLoading label="Loading list" />,
  errorComponent: PageError,
  notFoundComponent: ListNotFound,
  component: ListPage,
});

function ListPage() {
  const { listId } = Route.useParams();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const { data: list } = useSuspenseQuery(listQuery(listId));
  const { data: tasks } = useSuspenseQuery(tasksQuery(listId));

  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["tasks", listId] }),
      queryClient.invalidateQueries({ queryKey: ["lists"], exact: true }),
    ]);

  const add = useMutation({
    mutationFn: createTask,
    onSuccess: async () => {
      setDescription("");
      await refresh();
      toast.success("Task added");
    },
    onError: (e) => setError(e.message),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = taskDescriptionSchema.safeParse(description);
    if (!parsed.success) {
      setError(firstIssue(parsed.error));
      return;
    }
    setError(null);
    add.mutate({ listId, description: parsed.data });
  }

  // The list was deleted while this page was open.
  if (!list) return <ListNotFound />;

  const incomplete = tasks.filter((task) => !task.completed).length;

  return (
    <div className="grid gap-6">
      <div>
        <Link
          to="/lists"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All lists
        </Link>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-semibold break-words text-foreground">{list.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {tasks.length === 0
                ? "No tasks yet"
                : incomplete === 0
                  ? "All tasks completed"
                  : `${incomplete} of ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} to do`}
            </p>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button variant="outline" size="sm" onClick={() => setRenaming(true)}>
              <Pencil aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Rename</span>
              <span className="sr-only"> list</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setDeleting(true)}>
              <Trash2 aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Delete</span>
              <span className="sr-only"> list</span>
            </Button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-2">
        <Label htmlFor="new-task">New task</Label>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Input
            id="new-task"
            value={description}
            maxLength={TASK_DESCRIPTION_MAX}
            placeholder="What needs doing?"
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "new-task-error" : undefined}
            className="h-10 bg-card"
          />
          <Button type="submit" disabled={add.isPending} className="h-10">
            <Plus aria-hidden="true" />
            {add.isPending ? "Adding…" : "Add task"}
          </Button>
        </div>
        {error ? (
          <p id="new-task-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </form>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card px-6 py-12 text-center">
          <ListTodo className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-card-foreground">Nothing here yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Add your first task above.</p>
        </div>
      ) : (
        <ul className="divide-y rounded-xl border bg-card" aria-label="Tasks">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} onChanged={refresh} />
          ))}
        </ul>
      )}

      <RenameListDialog list={list} open={renaming} onOpenChange={setRenaming} />
      <DeleteListDialog
        list={list}
        open={deleting}
        onOpenChange={setDeleting}
        onDeleted={() => void navigate({ to: "/lists", replace: true })}
      />
    </div>
  );
}

function TaskRow({ task, onChanged }: { task: Task; onChanged: () => Promise<unknown> }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.description);
  const [error, setError] = useState<string | null>(null);

  const toggle = useMutation({
    mutationFn: updateTask,
    onSuccess: onChanged,
    onError: (e) => toast.error(e.message),
  });

  const save = useMutation({
    mutationFn: updateTask,
    onSuccess: async () => {
      await onChanged();
      setEditing(false);
      toast.success("Task updated");
    },
    onError: (e) => setError(e.message),
  });

  const remove = useMutation({
    mutationFn: deleteTask,
    onSuccess: async () => {
      await onChanged();
      toast.success("Task deleted");
    },
    onError: (e) => toast.error(e.message),
  });

  function handleSave(event: FormEvent) {
    event.preventDefault();
    const parsed = taskDescriptionSchema.safeParse(draft);
    if (!parsed.success) {
      setError(firstIssue(parsed.error));
      return;
    }
    setError(null);
    if (parsed.data === task.description) {
      setEditing(false);
      return;
    }
    save.mutate({ id: task.id, description: parsed.data });
  }

  if (editing) {
    return (
      <li className="p-3">
        <form onSubmit={handleSave} noValidate className="grid gap-2">
          <Label htmlFor={`edit-${task.id}`} className="sr-only">
            Task description
          </Label>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <Input
              id={`edit-${task.id}`}
              value={draft}
              maxLength={TASK_DESCRIPTION_MAX}
              onChange={(e) => setDraft(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `edit-error-${task.id}` : undefined}
              autoFocus
            />
            <div className="flex gap-1">
              <Button type="submit" size="icon" aria-label="Save task" disabled={save.isPending}>
                <Check aria-hidden="true" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Cancel editing"
                onClick={() => setEditing(false)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          </div>
          {error ? (
            <p id={`edit-error-${task.id}`} role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </form>
      </li>
    );
  }

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3 pl-4">
      <Checkbox
        id={`task-${task.id}`}
        checked={task.completed}
        disabled={toggle.isPending}
        onCheckedChange={(checked) => toggle.mutate({ id: task.id, completed: checked === true })}
        className="size-5"
      />
      <label
        htmlFor={`task-${task.id}`}
        className={cn(
          "min-w-0 cursor-pointer py-1 break-words text-card-foreground",
          task.completed && "text-muted-foreground line-through",
        )}
      >
        {task.description}
      </label>
      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Edit task ${task.description}`}
          onClick={() => {
            setDraft(task.description);
            setError(null);
            setEditing(true);
          }}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete task ${task.description}`}
          disabled={remove.isPending}
          onClick={() => remove.mutate(task.id)}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
