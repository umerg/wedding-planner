"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";

export type TodoRow = {
  id: string;
  task: string;
  due: string;
  assignee: string;
  priority: string;
  done: boolean;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export function useTodosData() {
  return useSWR<TodoRow[]>(
    "todos",
    async () => {
      const { data } = await getSupabase()
        .from("todos")
        .select("*")
        .order("created_at");
      return data ?? [];
    },
    SWR_OPTS
  );
}

export default function TabTodos() {
  const { data: todos, mutate } = useTodosData();
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  const updateField = (id: string, field: string, value: string | boolean) => {
    mutate(
      (prev) => prev?.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
      false
    );
    const key = `${id}-${field}`;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      await getSupabase().from("todos").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("todos")
      .insert({ task: "", due: "", assignee: "", priority: "Medium", done: false })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((todos?.length ?? 0) <= 1) return;
    await getSupabase().from("todos").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!todos) return <div className="text-sm text-gray-400">Loading...</div>;

  return (
    <>
      <TableWrapper>
        <thead>
          <tr>
            <TH>Done</TH>
            <TH>Task</TH>
            <TH>Due Date</TH>
            <TH>Assignee</TH>
            <TH>Priority</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          {todos.map((r) => (
            <tr key={r.id} className={r.done ? "bg-green-50" : ""}>
              <Cell type="checkbox" checked={r.done} onCheck={() => updateField(r.id, "done", !r.done)} width="50px" />
              <Cell value={r.task} onChange={(v) => updateField(r.id, "task", v as string)} />
              <Cell value={r.due} onChange={(v) => updateField(r.id, "due", v as string)} type="date" />
              <Cell value={r.assignee} onChange={(v) => updateField(r.id, "assignee", v as string)} />
              <Cell value={r.priority} onChange={(v) => updateField(r.id, "priority", v as string)} type="select" options={["High", "Medium", "Low"]} />
              <td className="border border-gray-200 px-2 text-center">
                <DelBtn onClick={() => deleteRow(r.id)} />
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrapper>
      <AddBtn onClick={addRow} />
    </>
  );
}
