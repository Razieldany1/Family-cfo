# FAMILY CFO 4.0 Universal — release candidate stabilization

Production remains unchanged; do not merge or deploy without explicit approval.

## Scope
Configurable accounts, household, income rules, financial calendar, virtual earmarks, budget analysis, forecasts, net worth, emergency planning, stress tests, capital and pension simulations, encrypted exports, compact dashboard and rapid transaction entry/history.

## Compatibility and privacy
IndexedDB schema 2 retained; additive universal profile. No cloud synchronization. Local database and plain JSON/CSV are not encrypted. Encrypted export uses AES-GCM and PBKDF2; forgotten passwords cannot be recovered. Financial projections are estimates, not advice. No real financial data in future fixtures.

## Final candidate gates
- Verify final candidate with npm run verify and isolated HTTPS staging.
- UI5 Android acceptance recorded; after stabilization verify fund edits in both directions, privacy, and transaction totals.
- Export production backup locally; import only on isolated candidate origin. Compare account IDs, balances to cent, transaction counts, dates, deadlines, categories and financial cycle. Do not send real backups to repository or CI.
- Verify encrypted export, wrong password rejection, restore and rollback; restart and compare balances.
- Verify offline reload after service worker installation; reconnect and check version.
- History privacy review is a separate release blocker: historical commits may contain personal financial examples. A sanitized current tree is not historical erasure. Assess remediation and cached copies with repository owner before publishing. Do not rewrite shared history or change repository visibility without separate authorization.
- Explicit approval before merge/deploy. Retain pre-upgrade backup.

## Limitations
Automated tests do not certify Android UI or browser persistence. Legacy grouped allocations have explicit mapping; arbitrary custom goals use the account goals in custom-income mode. The calendar of estimated expenses/allocations uses calendar dates and the financial view groups by configured cycle; estimates are not commitments. No automatic bank connection, FX conversion or tax certification.
