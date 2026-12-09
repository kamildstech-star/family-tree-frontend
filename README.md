# Family Tree frontend

Vue 3 + Inertia 3 + TypeScript interface for the private Family Tree application.
The companion [Laravel backend](https://github.com/kamildstech-star/family-tree-backend) supplies authentication, authorization, MySQL persistence, and private photos. This frontend isn't deployed as a separate authenticated SPA.

## Develop and build

Use Node 22.13+ within the 22.x series or Node 24+. The lockfile was tested with Node 24.22.3. Run from this checkout:

```bash
npm ci
npm test
npm run build
```

The build checks Vue/TypeScript before writing `dist/`. It has a `manifest.json` entry for `src/app.ts` and uses the public URL base `/build/`. Stage `dist/` into the Laravel application's `public/build/` using the backend's build instructions, then open the Laravel origin in a normal browser. Both repositories must come from compatible revisions. Neither build nor fixture scripts need real family records.

## Interface

- English login and recovery, role-aware sidebar, dashboard and Featured Elders directory.
- Member editing, partial dates, private photo staging/attachment, guided parent/child/grandfather/spouse/sibling creation, link editing, and archive/restore.
- One branch contract for Family Chart, Grid, and List. The selected root, scope, depth and context are addressable in the URL.
- Administrator views for featured elders, accounts, audit history and family settings. All authorization and genealogy rules still run on Laravel.

## Renderer

The `family-chart` 0.9.0 adapter passes copied relationship arrays to the library and uses the canonical member ID only to select the Laravel-backed profile. The chart can omit non-spouse co-parent or overlapping context cards in a layout; Grid/List and the selected-person connections show the bounded server projection without inventing edges. The chart uses a neutral visual treatment for unknown gender, refuses excessive/cyclic path expansion before layout, exposes Tree/Grid/List controls, and retains ordinary text/keyboard navigation outside the chart.

No browser test credentials or private data belong in this repository. See [renderer notes](docs/renderer.md) for limitations and the local checks.
