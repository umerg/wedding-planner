"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";

export type VendorRow = {
  id: string;
  type: string;
  name: string;
  contact: string;
  email: string;
  cost: number;
  deposit_paid: boolean;
  status: string;
  notes: string;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export default function TabVendors() {
  const { data: vendors, mutate } = useSWR<VendorRow[]>(
    "vendors",
    async () => {
      const { data } = await getSupabase()
        .from("vendors")
        .select("*")
        .order("created_at");
      return data ?? [];
    },
    SWR_OPTS
  );
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  const updateField = (id: string, field: string, value: string | number | boolean) => {
    mutate(
      (prev) => prev?.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
      false
    );
    const key = `${id}-${field}`;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      await getSupabase().from("vendors").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("vendors")
      .insert({ type: "Venue", name: "", contact: "", email: "", cost: 0, deposit_paid: false, status: "Researching", notes: "" })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((vendors?.length ?? 0) <= 1) return;
    await getSupabase().from("vendors").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!vendors) return <div className="text-sm text-gray-400">Loading...</div>;

  return (
    <>
      <TableWrapper>
        <thead>
          <tr>
            <TH>Type</TH>
            <TH>Name</TH>
            <TH>Contact</TH>
            <TH>Email</TH>
            <TH>Cost (&#8377;)</TH>
            <TH>Deposit</TH>
            <TH>Status</TH>
            <TH>Notes</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          {vendors.map((r) => (
            <tr key={r.id}>
              <Cell value={r.type} onChange={(v) => updateField(r.id, "type", v)} type="select" options={["Venue", "Caterer", "Photographer", "Videographer", "Florist", "DJ / Music", "MUA", "Decorator", "Transport", "Other"]} />
              <Cell value={r.name} onChange={(v) => updateField(r.id, "name", v)} />
              <Cell value={r.contact} onChange={(v) => updateField(r.id, "contact", v)} />
              <Cell value={r.email} onChange={(v) => updateField(r.id, "email", v)} />
              <Cell value={r.cost} onChange={(v) => updateField(r.id, "cost", v)} type="number" />
              <Cell type="checkbox" checked={r.deposit_paid} onCheck={() => updateField(r.id, "deposit_paid", !r.deposit_paid)} />
              <Cell value={r.status} onChange={(v) => updateField(r.id, "status", v)} type="select" options={["Researching", "Contacted", "Quoted", "Booked", "Paid"]} />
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
