"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SummaryCards from "@/components/summary-cards";
import TabBudget from "@/components/tab-budget";
import TabFood, { useFoodData } from "@/components/tab-food";
import TabAlcohol, { useAlcoholData } from "@/components/tab-alcohol";
import TabGuests from "@/components/tab-guests";
import TabVendors from "@/components/tab-vendors";
import TabVenues from "@/components/tab-venues";
import TabTimeline from "@/components/tab-timeline";
import TabTodos from "@/components/tab-todos";

const TABS = ["Budget", "Food", "Alcohol", "Guest List", "Vendors", "Venues", "Timeline", "To-Do"];

const fmt = (n: number) => n.toLocaleString("en-IN");

function TabBar({ tab, setTab }: { tab: string; setTab: (t: string) => void }) {
  const { data: food } = useFoodData();
  const { data: alcohol } = useAlcoholData();

  const foodTotal = food?.reduce((s, r) => s + r.servings * r.cost_per_head, 0) ?? 0;
  const alcoholTotal = alcohol?.reduce((s, r) => s + r.qty * r.price_per_unit, 0) ?? 0;

  const label = (t: string) => {
    if (t === "Food") return `Food (\u20B9${fmt(foodTotal)})`;
    if (t === "Alcohol") return `Alcohol (\u20B9${fmt(alcoholTotal)})`;
    return t;
  };

  return (
    <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
      {TABS.map((t) => (
        <button
          key={t}
          onClick={() => setTab(t)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap ${
            tab === t
              ? "bg-blue-600 text-white shadow"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
          }`}
        >
          {label(t)}
        </button>
      ))}
    </div>
  );
}

export default function Home() {
  const [tab, setTab] = useState("Budget");
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-gray-800">Wedding Planner</h1>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-400 hover:text-gray-600 transition"
        >
          Logout
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-4">Click any cell to edit &middot; Changes save automatically</p>

      <SummaryCards />
      <TabBar tab={tab} setTab={setTab} />

      {tab === "Budget" && <TabBudget />}
      {tab === "Food" && <TabFood />}
      {tab === "Alcohol" && <TabAlcohol />}
      {tab === "Guest List" && <TabGuests />}
      {tab === "Vendors" && <TabVendors />}
      {tab === "Venues" && <TabVenues />}
      {tab === "Timeline" && <TabTimeline />}
      {tab === "To-Do" && <TabTodos />}
    </div>
  );
}
