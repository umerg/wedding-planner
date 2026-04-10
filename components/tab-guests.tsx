"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";

export type GuestRow = {
  id: string;
  name: string;
  side: string;
  rsvp: string;
  plus_one: boolean;
  meal: string;
  table_name: string;
  notes: string;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export function useGuestsData() {
  return useSWR<GuestRow[]>(
    "guests",
    async () => {
      const { data } = await getSupabase()
        .from("guests")
        .select("*")
        .order("created_at");
      return data ?? [];
    },
    SWR_OPTS
  );
}

export default function TabGuests() {
  const { data: guests, mutate } = useGuestsData();
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  const updateField = (id: string, field: string, value: string | number | boolean) => {
    mutate(
      (prev) => prev?.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
      false
    );
    const key = `${id}-${field}`;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      await getSupabase().from("guests").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("guests")
      .insert({ name: "", side: "Bride", rsvp: "Pending", plus_one: false, meal: "Standard", table_name: "", notes: "" })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((guests?.length ?? 0) <= 1) return;
    await getSupabase().from("guests").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!guests) return <div className="text-sm text-gray-400">Loading...</div>;

  return (
    <>
      <TableWrapper>
        <thead>
          <tr>
            <TH>Name</TH>
            <TH>Side</TH>
            <TH>RSVP</TH>
            <TH>+1</TH>
            <TH>Meal</TH>
            <TH>Table</TH>
            <TH>Notes</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          {guests.map((r) => (
            <tr key={r.id}>
              <Cell value={r.name} onChange={(v) => updateField(r.id, "name", v)} />
              <Cell value={r.side} onChange={(v) => updateField(r.id, "side", v)} type="select" options={["Bride", "Groom", "Mutual"]} />
              <Cell value={r.rsvp} onChange={(v) => updateField(r.id, "rsvp", v)} type="select" options={["Pending", "Accepted", "Declined", "Maybe"]} />
              <Cell type="checkbox" checked={r.plus_one} onCheck={() => updateField(r.id, "plus_one", !r.plus_one)} />
              <Cell value={r.meal} onChange={(v) => updateField(r.id, "meal", v)} type="select" options={["Standard", "Vegetarian", "Vegan", "Halal", "Other"]} />
              <Cell value={r.table_name} onChange={(v) => updateField(r.id, "table_name", v)} />
              <Cell value={r.notes} onChange={(v) => updateField(r.id, "notes", v)} />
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
