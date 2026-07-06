# Validation

The `manifest` repository validates `ecosystem.manifest.json` files in two phases: JSON Schema validation, then ecosystem semantic rules.

## Running validation

### Programmatic

```ts
import { validateManifest, assertValidManifest } from "@ecosystem/manifest";

const result = validateManifest(manifest);
// result.valid — boolean
// result.issues — array of { path, message, rule }

assertValidManifest(manifest); // throws on failure
```

### Schema only

The JSON Schema lives at `schema/ecosystem.manifest.schema.json`. Any Draft 2020-12 validator can load it directly.

## Phase 1: JSON Schema

The schema enforces:

- all required fields are present
- `layer`, `maturity`, and `status` use allowed enum values
- `name` matches `^[a-z][a-z0-9-]*$`
- array fields have at least one entry where required
- `createdAt` and `updatedAt` are `date-time` strings
- no additional properties beyond the defined fields

## Phase 2: Semantic rules

These rules express ecosystem policy that JSON Schema cannot capture cleanly.

| Rule ID | Field | Requirement |
|---------|-------|-------------|
| `responsibility-one-sentence` | `responsibility` | Must be a single sentence |
| `owns-not-everything` | `owns` | No repository may claim universal ownership |
| `owns-specific` | `owns` | Each entry must be specific, not generic (`data`, `systems`, wildcards) |
| `does-not-own-required` | `doesNotOwn` | Must list explicit boundaries |
| `dependencies-explicit` | `dependencies` | No vague placeholders; `UNKNOWN` is allowed |
| `unknown-not-omitted` | several | Unknown values use `UNKNOWN`, not omission or empty arrays |

### Responsibility

A single sentence means at most one terminal punctuation mark (`.`, `!`, `?`) that ends a thought. Common abbreviations like `e.g.` are ignored.

### Ownership

Rejected patterns include:

- `everything`, `all …`, `entire …`, `*`
- single-word generics: `data`, `systems`, `platform`, `ecosystem`

### Dependencies

Rejected vague values:

- `various`, `many`, `some`, `TBD`, `n/a`, `misc`, `etc.`

Accepted when unknown:

```json
"dependencies": ["UNKNOWN"]
```

### UNKNOWN discipline

For `consumes`, `produces`, `dependencies`, `contracts`, `capabilities`, `systems`, and `tags`:

- the field must be present
- the array must not be empty
- use `"UNKNOWN"` as an element when the specific value is not yet known

For `repositoryUrl` and `localPath`, use the string `"UNKNOWN"` when not assigned.

## Issue format

```ts
interface ValidationIssue {
  path: string;    // JSON pointer, e.g. "/dependencies/0"
  message: string; // human-readable explanation
  rule: string;    // stable rule identifier
}
```

## Examples

Valid library manifest with unknown upstream dependencies:

```json
"consumes": ["UNKNOWN"],
"dependencies": ["UNKNOWN"]
```

Invalid workbench manifest:

```json
"owns": ["everything"],
"doesNotOwn": [],
"dependencies": ["various"]
```

## Tests

Semantic and schema behavior is covered in `tests/validate.test.ts`. Example manifests in `examples/` must pass validation in CI.
