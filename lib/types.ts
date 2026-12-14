/** One usage record, as imported from CSV (or generated for the demo workspace). */
export interface UsageRecord {
  id: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  customerId: string;
  customerName: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  /** AI cost as supplied in the data (never computed from provider pricing). */
  aiCost: number;
  /** Customer revenue attributed to this record. */
  revenue: number;
  /** Number of API requests. Optional in the CSV; defaults to 1 (one record). */
  requests: number;
}

export type DataSource = "demo" | "imported" | "empty";

export interface StoredWorkspace {
  source: DataSource;
  /** Empty for demo (regenerated deterministically) and for empty workspaces. */
  records: UsageRecord[];
  fileName?: string;
  importedAt?: string;
}

export type CurrencyCode = "USD" | "EUR" | "GBP" | "INR";

export interface Settings {
  profileName: string;
  profileEmail: string;
  workspaceName: string;
  currency: CurrencyCode;
}

export type ProfitStatus = "profitable" | "low-margin" | "loss" | "no-revenue";
