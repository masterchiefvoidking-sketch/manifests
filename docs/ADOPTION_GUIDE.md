# Adoption Guide

This guide walks a repository from zero manifest to a validated `ecosystem.manifest.json` that Atlas and kingdom councils can ingest.

## 1. Add the file at the repository root

Create `ecosystem.manifest.json` next to `README.md`. The filename is fixed so tooling can discover it without configuration.

## 2. Start from the closest example

Copy the example that best matches your layer:

| Your layer | Start from |
|------------|------------|
| `workbench`, `application` | `examples/workbench.ecosystem.manifest.json` |
| `foundation`, `provider` | `examples/library.ecosystem.manifest.json` |

Adjust `name`, `displayName`, `kingdom`, and boundary fields to match your repo.

## 3. Write boundaries before interfaces

Fill these fields first:

1. `responsibility` — one sentence
2. `owns` — specific accountabilities
3. `doesNotOwn` — explicit exclusions
4. `dependencies` — named repos or `UNKNOWN`

Clear boundaries make `consumes`, `produces`, and `contracts` easier to write honestly.

## 4. Use UNKNOWN instead of guessing

If you do not yet know a dependency, tag set, or remote URL, write `UNKNOWN`. Councils prefer visible uncertainty over silent omission.

```json
"dependencies": ["UNKNOWN"],
"repositoryUrl": "UNKNOWN"
```

## 5. Validate locally

Add `@ecosystem/manifest` as a dev dependency once published, or clone this repo and run:

```bash
npm install
npm test
```

Validate your manifest in a script or REPL:

```ts
import { readFileSync } from "node:fs";
import { validateManifest } from "@ecosystem/manifest";

const manifest = JSON.parse(
  readFileSync("ecosystem.manifest.json", "utf8"),
);

const { valid, issues } = validateManifest(manifest);
if (!valid) {
  console.error(issues);
  process.exit(1);
}
```

## 6. Wire validation into CI

Recommended CI step:

```bash
npm run validate:manifest
```

Example `package.json` script in consuming repos:

```json
{
  "scripts": {
    "validate:manifest": "node --import tsx scripts/validate-manifest.ts"
  }
}
```

## 7. Keep `updatedAt` current

Any manifest edit should bump `updatedAt` to an ISO 8601 timestamp. This helps Atlas detect stale map nodes.

## 8. Register with your kingdom council

After validation passes, notify the governing kingdom so the repository can be linked in Atlas. This repository does not yet collect manifests centrally; councils coordinate ingestion during early adoption.

## Checklist

- [ ] `ecosystem.manifest.json` exists at repo root
- [ ] `responsibility` is one sentence
- [ ] `owns` lists specific concerns only
- [ ] `doesNotOwn` is non-empty
- [ ] `dependencies` names repos explicitly or uses `UNKNOWN`
- [ ] no required field is omitted
- [ ] `updatedAt` reflects the latest change
- [ ] local validation passes

## Getting help

- Field reference: [FIELDS.md](./FIELDS.md)
- Validation rules: [VALIDATION.md](./VALIDATION.md)
- Conceptual model: [MANIFEST_MODEL.md](./MANIFEST_MODEL.md)
