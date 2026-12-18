# AI Profitability Intelligence

AI usage profitability analytics for teams that need to understand customer revenue, AI spend, and gross profit.

**Current product stage:** authenticated single-workspace MVP. The app supports CSV-based analytics and Supabase-backed account storage. It does not yet connect directly to AI providers, calculate live provider prices, offer team seats, or process subscriptions/payments.

## Current features

- Email/password sign-up and sign-in through Supabase Auth.
- Per-account workspace and profile settings.
- CSV validation, preview, replace/append import, and CSV export.
- Dashboard KPIs: AI cost, customer revenue, gross profit, and margin.
- Monthly spend and revenue-vs-cost charts.
- Customer profitability and model analytics.
- Explainable Insights for loss-making customers, low margins, and spending concentration.
- Financial Reports with monthly and customer-wise performance tables, CSV exports, and print-to-PDF.
- USD, EUR, GBP, and INR display formatting. Currency selection does not convert imported amounts.
- Clearly labelled generated demo data.
- Row Level Security on workspaces, profiles, imports, and usage records.

## Data accuracy

The app uses the `ai_cost` and `customer_revenue` values supplied in the imported CSV. It does not fetch provider invoices or infer current token prices. Demo records are generated examples, not real customer usage.

Profit = customer revenue − AI cost.

Profit margin = profit ÷ customer revenue × 100. Margin is undefined when revenue is zero.

## CSV format

Required columns (any order):

`date, customer_id, customer_name, ai_model, input_tokens, output_tokens, ai_cost, customer_revenue`

Optional: `requests` (defaults to 1).

Dates must use `YYYY-MM-DD`. Token and request counts must be whole non-negative numbers. Money values must be plain non-negative decimal numbers without currency symbols or thousands separators.

The current browser upload limit is 5 MB and 20,000 rows per file.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
npm test
npm run lint
npm run typecheck
npm run build
```

Set these public environment variables in `.env.local` and in the hosting provider:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-public-publishable-key
```

The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is accepted as a fallback. Never put a Supabase service-role or secret key in a `NEXT_PUBLIC_` variable or browser code.

## Supabase database setup

For a new Supabase project, run `supabase/schema.sql` in the SQL Editor.

For a project that already has the original schema installed, run:

`supabase/migrations/20261215_workspace_isolation_hardening.sql`

For the atomic **Reset workspace** action, also run:

`supabase/migrations/20261218_atomic_workspace_reset.sql`

The migration:
- Enforces one workspace per authenticated user.
- Enforces that a usage row's import belongs to the same workspace.
- Grants the authenticated role the table and sequence privileges needed by the app.
- Stops with an error if duplicate workspaces already exist; it does not delete or merge them.

Keep Row Level Security enabled. Do not use the service-role key in the browser.

## Verification before real customer data

1. Run the migration successfully in Supabase.
2. Import a small test CSV in Account A and confirm it survives refresh and sign-out/sign-in.
3. Sign in as Account B in a separate browser and confirm it cannot see Account A's records.
4. Import a different test CSV in Account B.
5. Sign back into both accounts and confirm each sees only its own records.
6. Confirm a failed import leaves the previous successful import intact.

Automated tests and a successful deployment do not replace this two-account isolation test.

## Current limitations / next stages

- No direct OpenAI, Anthropic, Google, or other provider billing/usage API integrations.
- No automatic provider price catalogue or invoice reconciliation.
- No multi-user teams, roles, invitations, or organization workspaces.
- No subscription billing or paid-plan enforcement.
- No scheduled reports, email alerts, or external integrations yet.
- Analytics are calculated from imported records in the application; large-scale aggregation should move to database views or RPC functions.
- No independent security audit or external penetration test has been completed; review access controls and deployment configuration before onboarding real businesses.

These features require separate product decisions, provider credentials, and additional security/testing. Do not describe them as available until implemented and verified.
