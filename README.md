# Family Tree frontend

Vue 3 + Inertia 3 + TypeScript interface for the private Family Tree application.
The companion [Laravel backend](https://github.com/kamildstech-star/family-tree-backend) supplies authentication, authorization, MySQL persistence, and private photos. This frontend isn't deployed as a separate authenticated SPA.

## Local development without a build

Use Node 22.13+ within the 22.x series or Node 24+. Clone the frontend and backend into sibling directories. Configure the backend using its README and keep Laravel running at `http://127.0.0.1:8000`. From this frontend checkout, run:

```bash
npm ci
npm run dev
```

Open [Laravel at 127.0.0.1:8000](http://127.0.0.1:8000), not port 5173. Vite serves the modules on port 5173 and registers them with Laravel through the ignored `public/hot` file. Changes to Vue files update the page without creating a production build. No frontend `.env` is required. If the backend is not a sibling named `family-tree-backend`, set the shell variable `FT_BACKEND_DIR` to its path before starting Vite (in PowerShell: `$env:FT_BACKEND_DIR = 'C:\path\to\backend'`). Stop Vite before using built assets; if Vite was forcibly closed and left a stale `public/hot`, remove that local file while Vite is stopped.

## Testing and release builds

```bash
npm test
npm run typecheck
npm run build
```

The release build writes `dist/` with a `manifest.json` entry for `src/app.ts` and public URL base `/build/`. Install it with the backend release instructions. Neither development nor builds need real family records.

## Interface

- English login and recovery, role-aware sidebar, dashboard and Featured Elders directory.
- Member editing, partial dates, private photo staging/attachment, guided parent/child/grandfather/spouse/sibling creation, link editing, and archive/restore.
- One branch contract for Family Chart, Grid, and List. The selected root, scope, depth and context are addressable in the URL.
- Administrator views for featured elders, accounts, audit history and family settings. All authorization and genealogy rules still run on Laravel.

## Renderer

The `family-chart` 0.9.0 adapter passes copied relationship arrays to the library and uses the canonical member ID only to select the Laravel-backed profile. The chart can omit non-spouse co-parent or overlapping context cards in a layout; Grid/List and the selected-person connections show the bounded server projection without inventing edges. The chart uses a neutral visual treatment for unknown gender, refuses excessive/cyclic path expansion before layout, exposes Tree/Grid/List controls, and retains ordinary text/keyboard navigation outside the chart.

No browser test credentials or private data belong in this repository. See [renderer notes](docs/renderer.md) for limitations and the local checks.

## Browser regressions

With Composer dependencies installed in the sibling backend checkout, first stop the local Laravel and Vite servers. In the frontend checkout run:

```bash
npm ci --include=dev
npx playwright install chromium
npm run test:browser
```

The test starts both local servers on ports 8000 and 5173, uses a temporary SQLite database with fictional records, and stops them afterward. PHP needs SQLite for this test. It does not use your local family database, change either `.env`, or create a release build. The backend MySQL suite separately checks database locking.
