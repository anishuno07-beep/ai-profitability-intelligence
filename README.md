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

## Connect Supabase

The UI only talks to the `DataRepository` interface in `lib/repository.ts`.
Connecting Supabase means adding one implementation - no page changes.

1. **Create a project** at supabase.com → New project.
2. **Create the tables:** SQL Editor → paste `supabase/schema.sql` → Run.
3. **Enable Auth:** Authentication → Providers → enable Email (and/or Google).
   Add `http://localhost:3000` and your production URL under Authentication → URL Configuration.
4. **Keys:** Project Settings → API. Copy the Project URL and the `anon` public key into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
   Never put the `service_role` key in the frontend. Row Level Security (already in the schema)
   is what keeps each user to their own workspace.
5. `npm install @supabase/supabase-js`
6. **Add `lib/supabase-repository.ts`** (sketch):
   ```ts
   import { createClient } from "@supabase/supabase-js";
   import type { DataRepository } from "./repository";
   import type { StoredWorkspace, UsageRecord } from "./types";

   const supabase = createClient(
     process.env.NEXT_PUBLIC_SUPABASE_URL!,
     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
   );

   export const supabaseRepository: DataRepository = {
     async loadWorkspace() {
       const { data: ws } = await supabase.from("workspaces").select("id").limit(1).maybeSingle();
       if (!ws) return null;
       // page through results: Supabase returns max 1000 rows per request
       const records: UsageRecord[] = [];
       for (let from = 0; ; from += 1000) {
         const { data, error } = await supabase
           .from("usage_records").select("*").eq("workspace_id", ws.id)
           .order("usage_date").range(from, from + 999);
         if (error) throw new Error(error.message);
         records.push(...data.map((r) => ({
           id: String(r.id), date: r.usage_date, customerId: r.customer_id,
           customerName: r.customer_name, model: r.ai_model,
           inputTokens: Number(r.input_tokens), outputTokens: Number(r.output_tokens),
           aiCost: Number(r.ai_cost), revenue: Number(r.revenue), requests: Number(r.requests),
         })));
         if (data.length < 1000) break;
       }
       return { source: records.length ? "imported" : "empty", records } as StoredWorkspace;
     },
     // saveWorkspace: insert an `imports` row, then batch-insert usage_records (500 rows per request)
     // loadSettings / saveSettings: read/write `workspaces` (name, currency) and `profiles`
     async saveWorkspace() { /* … */ },
     async loadSettings() { return null; },
     async saveSettings() { /* … */ },
   };
   ```
7. **Use it:** in `app/layout.tsx` pass it to the provider:
   `<WorkspaceProvider repository={supabaseRepository}>`.
8. **Add a sign-in page** (Supabase Auth UI or `supabase.auth.signInWithOtp`) and redirect
   unauthenticated users to it. Remove the `demo` default or keep it for signed-out visitors.

Once volumes grow, move the aggregations (`byMonth`, `byCustomer`, `byModel`) into SQL views or
RPC functions so the browser doesn't download every row.

## Deploy to Vercel

1. Push the project to GitHub.
2. vercel.com → Add New → Project → import the repo. Framework preset is detected as Next.js.
3. Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables (not needed for the demo-only MVP).
4. Deploy. Add the resulting `https://….vercel.app` URL to Supabase → Authentication → URL Configuration.
5. Optional: add your custom domain in Vercel → Settings → Domains.

Any Node host works too: `npm run build && npm start`.

## Known MVP limits

- Data and settings live in the browser (`localStorage`) - per device, not shared, ~5 MB.
- No authentication, teams or billing.
- Currency changes formatting only; values are never converted.
- Requests default to 1 per row unless the CSV provides a `requests` column.
