# ErrorLens: Product Analytics for Production Errors

A small, runnable observability and product analytics project with Python/SQLite and TypeScript implementations. It uses a fully synthetic dataset to show how a product manager can move from raw exception events to questions about user impact, release quality, and customer experience.

> **Data integrity:** Every event, user, session, release, and error in this project is fictional. The dataset is generated for this portfolio exercise and does not represent PostHog, Sentry, LogRocket, Buildkite, or any real customer environment.

## Why this project exists

Error counts alone do not tell a product team which problems matter. A useful error review should connect technical failures to affected users, important journeys, releases, and product outcomes.

ErrorLens demonstrates five questions:
1. Which releases have the highest error volume and affected-user counts?
2. Which routes and error types affect the most users?
3. Did checkout payment errors change across releases?
4. Are errors increasing over time?
5. How do resolution rates differ by severity?

## What is included

- `data/error_events.csv` — 2,000 synthetic exception events.
- `sql/schema.sql` — a simple event table and indexes.
- `sql/analysis.sql` — reusable SQL for release, route, daily trend, and resolution analysis.
- `src/analyze.py` — loads the CSV into SQLite and prints a small release analysis.
- `typescript/src/` — typed CSV ingestion, release summaries, checkout regression detection, and a command-line report.
- `typescript/test/` — automated tests for the TypeScript analysis.
- `typescript/README.md` — TypeScript setup and usage.
- `tests/test_analyze.py` — tests dataset loading and core queries.
- `docs/product-review.md` — an example product review using the synthetic data.
- `docs/posthog-vs-sentry-teardown.md` — an independent teardown of the two products' error-investigation workflows.

## Run it

Python requires 3.10+; the Python workflow has no external packages or API keys. The TypeScript workflow requires Node.js 20+ and npm.

```bash
python -m src.analyze
python -m unittest discover -s tests -v

npm install
npm run typecheck
npm test
npm run analyze
```

The script creates `errorlens.db` in the project root. The database is generated locally and is not committed.

## Product questions and interpretation

Do not optimize for the largest raw error count alone. Prioritize by a combination of:
- unique users affected;
- importance of the affected journey (for example, checkout vs. settings);
- change relative to the release baseline;
- recurrence and trend;
- severity and whether the issue is resolved.

A high-volume issue affecting one internal test account may be less important than a smaller issue blocking many customers from completing checkout.

## Limitations

This is a portfolio exercise, not a production error-tracking SDK or a full observability platform. It now includes a TypeScript implementation to demonstrate application-level coding as well as the Python/SQLite analysis. It does not capture real application exceptions, process stack traces, or calculate a statistically valid error rate because the dataset does not include total sessions or page views as a denominator. A production version would add exposure events, deployment metadata, issue fingerprints, ownership, and time-to-resolution.

## Next steps

- Add sessions and page-view denominators to calculate error rates.
- Model issue fingerprints separately from individual exception events.
- Add release adoption and conversion events to quantify downstream product impact.
- Build a small dashboard for error volume, affected users, and checkout conversion.
