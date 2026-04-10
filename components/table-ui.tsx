"use client";

import { ReactNode } from "react";

/* ── Cell ── */

type CellProps =
  | {
      type?: "text" | "number" | "date";
      value: string | number;
      onChange: (v: string | number) => void;
      checked?: never;
      onCheck?: never;
      options?: never;
      width?: string;
      placeholder?: string;
    }
  | {
      type: "select";
      value: string;
      onChange: (v: string) => void;
      options: string[];
      checked?: never;
      onCheck?: never;
      width?: string;
      placeholder?: string;
    }
  | {
      type: "checkbox";
      checked: boolean;
      onCheck: () => void;
      value?: never;
      onChange?: never;
      options?: never;
      width?: string;
      placeholder?: never;
    }
  | {
      type: "rating";
      value: number;
      onChange: (v: number) => void;
      checked?: never;
      onCheck?: never;
      options?: never;
      width?: string;
      placeholder?: never;
    };

const base =
  "border border-gray-200 px-2 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white";

export function Cell(props: CellProps) {
  if (props.type === "checkbox") {
    return (
      <td
        className="border border-gray-200 px-2 py-1.5 text-center"
        style={{ width: props.width }}
      >
        <input
          type="checkbox"
          checked={props.checked}
          onChange={props.onCheck}
          className="w-4 h-4 accent-blue-600"
        />
      </td>
    );
  }
  if (props.type === "rating") {
    return (
      <td
        className="border border-gray-200 px-2 py-1.5 text-center"
        style={{ width: props.width }}
      >
        <div className="flex gap-0.5 justify-center">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              onClick={() => props.onChange(s)}
              className={`text-lg leading-none ${s <= props.value ? "text-yellow-400" : "text-gray-300"}`}
            >
              &#9733;
            </button>
          ))}
        </div>
      </td>
    );
  }
  if (props.type === "select") {
    return (
      <td style={{ width: props.width }}>
        <select
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          className={base + " w-full"}
        >
          {props.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </td>
    );
  }

  const inputType =
    props.type === "number" ? "number" : props.type === "date" ? "date" : "text";

  return (
    <td style={{ width: props.width }}>
      <input
        type={inputType}
        value={props.value}
        placeholder={props.placeholder || ""}
        onChange={(e) =>
          props.onChange(
            props.type === "number" ? parseFloat(e.target.value) || 0 : e.target.value
          )
        }
        className={base + " w-full"}
      />
    </td>
  );
}

/* ── Table wrapper ── */

export function TableWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="w-full border-collapse">{children}</table>
    </div>
  );
}

/* ── Table header ── */

export function TH({ children }: { children: ReactNode }) {
  return (
    <th className="bg-gray-50 border border-gray-200 px-2 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide whitespace-nowrap">
      {children}
    </th>
  );
}

/* ── Add / Delete buttons ── */

export function AddBtn({ onClick, label }: { onClick: () => void; label?: string }) {
  return (
    <button
      onClick={onClick}
      className="mt-3 px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
    >
      + {label || "Add Row"}
    </button>
  );
}

export function DelBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-red-400 hover:text-red-600 text-lg leading-none"
      title="Delete row"
    >
      &times;
    </button>
  );
}
