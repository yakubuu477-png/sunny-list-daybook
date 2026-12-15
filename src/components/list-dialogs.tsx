import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteList, renameList, type TodoList } from "@/lib/todos";
import { firstIssue, LIST_NAME_MAX, listNameSchema } from "@/lib/validation";

interface DialogProps {
  list: TodoList;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RenameListDialog({ list, open, onOpenChange }: DialogProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(list.name);
  const [error, setError] = useState<string | null>(null);

  const rename = useMutation({
    mutationFn: renameList,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["lists"] });
      toast.success("List renamed");
      onOpenChange(false);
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
    rename.mutate({ id: list.id, name: parsed.data });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setName(list.name);
          setError(null);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Rename list</DialogTitle>
            <DialogDescription>Choose a new name for “{list.name}”.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="rename-list-name">List name</Label>
            <Input
              id="rename-list-name"
              value={name}
              maxLength={LIST_NAME_MAX}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "rename-list-error" : undefined}
              autoFocus
            />
            {error ? (
              <p id="rename-list-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={rename.isPending}>
              {rename.isPending ? "Saving…" : "Save name"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteListDialog({
  list,
  open,
  onOpenChange,
  onDeleted,
}: DialogProps & { onDeleted?: () => void }) {
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: deleteList,
    onSuccess: async () => {
      onOpenChange(false);
      onDeleted?.();
      queryClient.removeQueries({ queryKey: ["tasks", list.id] });
      await queryClient.invalidateQueries({ queryKey: ["lists"], exact: true });
      toast.success("List deleted");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “{list.name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the list and every task in it. This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => remove.mutate(list.id)}
          >
            {remove.isPending ? "Deleting…" : "Delete list"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
