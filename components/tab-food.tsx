"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";

export type FoodRow = {
  id: string;
  item: string;
  event: string;
  vendor: string;
  servings: number;
  cost_per_head: number;
  notes: string;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export function useFoodData() {
  return useSWR<FoodRow[]>(
    "food",
    async () => {
      const { data } = await getSupabase()
        .from("food")
        .select("*")
        .order("created_at");
      return data ?? [];
    },
    SWR_OPTS
  );
}

const fmt = (n: number) => n.toLocaleString("en-IN");

export default function TabFood() {
  const { data: food, mutate } = useFoodData();
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  const updateField = (id: string, field: string, value: string | number) => {
    mutate(
      (prev) => prev?.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
      false
    );
    const key = `${id}-${field}`;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      await getSupabase().from("food").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("food")
      .insert({ item: "", event: "Reception", vendor: "", servings: 0, cost_per_head: 0, notes: "" })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((food?.length ?? 0) <= 1) return;
    await getSupabase().from("food").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!food) return <div className="text-sm text-gray-400">Loading...</div>;

  const foodTotal = food.reduce((s, r) => s + r.servings * r.cost_per_head, 0);

  return (
    <>
      <TableWrapper>
        <thead>
          <tr>
            <TH>Item</TH>
            <TH>Event</TH>
            <TH>Vendor</TH>
            <TH>Servings</TH>
            <TH>Cost/Head (&#8377;)</TH>
            <TH>Subtotal (&#8377;)</TH>
            <TH>Notes</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          {food.map((r) => (
            <tr key={r.id}>
              <Cell value={r.item} onChange={(v) => updateField(r.id, "item", v)} />
              <Cell value={r.event} onChange={(v) => updateField(r.id, "event", v)} type="select" options={["Reception", "Sangeet", "Mehndi", "Ceremony", "Other"]} />
              <Cell value={r.vendor} onChange={(v) => updateField(r.id, "vendor", v)} placeholder="Caterer name" />
              <Cell value={r.servings} onChange={(v) => updateField(r.id, "servings", v)} type="number" />
              <Cell value={r.cost_per_head} onChange={(v) => updateField(r.id, "cost_per_head", v)} type="number" />
              <td className="border border-gray-200 px-2 py-1.5 text-sm text-right font-medium bg-gray-50">
                &#8377;{fmt(r.servings * r.cost_per_head)}
              </td>
              <Cell value={r.notes} onChange={(v) => updateField(r.id, "notes", v)} />
              <td className="border border-gray-200 px-2 text-center">
                <DelBtn onClick={() => deleteRow(r.id)} />
              </td>
            </tr>
          ))}
          <tr className="bg-gray-100 font-semibold text-sm">
            <td className="border border-gray-200 px-2 py-2" colSpan={5}>Food Total</td>
            <td className="border border-gray-200 px-2 py-2 text-right">&#8377;{fmt(foodTotal)}</td>
            <td className="border border-gray-200" colSpan={2}></td>
          </tr>
        </tbody>
      </TableWrapper>
      <AddBtn onClick={addRow} label="Add Food Item" />
    </>
  );
}
