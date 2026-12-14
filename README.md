# AI Profitability Intelligence (MVP)

Understand AI API spend, per-customer cost, revenue and profit.
Next.js 14 · TypeScript · Tailwind CSS · Recharts · Supabase-ready.

> **Data honesty:** the app ships with a workspace clearly labelled **DEMO DATA**
> (deterministic, generated, not real). There are no API integrations and no live
> provider pricing - `ai_cost` is always the value in your CSV.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # calculation + CSV validation tests
npm run typecheck
npm run build
```

## Rules implemented

- **Profit** = Revenue − AI cost
- **Profit margin** = Profit ÷ Revenue × 100, shown as “—” when revenue is 0
- **Status:** Profitable (margin ≥ 20%), Low margin (0–20%), Loss-making (< 0%), No revenue (revenue = 0)

## CSV format

Required columns (any order; common aliases such as `model`, `cost`, `revenue` are accepted):

`date, customer_id, customer_name, ai_model, input_tokens, output_tokens, ai_cost, customer_revenue`

Optional: `requests` (defaults to 1 per row, so “Requests” on the Models page counts rows unless you provide it).

Dates are `YYYY-MM-DD`. Tokens are whole numbers. Money values are plain non-negative numbers
(no `$` or thousands separators). Validation is all-or-nothing and reports row and column.
Limits: 5 MB / 20,000 rows (browser storage limit; lifted once on Supabase).

## Project layout

```
app/                 pages (/, /customers, /models, /import, /settings)
components/ui/       Card, KpiCard, DataTable, StatusBadge, States, DemoBanner…
components/charts/   Recharts wrappers
components/import/   dropzone, validation report, preview
lib/calc.ts          all profit / margin / aggregation logic (unit-tested)
lib/csv.ts           parser + validator + export + sample CSV
lib/demo-data.ts     DEMO DATA generator
lib/repository.ts    persistence interface + localStorage implementation  ← swap for Supabase
lib/workspace-context.tsx  app state, talks only to the repository
supabase/schema.sql  tables, indexes, row-level security
```

## Supabase foundation (Stage 1)

Stage 1 adds cookie-aware Supabase browser/server clients, session-refresh middleware,
public environment validation, and a non-blocking setup notice. It deliberately does
**not** enable authentication, cloud persistence, or route protection yet. The existing
localStorage/demo workspace remains the active data source.

Install dependencies with `npm install`, then copy `.env.example` to `.env.local`
and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-public-publishable-key
```

The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is accepted as a fallback. Never expose a
service-role or secret key in a `NEXT_PUBLIC_` variable or browser code.

Before deployment, refresh and commit `package-lock.json` with the same npm version
used by CI/Vercel, then run `npm test`, `npm run typecheck`, and `npm run build`.
Do not configure production environment variables until the Stage 1 preview build
passes. Authentication, workspace provisioning, RLS hardening, and transactional
imports are later stages and must be reviewed before enabling real customer data.
