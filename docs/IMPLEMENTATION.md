# DryWash OS v2 — implementation
Preserve the v1 local server and database shape; extend via additive migrations. No dependency installation for local runtime. Use a separate directory and do not overwrite v1. 
- API: scope all resources server-side; validate relationships, reject deletion of referenced entities, protect admin accounts, persist audit and local demo events. Test negative paths and persistence.
- UI: original logo, responsive shell, theme, keyboard search, generic editable tables, customer details, calendar and operational board; dashboard aggregates current scoped data; demo actions are local only.
- QA: run original and new API tests, browser desktop/mobile smoke and interactions. Next.js wrapper is an optional adapter, not a verified HeadOffice integration.
