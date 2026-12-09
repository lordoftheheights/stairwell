# Contributing to STAIRWELL

STAIRWELL is an engineering library for field-tested agentic systems. Contributions should prioritize practical utility, technical clarity, and reproducibility over theoretical examples.

## Starter Templates

- **Agent Skills:** Start from [`templates/skill-template.md`](templates/skill-template.md) and place skills under `skills/<skill-name>/`.
- **Workflows:** Start from [`templates/workflow-template.md`](templates/workflow-template.md) and place workflows under `workflows/`.

## Engineering Checklist

Before opening a pull request or committing a new component, verify:

1. **Purpose & Scope:** Clear description of what problem the component solves and when to trigger it (plus what is explicitly out of scope).
2. **Prerequisites:** Every external CLI, runtime, or library dependency is listed upfront with installation notes.
3. **Cross-Platform Portability:** Avoid unnecessary harness-specific lock-in; keep commands and scripts portable across Linux, macOS, and Windows where feasible.
4. **Verification:** Include concrete validation steps and test against real inputs before publishing.
5. **Honest Maturity & Limitations:** Document known failure modes, experimental status, and boundaries rather than concealing them.
6. **Sanitized Content:** Never commit secrets, personal tokens, or client-identifying paths/data.

## Versioning & Changelog

- Follow semantic versioning (`MAJOR.MINOR.PATCH`) in skill frontmatter (`version:`).
- Record notable additions, breaking changes, and field-tested lessons in [`CHANGELOG.md`](CHANGELOG.md).
