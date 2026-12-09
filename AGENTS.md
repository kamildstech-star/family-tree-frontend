# Family Tree frontend: agent guide

These instructions apply throughout this repository. Start with [README.md](README.md) and the [chart adapter notes](docs/renderer.md). Read the [backend guide](https://github.com/kamildstech-star/family-tree-backend/blob/main/AGENTS.md) if your change crosses repositories.

## Architecture and contracts

- Use Vue 3, TypeScript, Inertia and the existing Tailwind/UI components. `src/app.ts` is the Vite entry point and resolves pages under `src/pages/`. Preserve the `/build/` asset base and the `src/app.ts` manifest entry.
- This is one same-origin app served by Laravel, not a separate SPA. Laravel owns login, authorization, validation, private photo access and the family graph. Use the existing Inertia/session and CSRF pattern; do not add a second login, bearer tokens, or client-side permission checks as a substitute for server checks.
- Inspect the corresponding Laravel route, Inertia props or JSON response before changing a contract. For a cross-repo change, update both sides and their tests, and note the compatible commits in the handoff.

## UI and family data

- Keep user-facing copy in English, for example **Add Father**, **Add Grandfather**, and **Featured Elders**. Reuse existing components and preserve keyboard operation, visible focus, reduced-motion behavior and mobile layouts.
- Tree, Grid and List must use the same server branch projection. Preserve URL state for authorized deep links: root, scope, depth and selection. Use canonical person IDs; never merge same-name people or infer parentage from a partnership. A chart card is a view of a person, not a new profile.
- Keep Family Chart isolated behind the adapter. Don't mutate incoming props or relationship arrays, and preserve escaping, graph expansion limits, cleanup and the accessible List fallback.
- The source repositories are public, but the app is private. Use fictional fixtures and screenshots only. Never commit real family names, dates, photos, database dumps, secrets or credentials. Don't put private family records in browser storage, analytics or logs; use authorized same-origin URLs for photos.

## Check your changes

Use the Node version in [README.md](README.md). From this repository:

```bash
npm ci
npm test
npm run typecheck
npm run build
```

For a change to a user flow or Laravel contract, run Laravel on port 8000 and `npm run dev` from this checkout, then test at the Laravel URL using fictional data. Use the backend asset build script when verifying a release build. Cover the affected flow on desktop and mobile; for tree changes check that the same branch opens in Tree, Grid and List. Add a focused regression test for a bug. Report which checks passed and what you could not verify. Keep commits focused and don't deploy or change live settings as part of an ordinary code change.
