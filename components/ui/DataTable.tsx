"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cx } from "./primitives";

export interface Column<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
  /** Provide to make the column sortable. */
  sortValue?: (row: T) => number | string;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  defaultSort?: { key: string; dir: "asc" | "desc" };
  /** Optional footer row (e.g. totals) aligned to the columns. */
  footer?: ReactNode;
  emptyMessage?: string;
}

/**
 * Sortable table on ≥ md screens; on phones each row becomes a stacked card
 * (first column is the title, remaining columns are label/value pairs).
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  defaultSort,
  footer,
  emptyMessage = "Nothing to show.",
}: Props<T>) {
  const [sort, setSort] = useState(defaultSort ?? null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const get = col.sortValue;
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = get(a);
      const bv = get(b);
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [rows, columns, sort]);

  const toggle = (key: string) =>
    setSort((cur) =>
      cur?.key === key ? { key, dir: cur.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" },
    );

  if (rows.length === 0) {
    return <p className="px-5 py-10 text-center text-sm text-stone-500">{emptyMessage}</p>;
  }

  const [first, ...rest] = columns;

  return (
    <>
      {/* Desktop / tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={
                      active ? (sort?.dir === "asc" ? "ascending" : "descending") : undefined
                    }
                    className={cx(
                      "whitespace-nowrap px-4 py-3 font-medium first:pl-5 last:pr-5",
                      c.align === "right" ? "text-right" : "text-left",
                    )}
                  >
                    {c.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggle(c.key)}
                        className={cx(
                          "inline-flex items-center gap-1 uppercase tracking-wide hover:text-stone-900",
                          active && "text-stone-900",
                        )}
                      >
                        {c.header}
                        {active ? (
                          sort?.dir === "asc" ? (
                            <ArrowUp className="h-3 w-3" aria-hidden />
                          ) : (
                            <ArrowDown className="h-3 w-3" aria-hidden />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-stone-300" aria-hidden />
                        )}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {sorted.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-stone-50/70">
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cx(
                      "px-4 py-3 first:pl-5 last:pr-5",
                      c.align === "right" ? "text-right tabular" : "text-left",
                    )}
                  >
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {footer && <tfoot className="border-t border-stone-200 bg-stone-50/70">{footer}</tfoot>}
        </table>
      </div>

      {/* Mobile */}
      <ul className="divide-y divide-stone-100 md:hidden">
        {sorted.map((row) => (
          <li key={rowKey(row)} className="px-4 py-3.5">
            <div className="mb-2 font-medium text-stone-900">{first.render(row)}</div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {rest.map((c) => (
                <div key={c.key} className="min-w-0">
                  <dt className="text-xs text-stone-500">{c.header}</dt>
                  <dd className="tabular truncate">{c.render(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
