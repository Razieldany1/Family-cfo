# FAMILY CFO v4 — Universal architecture

## Release requirements
- Fresh installs contain no personal names, institutions, balances, income amounts or family-specific accounts. Optional generic templates require explicit selection.
- Stable opaque IDs identify accounts, people, categories, goals and income rules; labels are editable and never used as business logic keys.
- Account metadata: owner ID, type, currency, liquidity, purpose, status; distinguish actual accounts from virtual earmarks to prevent double counting.
- Household membership is optional and variable; personal and family profiles share the same engine.
- Income rules support configurable dates, recurrence, destination and explicit receipt linkage, including combined salary/bonus receipts without double counting. No employer or year-specific assumptions in the core.
- Financial period start is configurable; preserve existing day 27 on migration. Define month-end clamping for days 29–31 and test boundaries.
- Categories, budgets, goals and pension providers are editable; archived entities retain historical references.
- Locale and currency are configurable. Initially support one accounting currency per profile; do not aggregate mixed currencies without explicit FX conversion.
- Country-specific tax and benefits features are optional, separate from the core, dated and jurisdiction-aware. Italian modules are the initial scope.
- Local-first storage; no mandatory account, telemetry or external financial connection. Explain limits of local storage and backup encryption.

## Migration
Preserve all existing balances, transaction IDs, dates, labels and settings. Map legacy fixed IDs to configurable metadata without rewriting IDs unnecessarily. Preserve legacy December 2026 forecast as a dated rule, not a universal default. Never silently add accounts or change period boundaries for existing profiles.

## Acceptance gates
1. Empty new profile; individual without children; household with three or more members; arbitrary institution names; renamed and archived accounts.
2. No dependency on fixed account IDs or labels in new core; legacy adapters isolated and tested.
3. Migration reconciliation exact to cent, unchanged movement counts and historical reports under unchanged settings.
4. Configurable calendar, combined receipts, no duplicate forecasts, arbitrary goal accounts.
5. Public release review: synthetic fixtures only, inspect repository history for personal data, privacy notice, license, accessibility and offline update tests. No production merge or public launch without approval.

## Scope
One final v4 release, staged internal commits. This document is a specification, not a claim that the features are implemented. Cloud sync, multi-currency FX, and non-Italian tax engines are deferred unless explicitly approved.
