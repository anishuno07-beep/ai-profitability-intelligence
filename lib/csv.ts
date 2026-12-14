import type { UsageRecord } from "./types";

export const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_ROWS = 20_000;

export const REQUIRED_COLUMNS = [
  "date",
  "customer_id",
  "customer_name",
  "ai_model",
  "input_tokens",
  "output_tokens",
  "ai_cost",
  "customer_revenue",
] as const;

export const OPTIONAL_COLUMNS = ["requests"] as const;

type Column = (typeof REQUIRED_COLUMNS)[number] | (typeof OPTIONAL_COLUMNS)[number];

/** Accepted header spellings (after lower-casing and turning spaces/hyphens into "_"). */
const ALIASES: Record<Column, string[]> = {
  date: ["date"],
  customer_id: ["customer_id", "customerid"],
  customer_name: ["customer_name", "customername"],
  ai_model: ["ai_model", "model", "aimodel"],
  input_tokens: ["input_tokens", "prompt_tokens", "inputtokens"],
  output_tokens: ["output_tokens", "completion_tokens", "outputtokens"],
  ai_cost: ["ai_cost", "cost", "aicost"],
  customer_revenue: ["customer_revenue", "revenue", "customerrevenue"],
  requests: ["requests", "request_count"],
};

export interface RowIssue {
  /** 1-based line number in the file (header is line 1). */
  row: number;
  column?: string;
  message: string;
}

export interface CsvValidationResult {
  ok: boolean;
  /** A problem that stops all validation (empty file, missing columns, ...). */
  fatalError?: string;
  errors: RowIssue[];
  warnings: RowIssue[];
  records: UsageRecord[];
  /** Data rows seen (excluding the header and blank lines). */
  totalRows: number;
  errorRowCount: number;
}

/* ------------------------------------------------------------------ parsing */

/** RFC 4180-style CSV parser: quotes, escaped quotes, CRLF, embedded commas/newlines. */
export function parseCsvText(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;

  const endField = () => {
    row.push(field);
    field = "";
  };
  const endRow = () => {
    endField();
    // Skip fully blank lines
    if (!(row.length === 1 && row[0].trim() === "")) rows.push(row);
    row = [];
  };

  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }
    if (c === '"' && field === "") {
      inQuotes = true;
      i++;
    } else if (c === ",") {
      endField();
      i++;
    } else if (c === "\r") {
      endRow();
      i += text[i + 1] === "\n" ? 2 : 1;
    } else if (c === "\n") {
      endRow();
      i++;
    } else {
      field += c;
      i++;
    }
  }
  if (inQuotes) {
    throw new Error("The file has an opening quotation mark (\") that is never closed.");
  }
  if (field !== "" || row.length > 0) endRow();
  return rows;
}

/* --------------------------------------------------------------- validation */

const normalizeHeader = (h: string) => h.trim().toLowerCase().replace(/[\s\-]+/g, "_");

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const INT_RE = /^\d+$/;
const DECIMAL_RE = /^\d+(\.\d+)?$/;

function isRealDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (y < 2000 || y > 2100) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function validateCsv(text: string): CsvValidationResult {
  const empty = (fatalError: string): CsvValidationResult => ({
    ok: false,
    fatalError,
    errors: [],
    warnings: [],
    records: [],
    totalRows: 0,
    errorRowCount: 0,
  });

  if (text.trim() === "") return empty("The file is empty. Add a header row and at least one data row.");

  let rows: string[][];
  try {
    rows = parseCsvText(text);
  } catch (e) {
    return empty(e instanceof Error ? e.message : "The file could not be parsed as CSV.");
  }
  if (rows.length === 0) return empty("The file is empty. Add a header row and at least one data row.");

  // ---- header
  const headerRaw = rows[0].map((h) => h.trim());
  const headerNorm = headerRaw.map(normalizeHeader);
  const colIndex: Partial<Record<Column, number>> = {};
  const claimed = new Set<number>();

  for (const col of [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS] as Column[]) {
    const matches = headerNorm
      .map((h, idx) => (ALIASES[col].includes(h) ? idx : -1))
      .filter((idx) => idx >= 0);
    if (matches.length > 1) {
      return empty(
        `The column "${col}" appears more than once in the header (${matches
          .map((i) => `"${headerRaw[i]}"`)
          .join(", ")}). Keep only one.`,
      );
    }
    if (matches.length === 1) {
      colIndex[col] = matches[0];
      claimed.add(matches[0]);
    }
  }

  const missing = REQUIRED_COLUMNS.filter((c) => colIndex[c] === undefined);
  if (missing.length > 0) {
    return empty(
      `Missing required column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}. ` +
        `Found: ${headerRaw.filter(Boolean).join(", ") || "(no header names)"}. ` +
        `Download the sample CSV to see the expected format.`,
    );
  }

  const dataRows = rows.slice(1);
  if (dataRows.length === 0) {
    return empty("The file has a header row but no data rows.");
  }
  if (dataRows.length > MAX_ROWS) {
    return empty(
      `The file has ${dataRows.length.toLocaleString()} rows. The browser-based MVP supports up to ${MAX_ROWS.toLocaleString()} rows per file. Split the file or connect Supabase for larger volumes.`,
    );
  }

  // ---- rows
  const errors: RowIssue[] = [];
  const warnings: RowIssue[] = [];
  const records: UsageRecord[] = [];
  const badRows = new Set<number>();
  const seen = new Map<string, number>();
  const namesById = new Map<string, string>();
  const warnedNameConflict = new Set<string>();

  // Need the original line number: blank lines are skipped by the parser, so
  // line numbers are "data row position + 1" (header = line 1).
  dataRows.forEach((cells, i) => {
    const line = i + 2;
    const fail = (column: string, message: string) => {
      errors.push({ row: line, column, message: `${message}` });
      badRows.add(line);
    };

    if (cells.length !== headerRaw.length) {
      errors.push({
        row: line,
        message: `Has ${cells.length} column${cells.length === 1 ? "" : "s"} but the header has ${headerRaw.length}. Check for a missing or extra comma, or wrap text containing commas in quotes.`,
      });
      badRows.add(line);
      return;
    }

    const get = (c: Column) => (colIndex[c] === undefined ? "" : cells[colIndex[c] as number].trim());

    const date = get("date");
    const customerId = get("customer_id");
    const customerName = get("customer_name");
    const model = get("ai_model");
    const inputRaw = get("input_tokens");
    const outputRaw = get("output_tokens");
    const costRaw = get("ai_cost");
    const revenueRaw = get("customer_revenue");
    const requestsRaw = get("requests");

    if (!date) fail("date", "date is required (format YYYY-MM-DD).");
    else if (!isRealDate(date))
      fail("date", `date "${date}" is not a valid date. Use YYYY-MM-DD, for example 2026-03-15.`);

    if (!customerId) fail("customer_id", "customer_id is required.");
    if (!customerName) fail("customer_name", "customer_name is required.");
    if (!model) fail("ai_model", "ai_model is required.");

    const intField = (name: string, raw: string): number => {
      if (raw === "") {
        fail(name, `${name} is required.`);
        return NaN;
      }
      if (!INT_RE.test(raw)) {
        fail(name, `${name} must be a whole number with no commas or symbols (got "${raw}").`);
        return NaN;
      }
      const n = Number(raw);
      if (!Number.isSafeInteger(n)) {
        fail(name, `${name} "${raw}" is too large.`);
        return NaN;
      }
      return n;
    };
    const moneyField = (name: string, raw: string): number => {
      if (raw === "") {
        fail(name, `${name} is required (use 0 if there is none).`);
        return NaN;
      }
      if (!DECIMAL_RE.test(raw)) {
        fail(
          name,
          `${name} must be a non-negative number without currency symbols or commas (got "${raw}").`,
        );
        return NaN;
      }
      const n = Number(raw);
      if (!Number.isFinite(n) || n > 1e12) {
        fail(name, `${name} "${raw}" is too large.`);
        return NaN;
      }
      return n;
    };

    const inputTokens = intField("input_tokens", inputRaw);
    const outputTokens = intField("output_tokens", outputRaw);
    const aiCost = moneyField("ai_cost", costRaw);
    const revenue = moneyField("customer_revenue", revenueRaw);

    let requests = 1;
    if (colIndex.requests !== undefined && requestsRaw !== "") {
      requests = intField("requests", requestsRaw);
    }

    if (badRows.has(line)) return;

    // Warnings (row is still importable)
    const dupKey = [date, customerId, model, inputTokens, outputTokens, aiCost, revenue, requests].join("|");
    const first = seen.get(dupKey);
    if (first !== undefined) {
      warnings.push({
        row: line,
        message: `Identical to row ${first}. It will be imported and counted twice - remove it if it is a duplicate.`,
      });
    } else {
      seen.set(dupKey, line);
    }
    const knownName = namesById.get(customerId);
    if (knownName === undefined) namesById.set(customerId, customerName);
    else if (knownName !== customerName && !warnedNameConflict.has(customerId)) {
      warnedNameConflict.add(customerId);
      warnings.push({
        row: line,
        column: "customer_name",
        message: `customer_id "${customerId}" is used with different names ("${knownName}" and "${customerName}"). Rows are grouped by customer_id and the latest name is shown.`,
      });
    }

    records.push({
      id: String(records.length + 1),
      date,
      customerId,
      customerName,
      model,
      inputTokens,
      outputTokens,
      aiCost,
      revenue,
      requests,
    });
  });

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    records: errors.length === 0 ? records : [],
    totalRows: dataRows.length,
    errorRowCount: badRows.size,
  };
}

/* ------------------------------------------------------------------- output */

const CSV_HEADER = [...REQUIRED_COLUMNS, "requests"];

/** Quote a cell and neutralise spreadsheet formula injection (=, +, -, @). */
function csvCell(value: string | number): string {
  let s = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function recordsToCsv(records: UsageRecord[]): string {
  const lines = [CSV_HEADER.join(",")];
  for (const r of records) {
    lines.push(
      [
        r.date,
        r.customerId,
        r.customerName,
        r.model,
        r.inputTokens,
        r.outputTokens,
        r.aiCost,
        r.revenue,
        r.requests,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\n") + "\n";
}

/** Illustrative values only - these are not real usage or real provider pricing. */
export const SAMPLE_CSV = `date,customer_id,customer_name,ai_model,input_tokens,output_tokens,ai_cost,customer_revenue,requests
2026-01-05,cus_1001,Acme Support,model-large,12500000,4200000,138.50,400.00,9200
2026-01-05,cus_1001,Acme Support,model-small,30000000,9000000,21.75,100.00,41000
2026-01-12,cus_1002,Bluebird Legal,model-large,28000000,9500000,310.00,250.00,18400
2026-01-20,cus_1003,"Cedar, Inc.",model-medium,9000000,3000000,64.20,500.00,7600
2026-02-03,cus_1001,Acme Support,model-large,14100000,4800000,156.90,400.00,10400
2026-02-10,cus_1002,Bluebird Legal,model-large,31000000,10400000,342.60,250.00,20100
2026-02-18,cus_1003,"Cedar, Inc.",model-medium,10500000,3600000,74.10,500.00,8800
2026-02-25,cus_1004,Dune Labs,model-small,5000000,1500000,3.90,0.00,6100
`;
