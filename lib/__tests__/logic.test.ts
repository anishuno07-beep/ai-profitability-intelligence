import { describe, expect, it } from "vitest";
import { byCustomer, byModel, byMonth, calcMargin, calcProfit, calcStatus, totalsOf } from "../calc";
import { SAMPLE_CSV, parseCsvText, recordsToCsv, validateCsv } from "../csv";
import { getDemoRecords } from "../demo-data";

const HEADER =
  "date,customer_id,customer_name,ai_model,input_tokens,output_tokens,ai_cost,customer_revenue";

describe("calculation rules", () => {
  it("profit = revenue - cost", () => {
    expect(calcProfit(500, 120.5)).toBe(379.5);
    expect(calcProfit(100, 150)).toBe(-50);
    expect(calcProfit(0.3, 0.1)).toBe(0.2); // no float noise
  });
  it("margin = profit / revenue * 100, only when revenue > 0", () => {
    expect(calcMargin(50, 200)).toBe(25);
    expect(calcMargin(-50, 100)).toBe(-50);
    expect(calcMargin(-10, 0)).toBeNull();
  });
  it("status", () => {
    expect(calcStatus(100, 50)).toBe("profitable");
    expect(calcStatus(100, 90)).toBe("low-margin");
    expect(calcStatus(100, 120)).toBe("loss");
    expect(calcStatus(0, 10)).toBe("no-revenue");
  });
});

describe("csv parsing", () => {
  it("handles quotes, commas, CRLF, BOM and blank lines", () => {
    const rows = parseCsvText('﻿a,b\r\n"x, y","he said ""hi"""\r\n\r\n1,2\r\n');
    expect(rows).toEqual([["a", "b"], ["x, y", 'he said "hi"'], ["1", "2"]]);
  });
  it("throws on an unclosed quote", () => {
    expect(() => parseCsvText('a,b\n"oops,1')).toThrow();
  });
});

describe("csv validation", () => {
  it("accepts the sample csv", () => {
    const r = validateCsv(SAMPLE_CSV);
    expect(r.ok).toBe(true);
    expect(r.records).toHaveLength(8);
    expect(r.records[3].customerName).toBe("Cedar, Inc.");
  });
  it("reports missing columns", () => {
    const r = validateCsv("date,customer_id\n2026-01-01,a");
    expect(r.fatalError).toMatch(/Missing required columns?: customer_name/);
  });
  it("reports empty and header-only files", () => {
    expect(validateCsv("   ").fatalError).toMatch(/empty/i);
    expect(validateCsv(HEADER).fatalError).toMatch(/no data rows/i);
  });
  it("gives row-specific errors and imports nothing", () => {
    const r = validateCsv(
      `${HEADER}\n2026-02-30,c1,A,m,10,5,1,2\n2026-01-01,c1,A,m,abc,5,1,2\n2026-01-01,c1,A,m,10,5,-1,2\n2026-01-01,,A,m,10,5,1,2\n2026-01-01,c1,A,m,10,5,$1,2\n2026-01-01,c1,A,m,10,5,1`,
    );
    expect(r.ok).toBe(false);
    expect(r.records).toHaveLength(0);
    expect(r.errors.map((e) => `${e.row}:${e.column ?? "-"}`)).toEqual([
      "2:date",
      "3:input_tokens",
      "4:ai_cost",
      "5:customer_id",
      "6:ai_cost",
      "7:-",
    ]);
    expect(r.errors[0].message).toContain("2026-02-30");
  });
  it("warns on duplicate rows and conflicting names but still imports", () => {
    const row = "2026-01-01,c1,Acme,m,10,5,1,2";
    const r = validateCsv(`${HEADER}\n${row}\n${row}\n2026-01-02,c1,Acme Inc,m,10,5,1,2`);
    expect(r.ok).toBe(true);
    expect(r.warnings).toHaveLength(2);
  });
  it("accepts header aliases, any column order and optional requests", () => {
    const r = validateCsv(
      "Customer Revenue,Model,Date,Customer ID,Customer Name,Input Tokens,Output Tokens,Cost,Requests\n9,gpt,2026-01-01,c1,A,10,5,2,7",
    );
    expect(r.ok).toBe(true);
    expect(r.records[0]).toMatchObject({ revenue: 9, aiCost: 2, model: "gpt", requests: 7 });
  });
  it("round-trips through export and neutralises formula injection", () => {
    const r = validateCsv(`${HEADER}\n2026-01-01,c1,=SUM(A1),m,10,5,1,2`);
    const csv = recordsToCsv(r.records);
    expect(csv).toContain("'=SUM(A1)");
  });
});

describe("aggregations", () => {
  const { records } = validateCsv(SAMPLE_CSV);
  it("totals", () => {
    const t = totalsOf(records);
    expect(t.cost).toBeCloseTo(1111.95, 6); // 138.5+21.75+310+64.2+156.9+342.6+74.1+3.9
    expect(t.revenue).toBe(2400); // 400+100+250+500+400+250+500+0
    expect(t.profit).toBeCloseTo(1288.05, 6);
    expect(t.margin).toBeCloseTo((1288.05 / 2400) * 100, 6);
  });
  it("by customer flags the loss-maker and zero-revenue customer", () => {
    const c = Object.fromEntries(byCustomer(records).map((x) => [x.customerId, x]));
    expect(c["cus_1002"].status).toBe("loss");
    expect(c["cus_1004"].status).toBe("no-revenue");
    expect(c["cus_1004"].margin).toBeNull();
    expect(c["cus_1003"].status).toBe("profitable");
  });
  it("by month and model sum to the totals", () => {
    const t = totalsOf(records);
    expect(byMonth(records).reduce((s, m) => s + m.cost, 0)).toBeCloseTo(t.cost, 6);
    expect(byModel(records).reduce((s, m) => s + m.cost, 0)).toBeCloseTo(t.cost, 6);
    expect(byModel(records).reduce((s, m) => s + m.share, 0)).toBeCloseTo(100, 6);
  });
});

describe("demo data", () => {
  const demo = getDemoRecords();
  it("is deterministic, valid and not in the future", () => {
    expect(getDemoRecords()).toBe(demo);
    expect(demo.every((r) => r.date <= "2026-12-14")).toBe(true);
    // it must itself pass the importer's validation
    expect(validateCsv(recordsToCsv(demo)).ok).toBe(true);
  });
  it("shows a realistic mix of statuses", () => {
    const statuses = new Set(byCustomer(demo).map((c) => c.status));
    expect(statuses.has("profitable")).toBe(true);
    expect(statuses.has("loss")).toBe(true);
    expect(statuses.has("no-revenue")).toBe(true);
  });
});
