# Example product review: ErrorLens

**Artifact type:** Product review example using synthetic data  
**Observation window:** 45 fictional days  
**Product area:** Error tracking and checkout reliability

> All records and findings in this review are generated for this portfolio exercise. They are not company results, customer data, or claims about any employer.

## Executive summary

The review focuses on customer impact rather than raw exception volume. The synthetic dataset contains a deliberately elevated concentration of `PaymentError` events on `/checkout` for release `1.9.0`. This is a signal to investigate, not proof that the release caused a regression.

## What the data can tell us

| Metric | Why it matters | Interpretation |
|---|---|---|
| Error events | Shows raw volume | Useful for spotting changes, but not a standalone impact measure |
| Unique affected users | Estimates breadth | More decision-useful than event count alone |
| Events per affected user | Shows repeated failures | High values may indicate retry loops or persistent broken sessions |
| Errors by route and type | Connects failures to journeys | Checkout/payment failures may block revenue |
| Errors by release | Helps identify possible regressions | Compare with adoption and traffic before assigning causality |
| Resolution rate | Shows whether issues are being closed | Segment by severity and age |

## Hypothesis

**Release 1.9.0 may be associated with an increase in checkout payment failures.**

Before recommending a rollback or prioritizing engineering work, I would:

1. Compare payment errors per 1,000 checkout sessions by release. The current dataset has no session denominator, so this rate cannot be calculated.
2. Compare release adoption with error counts to separate increased traffic from a higher failure rate.
3. Segment affected users by platform, geography, and customer plan when those properties are available.
4. Inspect representative stack traces and linked session replays.
5. Check whether errors are new, recurring, or concentrated in one payment-provider response.
6. Compare successful purchases for the same cohort and time window.

## Product recommendation

Add an impact-oriented issue view combining affected users, checkout/session denominator, release, platform, recurrence, conversion impact, issue status, and owner.

Prioritize issues that affect high-intent journeys and increase after a release. Keep raw event volume available for debugging, but do not use it as the only prioritization signal.

## Research questions

- Can an engineer quickly see which user journey was interrupted?
- Is there enough context to reproduce the failure without asking the customer?
- Can teams distinguish a noisy recurring error from a smaller checkout blocker?
- Do users trust automatic grouping, or do they frequently merge and split issues?
- Which missing context most often forces engineers to switch tools?

## Success measures

For an impact-oriented issue view, measure:
- time from issue discovery to first meaningful investigation;
- percentage of high-impact issues with an identified owner;
- time to resolve checkout-blocking issues;
- share of investigations that reach a linked replay or relevant event;
- reduction in repeat investigations caused by missing context.

Establish a baseline before launch. Any improvement claim should use measured before-and-after data, segmented by severity and product area.

## Limitations

This is a portfolio demonstration using generated data, not a real company review. It lacks total sessions, page views, conversion events, and release adoption. It therefore cannot calculate a valid error rate, prove causality, or claim a conversion impact. The correct PM response is to identify those gaps and request the instrumentation needed to answer the question.
