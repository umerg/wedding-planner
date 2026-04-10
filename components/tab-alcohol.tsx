"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";

export type AlcoholRow = {
  id: string;
  item: string;
  brand: string;
  qty: number;
  unit: string;
  price_per_unit: number;
  event: string;
  notes: string;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export function useAlcoholData() {
  return useSWR<AlcoholRow[]>(
    "alcohol",
    async () => {
      const { data } = await getSupabase()
        .from("alcohol")
        .select("*")
        .order("created_at");
      return data ?? [];
    },
    SWR_OPTS
  );
}

const fmt = (n: number) => n.toLocaleString("en-IN");

export default function TabAlcohol() {
  const { data: alcohol, mutate } = useAlcoholData();
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  const updateField = (id: string, field: string, value: string | number) => {
    mutate(
      (prev) => prev?.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
      false
    );
    const key = `${id}-${field}`;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      await getSupabase().from("alcohol").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("alcohol")
      .insert({ item: "", brand: "", qty: 0, unit: "Bottles", price_per_unit: 0, event: "Reception", notes: "" })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((alcohol?.length ?? 0) <= 1) return;
    await getSupabase().from("alcohol").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!alcohol) return <div className="text-sm text-gray-400">Loading...</div>;

  const alcoholTotal = alcohol.reduce((s, r) => s + r.qty * r.price_per_unit, 0);

  return (
    <>
      <TableWrapper>
        <thead>
          <tr>
            <TH>Item</TH>
            <TH>Brand</TH>
            <TH>Qty</TH>
            <TH>Unit</TH>
            <TH>Price/Unit (&#8377;)</TH>
            <TH>Subtotal (&#8377;)</TH>
            <TH>Event</TH>
            <TH>Notes</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          {alcohol.map((r) => (
            <tr key={r.id}>
              <Cell value={r.item} onChange={(v) => updateField(r.id, "item", v)} />
              <Cell value={r.brand} onChange={(v) => updateField(r.id, "brand", v)} placeholder="e.g. Johnnie Walker" />
              <Cell value={r.qty} onChange={(v) => updateField(r.id, "qty", v)} type="number" />
              <Cell value={r.unit} onChange={(v) => updateField(r.id, "unit", v)} type="select" options={["Bottles", "Cases", "Kegs", "Cans", "Service"]} />
              <Cell value={r.price_per_unit} onChange={(v) => updateField(r.id, "price_per_unit", v)} type="number" />
              <td className="border border-gray-200 px-2 py-1.5 text-sm text-right font-medium bg-gray-50">
                &#8377;{fmt(r.qty * r.price_per_unit)}
              </td>
              <Cell value={r.event} onChange={(v) => updateField(r.id, "event", v)} type="select" options={["Reception", "Sangeet", "Mehndi", "All Events", "Other"]} />
              <Cell value={r.notes} onChange={(v) => updateField(r.id, "notes", v)} />
              <td className="border border-gray-200 px-2 text-center">
                <DelBtn onClick={() => deleteRow(r.id)} />
              </td>
            </tr>
          ))}
          <tr className="bg-gray-100 font-semibold text-sm">
            <td className="border border-gray-200 px-2 py-2" colSpan={5}>Alcohol Total</td>
            <td className="border border-gray-200 px-2 py-2 text-right">&#8377;{fmt(alcoholTotal)}</td>
            <td className="border border-gray-200" colSpan={3}></td>
          </tr>
        </tbody>
      </TableWrapper>
      <AddBtn onClick={addRow} label="Add Alcohol Item" />
    </>
  );
}
