import { byCustomer, byModel, totalsOf } from "./calc";
import type { UsageRecord } from "./types";

export type InsightSeverity = "high" | "medium" | "info";
export type InsightCategory = "customer" | "model" | "overall";

export interface ProfitabilityInsight {
  id: string;
  severity: InsightSeverity;
  category: InsightCategory;
  title: string;
  description: string;
  evidence: string;
  href: string;
}

/**
 * Explainable, deterministic observations from imported usage records.
 * These rules do not infer provider pricing or forecast future savings.
 */
export function buildProfitabilityInsights(records: UsageRecord[]): ProfitabilityInsight[] {
  if (records.length === 0) return [];

  const insights: ProfitabilityInsight[] = [];
  const totals = totalsOf(records);
  const customers = byCustomer(records);
  const models = byModel(records);

  if (totals.profit < 0) {
    insights.push({
      id: "overall-loss",
      severity: "high",
      category: "overall",
      title: "Overall AI activity is operating at a loss",
      description: "Across the selected data, AI costs are greater than the customer revenue attributed to them.",
      evidence: `Revenue ${totals.revenue.toFixed(2)}; AI cost ${totals.cost.toFixed(2)}; gross profit ${totals.profit.toFixed(2)}.`,
      href: "/",
    });
  }

  const lossCustomers = customers.filter((customer) => customer.status === "loss");
  for (const customer of lossCustomers) {
    insights.push({
      id: `customer-loss-${customer.customerId}`,
      severity: "high",
      category: "customer",
      title: `${customer.customerName} is loss-making`,
      description: "The AI cost attributed to this customer is higher than its recorded revenue.",
      evidence: `Revenue ${customer.revenue.toFixed(2)}; AI cost ${customer.cost.toFixed(2)}; gross profit ${customer.profit.toFixed(2)}.`,
      href: "/customers",
    });
  }

  // Only flag customers who actually incurred AI cost and have no recorded revenue.
  const noRevenueCustomers = customers.filter(
    (customer) => customer.status === "no-revenue" && customer.cost > 0,
  );
  for (const customer of noRevenueCustomers) {
    insights.push({
      id: `customer-no-revenue-${customer.customerId}`,
      severity: "medium",
      category: "customer",
      title: `${customer.customerName} has AI cost but no recorded revenue`,
      description: "Check whether revenue is missing from the imported data or whether this usage is intentionally unpaid.",
      evidence: `AI cost ${customer.cost.toFixed(2)}; recorded revenue 0.00.`,
      href: "/customers",
    });
  }

  const lowMarginCustomers = customers.filter((customer) => customer.status === "low-margin");
  for (const customer of lowMarginCustomers) {
    insights.push({
      id: `customer-low-margin-${customer.customerId}`,
      severity: "medium",
      category: "customer",
      title: `${customer.customerName} has a low profit margin`,
      description: "This customer's gross margin is below the app's 20% review threshold.",
      evidence: `Gross margin ${customer.margin === null ? "not available" : `${customer.margin.toFixed(1)}%`}; gross profit ${customer.profit.toFixed(2)}.`,
      href: "/customers",
    });
  }

  if (models.length > 1 && totals.cost > 0) {
    const dominantModel = [...models].sort((a, b) => b.cost - a.cost)[0];
    if (dominantModel && dominantModel.share >= 50) {
      insights.push({
        id: `model-cost-concentration-${dominantModel.model}`,
        severity: "info",
        category: "model",
        title: `${dominantModel.model} accounts for most AI spending`,
        description: "At least half of the recorded AI cost is attributed to this model. Review whether the model is appropriate for each workload.",
        evidence: `${dominantModel.share.toFixed(1)}% of total AI cost (${dominantModel.cost.toFixed(2)}).`,
        href: "/models",
      });
    }
  }

  const rank: Record<InsightSeverity, number> = { high: 0, medium: 1, info: 2 };
  return insights.sort((a, b) => rank[a.severity] - rank[b.severity] || a.title.localeCompare(b.title));
}
