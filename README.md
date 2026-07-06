# manifest

Shared connector for the personal digital ecosystem. This repository defines the standard `ecosystem.manifest.json` file that every repository publishes so kingdom councils and Atlas can assemble ecosystem maps automatically.

This repository does **not** collect manifests from other repos yet. It defines:

- the JSON Schema (`schema/ecosystem.manifest.schema.json`)
- reference examples (`examples/`)
- documentation (`docs/`)
- a TypeScript validator (`src/`)

## Quick start

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
```

Validate a manifest from Node:

```ts
import { readFileSync } from "node:fs";
import { validateManifest } from "@ecosystem/manifest";

const manifest = JSON.parse(readFileSync("ecosystem.manifest.json", "utf8"));
const result = validateManifest(manifest);

if (!result.valid) {
  console.error(result.issues);
}
```

## File layout

| Path | Purpose |
|------|---------|
| `schema/ecosystem.manifest.schema.json` | Machine-readable JSON Schema |
| `examples/*.ecosystem.manifest.json` | Valid reference manifests |
| `docs/MANIFEST_MODEL.md` | Conceptual model |
| `docs/FIELDS.md` | Field reference |
| `docs/VALIDATION.md` | Validation rules |
| `docs/ADOPTION_GUIDE.md` | How repos adopt the manifest |
| `docs/repair/BASELINE_RESULT.md` | Baseline check results for this repo |

## Design principles

1. **Boundaries over ambition** — every repo declares what it owns and what it does not own.
2. **Explicit dependencies** — vague placeholders are rejected; use `UNKNOWN` when the answer is not yet known.
3. **One sentence responsibility** — clarity for humans and map assemblers.
4. **No universal ownership** — no repository may claim to own everything.

## Adoption

Each ecosystem repository should add an `ecosystem.manifest.json` at its root following the schema and examples in this repo. See [docs/ADOPTION_GUIDE.md](docs/ADOPTION_GUIDE.md).

## License

MIT
