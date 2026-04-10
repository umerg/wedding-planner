"use client";

import { useRef } from "react";
import useSWR from "swr";
import { getSupabase } from "@/lib/supabase";
import { Cell, TableWrapper, TH, AddBtn, DelBtn } from "./table-ui";

type TimelineRow = {
  id: string;
  date: string;
  event: string;
  location: string;
  time: string;
  notes: string;
};

const SWR_OPTS = { refreshInterval: 30000, revalidateOnFocus: true };

export default function TabTimeline() {
  const { data: timeline, mutate } = useSWR<TimelineRow[]>(
    "timeline",
    async () => {
      const { data } = await getSupabase()
        .from("timeline")
        .select("*")
        .order("created_at");
      return data ?? [];
    },
    SWR_OPTS
  );
  const timers = useRef<Record<string, NodeJS.Timeout>>({});

  const updateField = (id: string, field: string, value: string) => {
    mutate(
      (prev) => prev?.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
      false
    );
    const key = `${id}-${field}`;
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      await getSupabase().from("timeline").update({ [field]: value }).eq("id", id);
      mutate();
    }, 500);
  };

  const addRow = async () => {
    const { data } = await getSupabase()
      .from("timeline")
      .insert({ date: "", event: "", location: "", time: "", notes: "" })
      .select()
      .single();
    if (data) mutate((prev) => [...(prev ?? []), data], false);
  };

  const deleteRow = async (id: string) => {
    if ((timeline?.length ?? 0) <= 1) return;
    await getSupabase().from("timeline").delete().eq("id", id);
    mutate((prev) => prev?.filter((r) => r.id !== id), false);
  };

  if (!timeline) return <div className="text-sm text-gray-400">Loading...</div>;

  return (
    <>
      <TableWrapper>
        <thead>
          <tr>
            <TH>Date</TH>
            <TH>Event</TH>
            <TH>Location</TH>
            <TH>Time</TH>
            <TH>Notes</TH>
            <TH>&nbsp;</TH>
          </tr>
        </thead>
        <tbody>
          {timeline.map((r) => (
            <tr key={r.id}>
              <Cell value={r.date} onChange={(v) => updateField(r.id, "date", v as string)} type="date" />
              <Cell value={r.event} onChange={(v) => updateField(r.id, "event", v as string)} />
              <Cell value={r.location} onChange={(v) => updateField(r.id, "location", v as string)} />
              <Cell value={r.time} onChange={(v) => updateField(r.id, "time", v as string)} />
              <Cell value={r.notes} onChange={(v) => updateField(r.id, "notes", v as string)} />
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
