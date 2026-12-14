import type { UsageRecord } from "./types";

/**
 * DEMO DATA - generated deterministically for demonstration only.
 * Nothing here comes from a real provider, customer or API. The per-token
 * rates below are illustrative numbers used only to make the demo's "AI cost"
 * column plausible; the real product uses the cost value supplied in your CSV.
 */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface DemoModel {
  name: string;
  /** illustrative cost per 1M input tokens */
  inRate: number;
  /** illustrative cost per 1M output tokens */
  outRate: number;
  tokensPerRequest: number;
}

const MODELS: Record<string, DemoModel> = {
  "gpt-4o": { name: "gpt-4o", inRate: 2.5, outRate: 10, tokensPerRequest: 2400 },
  "gpt-4o-mini": { name: "gpt-4o-mini", inRate: 0.15, outRate: 0.6, tokensPerRequest: 1800 },
  "claude-sonnet": { name: "claude-sonnet", inRate: 3, outRate: 15, tokensPerRequest: 2800 },
  "claude-haiku": { name: "claude-haiku", inRate: 0.8, outRate: 4, tokensPerRequest: 1500 },
  "gemini-flash": { name: "gemini-flash", inRate: 0.1, outRate: 0.4, tokensPerRequest: 1600 },
};

interface DemoCustomer {
  id: string;
  name: string;
  /** monthly revenue across all of the customer's rows */
  monthlyRevenue: number;
  /** millions of input tokens per month, per model row */
  baseInputM: number;
  models: string[];
}

const CUSTOMERS: DemoCustomer[] = [
  { id: "demo_cus_001", name: "Northwind Legal AI", monthlyRevenue: 4200, baseInputM: 150, models: ["claude-sonnet", "gpt-4o-mini"] },
  { id: "demo_cus_002", name: "Helix Support Co", monthlyRevenue: 3100, baseInputM: 260, models: ["gpt-4o-mini", "claude-haiku"] },
  { id: "demo_cus_003", name: "Lumen Analytics", monthlyRevenue: 2600, baseInputM: 120, models: ["gpt-4o", "gemini-flash"] },
  { id: "demo_cus_004", name: "Orbit CRM", monthlyRevenue: 1800, baseInputM: 110, models: ["gpt-4o", "claude-haiku"] },
  { id: "demo_cus_005", name: "Pixel Studio", monthlyRevenue: 900, baseInputM: 190, models: ["claude-sonnet", "gpt-4o"] },
  { id: "demo_cus_006", name: "Atlas Logistics", monthlyRevenue: 5200, baseInputM: 170, models: ["gpt-4o", "claude-sonnet"] },
  { id: "demo_cus_007", name: "Kite Education", monthlyRevenue: 450, baseInputM: 150, models: ["claude-sonnet", "claude-haiku"] },
  { id: "demo_cus_008", name: "Fern Health", monthlyRevenue: 3600, baseInputM: 70, models: ["claude-sonnet", "gemini-flash"] },
  { id: "demo_cus_009", name: "Free Trial Inc", monthlyRevenue: 0, baseInputM: 40, models: ["gpt-4o-mini", "gemini-flash"] },
];

const MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
/** Demo data stops at 13 Dec 2026 so no record is dated in the future. */
const LAST_MONTH_MAX_DAY = 13;

const r2 = (n: number) => Math.round(n * 100) / 100;

let cache: UsageRecord[] | null = null;

export function getDemoRecords(): UsageRecord[] {
  if (cache) return cache;
  const rand = mulberry32(20261214);
  const out: UsageRecord[] = [];
  let n = 0;

  CUSTOMERS.forEach((c) => {
    MONTHS.forEach((month, mi) => {
      const growth = 1 + mi * 0.07;
      const revenueGrowth = 1 + mi * 0.03;
      c.models.forEach((modelKey) => {
        const m = MODELS[modelKey];
        const maxDay = mi === MONTHS.length - 1 ? LAST_MONTH_MAX_DAY : 27;
        const day = 1 + Math.floor(rand() * maxDay);
        const inputTokens = Math.round(c.baseInputM * growth * (0.8 + rand() * 0.4)) * 1_000_000;
        const outputTokens = Math.round(inputTokens * (0.28 + rand() * 0.1));
        const aiCost = r2((inputTokens / 1e6) * m.inRate + (outputTokens / 1e6) * m.outRate);
        const requests = Math.round((inputTokens + outputTokens) / m.tokensPerRequest);
        const revenue = r2((c.monthlyRevenue * revenueGrowth) / c.models.length);
        n += 1;
        out.push({
          id: `demo-${n}`,
          date: `${month}-${String(day).padStart(2, "0")}`,
          customerId: c.id,
          customerName: c.name,
          model: m.name,
          inputTokens,
          outputTokens,
          aiCost,
          revenue,
          requests,
        });
      });
    });
  });

  out.sort((a, b) => a.date.localeCompare(b.date));
  cache = out;
  return out;
}
