import type { ProfitStatus, UsageRecord } from "./types";

/** Margin (%) below which a profitable customer is flagged as "Low margin". */
export const LOW_MARGIN_THRESHOLD = 20;

/** Remove floating point noise (6 dp is far below any currency's precision). */
export const round = (n: number): number => Math.round(n * 1e6) / 1e6;

/** Profit = Revenue - AI Cost */
export function calcProfit(revenue: number, cost: number): number {
  return round(revenue - cost);
}

/** Profit margin = (Profit / Revenue) × 100, only when revenue > 0. Otherwise null. */
export function calcMargin(profit: number, revenue: number): number | null {
  return revenue > 0 ? (profit / revenue) * 100 : null;
}

export function calcStatus(revenue: number, cost: number): ProfitStatus {
  if (revenue <= 0) return "no-revenue";
  const profit = calcProfit(revenue, cost);
  if (profit < 0) return "loss";
  const margin = calcMargin(profit, revenue) ?? 0;
  return margin < LOW_MARGIN_THRESHOLD ? "low-margin" : "profitable";
}

export interface Totals {
  cost: number;
  revenue: number;
  profit: number;
  margin: number | null;
}

export function totalsOf(records: UsageRecord[]): Totals {
  let cost = 0;
  let revenue = 0;
  for (const r of records) {
    cost += r.aiCost;
    revenue += r.revenue;
  }
  cost = round(cost);
  revenue = round(revenue);
  const profit = calcProfit(revenue, cost);
  return { cost, revenue, profit, margin: calcMargin(profit, revenue) };
}

export interface MonthRow {
  /** YYYY-MM */
  month: string;
  label: string;
  cost: number;
  revenue: number;
  profit: number;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function monthLabel(month: string): string {
  const [y, m] = month.split("-");
  const idx = Number(m) - 1;
  return `${MONTHS[idx] ?? m} ${y.slice(2)}`;
}

export function byMonth(records: UsageRecord[]): MonthRow[] {
  const map = new Map<string, { cost: number; revenue: number }>();
  for (const r of records) {
    const key = r.date.slice(0, 7);
    const cur = map.get(key) ?? { cost: 0, revenue: 0 };
    cur.cost += r.aiCost;
    cur.revenue += r.revenue;
    map.set(key, cur);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({
      month,
      label: monthLabel(month),
      cost: round(v.cost),
      revenue: round(v.revenue),
      profit: calcProfit(v.revenue, v.cost),
    }));
}

export interface CustomerRow extends Totals {
  customerId: string;
  customerName: string;
  status: ProfitStatus;
}

export function byCustomer(records: UsageRecord[]): CustomerRow[] {
  const map = new Map<
    string,
    { name: string; lastDate: string; cost: number; revenue: number }
  >();
  for (const r of records) {
    const cur = map.get(r.customerId) ?? {
      name: r.customerName,
      lastDate: r.date,
      cost: 0,
      revenue: 0,
    };
    // Use the most recently dated name for the customer.
    if (r.date >= cur.lastDate) {
      cur.name = r.customerName;
      cur.lastDate = r.date;
    }
    cur.cost += r.aiCost;
    cur.revenue += r.revenue;
    map.set(r.customerId, cur);
  }
  return [...map.entries()].map(([customerId, v]) => {
    const cost = round(v.cost);
    const revenue = round(v.revenue);
    const profit = calcProfit(revenue, cost);
    return {
      customerId,
      customerName: v.name,
      cost,
      revenue,
      profit,
      margin: calcMargin(profit, revenue),
      status: calcStatus(revenue, cost),
    };
  });
}

export interface ModelRow {
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  /** Share of total AI cost, 0-100. */
  share: number;
  /** Cost per 1M total tokens, or null when there are no tokens. */
  costPerMillionTokens: number | null;
}

export function byModel(records: UsageRecord[]): ModelRow[] {
  const map = new Map<
    string,
    { requests: number; input: number; output: number; cost: number }
  >();
  let totalCost = 0;
  for (const r of records) {
    const cur = map.get(r.model) ?? { requests: 0, input: 0, output: 0, cost: 0 };
    cur.requests += r.requests;
    cur.input += r.inputTokens;
    cur.output += r.outputTokens;
    cur.cost += r.aiCost;
    totalCost += r.aiCost;
    map.set(r.model, cur);
  }
  return [...map.entries()].map(([model, v]) => {
    const tokens = v.input + v.output;
    return {
      model,
      requests: v.requests,
      inputTokens: v.input,
      outputTokens: v.output,
      cost: round(v.cost),
      share: totalCost > 0 ? (v.cost / totalCost) * 100 : 0,
      costPerMillionTokens: tokens > 0 ? (v.cost / tokens) * 1_000_000 : null,
    };
  });
}

export function dateRange(records: UsageRecord[]): { from: string; to: string } | null {
  if (records.length === 0) return null;
  let from = records[0].date;
  let to = records[0].date;
  for (const r of records) {
    if (r.date < from) from = r.date;
    if (r.date > to) to = r.date;
  }
  return { from, to };
}
