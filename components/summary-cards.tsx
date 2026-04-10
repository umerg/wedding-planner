"use client";

import { useBudgetData } from "./tab-budget";
import { useFoodData } from "./tab-food";
import { useAlcoholData } from "./tab-alcohol";
import { useGuestsData } from "./tab-guests";
import { useTodosData } from "./tab-todos";

const fmt = (n: number) => n.toLocaleString("en-IN");

function SummaryCard({ label, val, sub }: { label: string; val: string; sub?: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-bold text-gray-800">{val}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function SummaryCards() {
  const { data: budget } = useBudgetData();
  const { data: food } = useFoodData();
  const { data: alcohol } = useAlcoholData();
  const { data: guests } = useGuestsData();
  const { data: todos } = useTodosData();

  const budgetEstTotal = budget?.reduce((s, r) => s + r.estimated, 0) ?? 0;
  const foodTotal = food?.reduce((s, r) => s + r.servings * r.cost_per_head, 0) ?? 0;
  const alcoholTotal = alcohol?.reduce((s, r) => s + r.qty * r.price_per_unit, 0) ?? 0;

  const grandEst = budgetEstTotal + foodTotal + alcoholTotal;
  const fAndA = foodTotal + alcoholTotal;

  const guestCount = guests?.filter((g) => g.name).length ?? 0;
  const rsvpYes = guests?.filter((g) => g.rsvp === "Accepted").length ?? 0;
  const todoDone = todos?.filter((t) => t.done).length ?? 0;
  const todoTotal = todos?.length ?? 0;

  return (
    <div className="grid grid-cols-2 gap-3 mb-5 sm:grid-cols-4">
      <SummaryCard
        label="Total Budget (Est.)"
        val={`\u20B9${fmt(grandEst)}`}
        sub={`Food \u20B9${fmt(foodTotal)} + Alcohol \u20B9${fmt(alcoholTotal)} + Other \u20B9${fmt(budgetEstTotal)}`}
      />
      <SummaryCard
        label="Food + Alcohol"
        val={`\u20B9${fmt(fAndA)}`}
        sub={`${Math.round(grandEst ? (fAndA / grandEst) * 100 : 0)}% of total`}
      />
      <SummaryCard label="Guests (RSVP Yes)" val={`${rsvpYes} / ${guestCount}`} />
      <SummaryCard label="Tasks Done" val={`${todoDone} / ${todoTotal}`} />
    </div>
  );
}
