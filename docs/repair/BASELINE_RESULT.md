# Baseline Result

Repair baseline for the `manifest` repository — ecosystem connector schema and validator.

## Run metadata

| Field | Value |
|-------|-------|
| Repository | `manifest` |
| Branch | `cursor/manifest-ecosystem-connector-9ec5` |
| Date (UTC) | 2026-07-06 |
| Node | v22.14.0 |
| Package | `@ecosystem/manifest@0.1.0` |

## Check results

| Script | Command | Exit code | Result |
|--------|---------|-----------|--------|
| test | `npm test` | 0 | **PASS** — 7 tests in `tests/validate.test.ts` |
| build | `npm run build` | 0 | **PASS** — TypeScript compiled to `dist/` |
| typecheck | `npm run typecheck` | 0 | **PASS** — no type errors |
| lint | `npm run lint` | 0 | **PASS** — ESLint clean on `src/` and `tests/` |

## Validator coverage

Example manifests validated successfully:

- `examples/workbench.ecosystem.manifest.json`
- `examples/library.ecosystem.manifest.json`

Semantic rules exercised by tests:

- `responsibility-one-sentence`
- `owns-not-everything`
- `owns-specific`
- `does-not-own-required`
- `dependencies-explicit`
- JSON Schema required-field enforcement

## Artifacts produced

- `schema/ecosystem.manifest.schema.json` — Draft-07 JSON Schema
- `src/validate.ts` — Ajv schema validation + semantic rules
- `dist/` — compiled ESM output with type declarations

## Baseline status

**GREEN** — all required scripts pass. The repository is ready to serve as the shared ecosystem manifest connector for kingdom councils and Atlas map assembly.
