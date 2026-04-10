"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";
import { useFoodData } from "./tab-food";
import { useAlcoholData } from "./tab-alcohol";

export type BudgetRow = {
  id: string;
  category: string;
  estimated: number;
  actual: number;
  paid: number;
  notes: string;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export function useBudgetData() {
  return useSWR<BudgetRow[]>(
    "budget",
    async () => {
      const { data } = await getSupabase()
        .from("budget")
        .select("*")
        .order("created_at");
      return data ?? [];
    },
    SWR_OPTS
  );
}

const fmt = (n: number) => n.toLocaleString("en-IN");

export default function TabBudget() {
  const { data: budget, mutate } = useBudgetData();
  const { data: food } = useFoodData();
  const { data: alcohol } = useAlcoholData();
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  const updateField = (id: string, field: string, value: string | number) => {
    mutate(
      (prev) => prev?.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
      false
    );
    const key = `${id}-${field}`;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      await getSupabase().from("budget").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("budget")
      .insert({ category: "", estimated: 0, actual: 0, paid: 0, notes: "" })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((budget?.length ?? 0) <= 1) return;
    await getSupabase().from("budget").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!budget) return <div className="text-sm text-gray-400">Loading...</div>;

  const foodTotal = food?.reduce((s, r) => s + r.servings * r.cost_per_head, 0) ?? 0;
  const alcoholTotal = alcohol?.reduce((s, r) => s + r.qty * r.price_per_unit, 0) ?? 0;

  const budgetEstTotal = budget.reduce((s, r) => s + r.estimated, 0);
  const budgetActTotal = budget.reduce((s, r) => s + r.actual, 0);
  const budgetPaidTotal = budget.reduce((s, r) => s + r.paid, 0);

  const grandEst = budgetEstTotal + foodTotal + alcoholTotal;
  const grandAct = budgetActTotal + foodTotal + alcoholTotal;

  return (
    <>
      <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
        Food (&#8377;{fmt(foodTotal)}) and Alcohol (&#8377;{fmt(alcoholTotal)}) are managed in their own tabs and automatically included in the totals below.
      </div>
      <TableWrapper>
        <thead>
          <tr>
            <TH>Category</TH>
            <TH>Estimated (&#8377;)</TH>
            <TH>Actual (&#8377;)</TH>
            <TH>Paid (&#8377;)</TH>
            <TH>Notes</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-amber-50">
            <td className="border border-gray-200 px-2 py-1.5 text-sm font-medium text-amber-800">Food (auto from Food tab)</td>
            <td className="border border-gray-200 px-2 py-1.5 text-sm text-amber-800">&#8377;{fmt(foodTotal)}</td>
            <td className="border border-gray-200 px-2 py-1.5 text-sm text-amber-800">&#8377;{fmt(foodTotal)}</td>
            <td className="border border-gray-200 px-2 py-1.5 text-sm text-gray-400">&mdash;</td>
            <td className="border border-gray-200 px-2 py-1.5 text-xs text-gray-400">Edit in Food tab</td>
            <td className="border border-gray-200"></td>
          </tr>
          <tr className="bg-purple-50">
            <td className="border border-gray-200 px-2 py-1.5 text-sm font-medium text-purple-800">Alcohol (auto from Alcohol tab)</td>
            <td className="border border-gray-200 px-2 py-1.5 text-sm text-purple-800">&#8377;{fmt(alcoholTotal)}</td>
            <td className="border border-gray-200 px-2 py-1.5 text-sm text-purple-800">&#8377;{fmt(alcoholTotal)}</td>
            <td className="border border-gray-200 px-2 py-1.5 text-sm text-gray-400">&mdash;</td>
            <td className="border border-gray-200 px-2 py-1.5 text-xs text-gray-400">Edit in Alcohol tab</td>
            <td className="border border-gray-200"></td>
          </tr>
          {budget.map((r) => (
            <tr key={r.id}>
              <Cell value={r.category} onChange={(v) => updateField(r.id, "category", v)} />
              <Cell value={r.estimated} onChange={(v) => updateField(r.id, "estimated", v)} type="number" />
              <Cell value={r.actual} onChange={(v) => updateField(r.id, "actual", v)} type="number" />
              <Cell value={r.paid} onChange={(v) => updateField(r.id, "paid", v)} type="number" />
              <Cell value={r.notes} onChange={(v) => updateField(r.id, "notes", v)} />
              <td className="border border-gray-200 px-2 text-center">
                <DelBtn onClick={() => deleteRow(r.id)} />
              </td>
            </tr>
          ))}
          <tr className="bg-gray-100 font-semibold text-sm">
            <td className="border border-gray-200 px-2 py-2">Grand Total</td>
            <td className="border border-gray-200 px-2 py-2">&#8377;{fmt(grandEst)}</td>
            <td className="border border-gray-200 px-2 py-2">&#8377;{fmt(grandAct)}</td>
            <td className="border border-gray-200 px-2 py-2">&#8377;{fmt(budgetPaidTotal)}</td>
            <td className="border border-gray-200" colSpan={2}></td>
          </tr>
        </tbody>
      </TableWrapper>
      <AddBtn onClick={addRow} />
    </>
  );
}
