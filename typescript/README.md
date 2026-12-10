# TypeScript analysis

This is a second implementation of the event-analysis workflow, alongside the original Python/SQLite exercise. It demonstrates typed data modelling, CSV ingestion, aggregation, regression detection, a command-line interface, and automated tests.

## Run

Requires Node.js 20+.

```bash
npm install
npm run typecheck
npm test
npm run analyze
```

The CLI reads the repository's synthetic `data/error_events.csv` file. It reports event volume and unique affected users by release, then compares checkout PaymentError counts in the two latest releases.

The regression comparison is a signal for investigation, not proof that a release caused the change. Counts are not error rates because the sample data does not contain total sessions or exposure denominators. All data remains fictional and is clearly labelled as such.
