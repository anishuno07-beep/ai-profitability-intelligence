import { describe, expect, it } from "vitest";
import { buildProfitabilityInsights } from "./insights";
import type { UsageRecord } from "./types";

const records: UsageRecord[] = [
  {
    id: "1", date: "2026-12-01", customerId: "A", customerName: "Alpha Agency",
    model: "Model X", inputTokens: 100, outputTokens: 50, aiCost: 12, revenue: 10, requests: 1,
  },
  {
    id: "2", date: "2026-12-02", customerId: "B", customerName: "Beta Studio",
    model: "Model X", inputTokens: 100, outputTokens: 50, aiCost: 9, revenue: 10, requests: 1,
  },
  {
    id: "3", date: "2026-12-02", customerId: "C", customerName: "Gamma Labs",
    model: "Model Y", inputTokens: 100, outputTokens: 50, aiCost: 2, revenue: 0, requests: 1,
  },
];

describe("buildProfitabilityInsights", () => {
  it("returns no observations for an empty dataset", () => {
    expect(buildProfitabilityInsights([])).toEqual([]);
  });

  it("flags overall losses, loss-making customers, no-revenue customers and low margins", () => {
    const insights = buildProfitabilityInsights(records);
    const ids = insights.map((item) => item.id);
    expect(ids).toContain("overall-loss");
    expect(ids).toContain("customer-loss-A");
    expect(ids).toContain("customer-low-margin-B");
    expect(ids).toContain("customer-no-revenue-C");
  });

  it("does not flag a zero-cost customer as having AI cost but no revenue", () => {
    const zeroCostRecord: UsageRecord = {
      id: "zero", date: "2026-12-03", customerId: "ZERO", customerName: "Zero Cost",
      model: "Model Z", inputTokens: 0, outputTokens: 0, aiCost: 0, revenue: 0, requests: 1,
    };
    const insights = buildProfitabilityInsights([zeroCostRecord]);
    expect(insights.some((item) => item.id === "customer-no-revenue-ZERO")).toBe(false);
  });

  it("identifies a model responsible for at least half of recorded AI cost", () => {
    const insights = buildProfitabilityInsights(records);
    expect(insights.some((item) => item.id === "model-cost-concentration-Model X")).toBe(true);
  });

  it("sorts higher-priority observations before informational observations", () => {
    const insights = buildProfitabilityInsights(records);
    const priorities = insights.map((item) => ({ high: 0, medium: 1, info: 2 }[item.severity]));
    expect(priorities).toEqual([...priorities].sort((a, b) => a - b));
  });
});
