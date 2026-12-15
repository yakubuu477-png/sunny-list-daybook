import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

// All reads and writes run in the browser as the signed-in user; row-level security
// in the database decides what they can reach.

export interface ListSummary {
  id: string;
  name: string;
  incompleteCount: number;
  totalCount: number;
}

export interface TodoList {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  description: string;
  completed: boolean;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const listsQuery = queryOptions({
  queryKey: ["lists"],
  queryFn: async (): Promise<ListSummary[]> => {
    const { data, error } = await supabase
      .from("list_summaries")
      .select("id, name, incomplete_count, total_count")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });
    if (error) throw new Error("Could not load your lists.");
    return data.flatMap((row) =>
      row.id && row.name !== null
        ? [
            {
              id: row.id,
              name: row.name,
              incompleteCount: row.incomplete_count ?? 0,
              totalCount: row.total_count ?? 0,
            },
          ]
        : [],
    );
  },
});

export const listQuery = (listId: string) =>
  queryOptions({
    queryKey: ["lists", listId],
    queryFn: async (): Promise<TodoList | null> => {
      if (!UUID.test(listId)) return null;
      const { data, error } = await supabase
        .from("lists")
        .select("id, name")
        .eq("id", listId)
        .maybeSingle();
      if (error) throw new Error("Could not load this list.");
      return data;
    },
  });

export const tasksQuery = (listId: string) =>
  queryOptions({
    queryKey: ["tasks", listId],
    queryFn: async (): Promise<Task[]> => {
      if (!UUID.test(listId)) return [];
      const { data, error } = await supabase
        .from("tasks")
        .select("id, description, completed")
        .eq("list_id", listId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
      if (error) throw new Error("Could not load the tasks in this list.");
      return data;
    },
  });

export async function createList(name: string): Promise<TodoList> {
  const { data, error } = await supabase.from("lists").insert({ name }).select("id, name").single();
  if (error) throw new Error("Could not create the list. Please try again.");
  return data;
}

export async function renameList(input: { id: string; name: string }): Promise<void> {
  const { data, error } = await supabase
    .from("lists")
    .update({ name: input.name })
    .eq("id", input.id)
    .select("id");
  if (error || data.length === 0) throw new Error("Could not rename the list. Please try again.");
}

export async function deleteList(id: string): Promise<void> {
  const { data, error } = await supabase.from("lists").delete().eq("id", id).select("id");
  if (error || data.length === 0) throw new Error("Could not delete the list. Please try again.");
}

export async function createTask(input: { listId: string; description: string }): Promise<void> {
  const { error } = await supabase
    .from("tasks")
    .insert({ list_id: input.listId, description: input.description });
  if (error) throw new Error("Could not add the task. Please try again.");
}

export async function updateTask(input: {
  id: string;
  description?: string;
  completed?: boolean;
}): Promise<void> {
  const changes: { description?: string; completed?: boolean } = {};
  if (input.description !== undefined) changes.description = input.description;
  if (input.completed !== undefined) changes.completed = input.completed;
  const { data, error } = await supabase
    .from("tasks")
    .update(changes)
    .eq("id", input.id)
    .select("id");
  if (error || data.length === 0) throw new Error("Could not update the task. Please try again.");
}

export async function deleteTask(id: string): Promise<void> {
  const { data, error } = await supabase.from("tasks").delete().eq("id", id).select("id");
  if (error || data.length === 0) throw new Error("Could not delete the task. Please try again.");
}
