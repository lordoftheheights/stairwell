# Workflow Name

**Maturity:** `experimental` | `field-tested` | `production`  
**Owner:** `@lordoftheheights`

## Purpose

One-paragraph summary of the operational problem this workflow solves and its intended outcome.

## Triggers & Inputs

- **When to run:** Describe triggering conditions.
- **Inputs required:** List expected parameters, paths, or artifacts.

## Prerequisites

- List required CLIs, runtimes, credentials, or skills.

## Ordered Steps

1. **Inspect / Preflight** — Read-only checks to validate inputs and prerequisites.
2. **Execute Core Action** — Primary operational sequence (prefer idempotent, non-destructive steps).
3. **Verify** — Concrete post-run checks confirming success.

## Failure Handling & Rollback

- How to detect partial failure and restore clean state without data loss.

## Known Limitations

- Document edge cases, out-of-scope scenarios, and environment assumptions.
