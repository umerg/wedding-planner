"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";

type VenueRow = {
  id: string;
  name: string;
  location: string;
  capacity: number;
  cost_per_day: number;
  catering: string;
  parking: string;
  accommodation: string;
  visited: boolean;
  rating: number;
  pros: string;
  cons: string;
  contact: string;
  notes: string;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export default function TabVenues() {
  const { data: venues, mutate } = useSWR<VenueRow[]>(
    "venues",
    async () => {
      const { data } = await getSupabase()
        .from("venues")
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
      await getSupabase().from("venues").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("venues")
      .insert({
        name: "", location: "", capacity: 0, cost_per_day: 0,
        catering: "In-house", parking: "Yes", accommodation: "No",
        visited: false, rating: 0, pros: "", cons: "", contact: "", notes: "",
      })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((venues?.length ?? 0) <= 1) return;
    await getSupabase().from("venues").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!venues) return <div className="text-sm text-gray-400">Loading...</div>;

  const venuesVisited = venues.filter((v) => v.visited).length;

  return (
    <>
      <p className="text-sm text-gray-500 mb-3">Compare potential venues side by side. Rate them after visits to help decide.</p>
      <TableWrapper>
        <thead>
          <tr>
            <TH>#</TH>
            <TH>Venue Name</TH>
            <TH>Location</TH>
            <TH>Capacity</TH>
            <TH>Cost/Day (&#8377;)</TH>
            <TH>Catering</TH>
            <TH>Parking</TH>
            <TH>Rooms</TH>
            <TH>Visited</TH>
            <TH>Rating</TH>
            <TH>Pros</TH>
            <TH>Cons</TH>
            <TH>Contact</TH>
            <TH>Notes</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          {venues.map((r, idx) => (
            <tr key={r.id} className={r.visited ? "bg-green-50" : ""}>
              <td className="border border-gray-200 px-2 py-1.5 text-sm text-center text-gray-500 bg-gray-50 font-medium" style={{ width: "40px" }}>
                {idx + 1}
              </td>
              <Cell value={r.name} onChange={(v) => updateField(r.id, "name", v)} placeholder="e.g. The Grand Palace" />
              <Cell value={r.location} onChange={(v) => updateField(r.id, "location", v)} placeholder="City / Area" />
              <Cell value={r.capacity} onChange={(v) => updateField(r.id, "capacity", v)} type="number" />
              <Cell value={r.cost_per_day} onChange={(v) => updateField(r.id, "cost_per_day", v)} type="number" />
              <Cell value={r.catering} onChange={(v) => updateField(r.id, "catering", v)} type="select" options={["In-house", "External OK", "Both", "None"]} />
              <Cell value={r.parking} onChange={(v) => updateField(r.id, "parking", v)} type="select" options={["Yes", "Limited", "Valet", "No"]} />
              <Cell value={r.accommodation} onChange={(v) => updateField(r.id, "accommodation", v)} type="select" options={["Yes", "Nearby", "No"]} />
              <Cell type="checkbox" checked={r.visited} onCheck={() => updateField(r.id, "visited", !r.visited)} />
              <Cell value={r.rating} onChange={(v) => updateField(r.id, "rating", v)} type="rating" />
              <Cell value={r.pros} onChange={(v) => updateField(r.id, "pros", v)} placeholder="What you liked" />
              <Cell value={r.cons} onChange={(v) => updateField(r.id, "cons", v)} placeholder="Drawbacks" />
              <Cell value={r.contact} onChange={(v) => updateField(r.id, "contact", v)} placeholder="Phone / email" />
              <Cell value={r.notes} onChange={(v) => updateField(r.id, "notes", v)} />
              <td className="border border-gray-200 px-2 text-center">
                <DelBtn onClick={() => deleteRow(r.id)} />
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrapper>
      <div className="flex items-center gap-4 mt-3">
        <AddBtn onClick={addRow} label="Add Venue" />
        <span className="text-sm text-gray-500">{venuesVisited} of {venues.length} visited</span>
      </div>
    </>
  );
}
