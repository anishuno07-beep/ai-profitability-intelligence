# Buyer Demo Kit

This guide is for showing AI Profitability Intelligence to a prospective buyer. It describes the current early-stage MVP accurately.

## Demo safety

- Use a dedicated demo/test account, not your personal workspace.
- Use only the synthetic CSV in `sample-data/buyer-demo-usage.csv`.
- The CSV contains fictional customers and illustrative figures. It is not customer activity, revenue, a testimonial, or evidence of traction.
- Do not share passwords, Supabase keys, Vercel tokens, GitHub tokens, personal inbox access, or production database access with a prospect.
- Do not import this sample file into a workspace containing personal or real business data.
- Before a live demo, sign in to the dedicated demo account and verify the workspace contains only synthetic demo data.

## Suggested 7-minute walkthrough

1. **Dashboard (1 minute):** Explain that the dashboard summarizes imported customer revenue, AI cost, gross profit, and margin. Point out that figures come from the CSV supplied by the operator.
2. **Customers (1 minute):** Open customer profitability and show how customer-level revenue and AI cost can reveal profitable and unprofitable accounts.
3. **Models (1 minute):** Show the model breakdown and explain that the model names and usage figures are imported records, not live provider telemetry.
4. **Insights (1 minute):** Demonstrate the explainable rules for loss-making customers, cost without revenue, low margins, and model-spend concentration. Explain that these are rule-based observations, not AI-generated predictions.
5. **Reports (1 minute):** Show monthly and customer-wise financial tables. Demonstrate CSV export and browser print-to-PDF.
6. **Import (1 minute):** Explain the required CSV columns and the replace/append workflow. If you demonstrate an import, use only the supplied synthetic CSV in the dedicated demo account.
7. **Settings and close (1 minute):** Show workspace/currency settings. Clarify that currency selection changes display formatting only; it does not convert imported amounts.

## Claims you can make

- The MVP supports email/password authentication through Supabase.
- It stores each signed-in user's workspace data in Supabase with Row Level Security policies.
- It supports CSV-based usage and revenue imports, dashboard analytics, customer/model views, explainable insights, and financial reports.
- It supports CSV exports and browser-based print-to-PDF.

## Claims you must not make

- Do not claim paying customers, recurring revenue, active usage, retention, or commercial traction unless independently documented.
- Do not claim direct OpenAI, Anthropic, Google, or other provider integrations. The current product relies on imported CSV data.
- Do not claim live provider pricing, invoice reconciliation, tax accounting, forecasts, or predictive AI insights.
- Do not claim multi-user teams, role-based access, subscription billing, or paid-plan enforcement.
- Do not call the product independently security-audited or penetration-tested.
- Do not present synthetic sample values as real customer financial results.

## Before sharing screenshots

- Use the dedicated demo account and synthetic data only.
- Remove browser tabs, bookmarks, email addresses, account identifiers, and notifications from the capture.
- Check that no real customer names, imported files, or personal information are visible.
- Add a caption such as: "Illustrative demo using fictional sample data; not actual customer results."
- Capture Dashboard, Customers, Models, Insights, Reports, and Import screens only after verifying each screen.

## Buyer handover boundaries

A sale would require a separately planned transfer of assets and ownership. Do not send a prospect account credentials or secret keys. Inventory the repository, domain, hosting, Supabase project, third-party subscriptions, and any assets that can legally be transferred. Confirm transferability and account-provider requirements before promising that an asset is included. Have a parent/guardian handle platform eligibility, agreements, and payment arrangements.

## Current known limitations

- No direct AI-provider usage/billing integrations.
- No automatic provider price catalogue or invoice reconciliation.
- No team seats, invitations, or organization roles.
- No subscription billing or paid-plan enforcement.
- No scheduled reports or email alerts.
- Analytics are based on imported records; large-scale aggregation may need future database-side work.
- No independent security audit or external penetration test has been completed.

Last updated: 2026-12-18.
