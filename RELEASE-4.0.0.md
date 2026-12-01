# FAMILY CFO 4.0 Universal — RC1

Candidate only. Production remains unchanged until explicit approval.

## Scope
Configurable accounts, household, income rules, financial calendar, virtual earmarks, budget analysis, forecasts, net worth, emergency planning, stress tests, capital and pension simulations, encrypted exports.

## Compatibility and privacy
IndexedDB schema 2 retained; additive universal profile. No cloud synchronization. Local database and plain JSON/CSV are not encrypted. Encrypted export uses AES-GCM and PBKDF2; forgotten passwords cannot be recovered. Financial projections are estimates, not advice.

## Release gates
- npm run verify passes at final candidate commit.
- Review remaining fixed legacy assumptions and public repository history for personal information.
- Serve candidate on a separate HTTPS origin, never on production origin for testing.
- Fresh Android install: arbitrary account name, add accounts and household, income and expenses, transfer and cash withdrawal, category analysis, goals and forecasts.
- Export production backup locally; import only on isolated candidate origin. Compare account IDs, balances to cent, transaction counts, dates, deadlines, categories and financial cycle.
- Verify encrypted export, wrong password rejection, restore and rollback; restart and compare balances.
- Verify offline reload after service worker installation, then reconnect and check version.
- Check privacy masking and mobile navigation; no real financial data in repository, CI or screenshots.
- Record failures and repeat after fixes. Explicit approval before merge/deploy. Retain pre-upgrade backup.

## Limitations
Automated tests do not certify Android UI or browser persistence. Some legacy planning assumptions remain under review. No automatic bank connection, FX conversion or tax certification.
