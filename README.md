# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Testing — the test pyramid

Tests are layered fast-to-slow. Each layer runs more, cheaper tests than the one above it.

| Layer | Tool | What it covers | Backend | Command |
| --- | --- | --- | --- | --- |
| **Unit / Integration** | Vitest + Testing Library | Cart logic and the whole checkout UI, rendered in jsdom | **mocked** `fetch` (`src/testUtils.ts`) | `npm run test:run` |
| **E2E** | Playwright (`e2e/`) | A real browser through the whole checkout journey | **real** json-server (`server.js`) | `npm run test:e2e` |

The E2E suite is deliberately tiny (`e2e/checkout.spec.ts`) — only the critical order
path plus the one behaviour that *needs* a real backend: **server-side stock enforcement**
(the 409 shortage). Everything else (stepper navigation, address gating, empty cart,
line-total math) is proven faster at the integration layer, so it is not repeated in E2E.
That is the pyramid: many fast tests at the base, a few high-value ones at the top.

**Running E2E locally:** `npm run test:e2e` — Playwright boots json-server (with `E2E=1`, so it
runs in-memory from `db.seed.json` and your dev `db.json` is untouched) and the Vite dev server
automatically. Use `npm run test:e2e:ui` to watch it drive the browser. In CI
(`.github/workflows/ci.yml`) the stages run `quality → build → e2e`, so E2E is the last gate.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
