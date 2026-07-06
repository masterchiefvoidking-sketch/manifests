# Field Reference

Each repository publishes `ecosystem.manifest.json` at its root with the fields below.

## Identity

### `name` (required)

Stable machine identifier. Lowercase letters, numbers, and hyphens. Must match the repository's canonical short name.

```json
"name": "workbench"
```

### `displayName` (required)

Human-readable title shown in maps and consoles.

```json
"displayName": "Workbench"
```

### `description` (required)

One or two sentences summarizing what the repository is.

### `tags` (required)

Discovery labels. Use `["UNKNOWN"]` when tags are not yet assigned.

## Placement

### `layer` (required)

Architectural layer. One of:

`foundation`, `infrastructure`, `core-system`, `kingdom`, `machine`, `workbench`, `provider`, `adapter`, `application`

### `kingdom` (required)

Council or domain that governs this repository, such as `atlas`, `commons`, or a named kingdom.

## Responsibility and boundaries

### `responsibility` (required)

Exactly **one sentence** describing what this repository is responsible for. Map assemblers and councils use this as the primary human summary.

Valid:

```json
"responsibility": "Publish reusable types that other repositories import instead of redefining."
```

Invalid (multiple sentences):

```json
"responsibility": "Owns shared types. Also publishes helpers."
```

### `owns` (required)

Non-empty array of **specific** concerns owned by this repository. Each entry should be concrete enough that another repo would not reasonably claim the same scope.

Invalid: `["everything"]`, `["data"]`, `["all services"]`

### `doesNotOwn` (required)

Non-empty array of explicit exclusions. This field is mandatory because boundaries prevent ecosystem collisions.

```json
"doesNotOwn": [
  "deployment infrastructure",
  "kingdom governance policy"
]
```

## Interfaces

### `consumes` (required)

Inputs, packages, APIs, or artifacts this repo depends on. Use `["UNKNOWN"]` when not yet determined.

### `produces` (required)

Outputs such as packages, reports, APIs, or events.

### `dependencies` (required)

Named repository or system dependencies. Must be explicit repository names or `UNKNOWN`. Vague entries like `various` or `TBD` are rejected.

```json
"dependencies": ["manifest", "library", "atlas"]
```

### `contracts` (required)

Schemas, protocols, or API surfaces this repo exposes or honors.

### `capabilities` (required)

Operational abilities the repo provides to the ecosystem.

### `systems` (required)

Runtime systems involved (`node`, `postgres`, `kubernetes`, etc.).

## Lifecycle

### `maturity` (required)

| Value | Meaning |
|-------|---------|
| `concept` | Idea captured, little or no code |
| `prototype` | Exploratory implementation |
| `alpha` | Early integrators, breaking changes expected |
| `beta` | Feature-complete for intended scope |
| `stable` | Reliable for daily use |
| `trusted` | Proven over time, low change rate |
| `foundation` | Load-bearing for many dependents |

### `status` (required)

| Value | Meaning |
|-------|---------|
| `planned` | Not yet started |
| `active` | Normal development and use |
| `paused` | Intentionally idle |
| `maintenance` | Bugfixes only |
| `deprecated` | Scheduled for replacement |
| `archived` | Read-only, historical |
| `retired` | Removed from active maps |

## Location and documentation

### `repositoryUrl` (required)

Canonical remote URL. Use `"UNKNOWN"` when the remote is not yet assigned.

### `localPath` (required)

Expected checkout path on an operator machine, e.g. `~/ecosystem/workbench`. Use `"UNKNOWN"` when not yet assigned.

### `docs` (required)

Map of documentation keys to relative paths inside the repository.

```json
"docs": {
  "readme": "README.md",
  "architecture": "docs/ARCHITECTURE.md"
}
```

## Timestamps

### `createdAt` (required)

ISO 8601 timestamp for when the manifest was first authored.

### `updatedAt` (required)

ISO 8601 timestamp for the latest manifest revision. Update this field whenever any manifest value changes.

## Complete example

See [examples/workbench.ecosystem.manifest.json](../examples/workbench.ecosystem.manifest.json) and [examples/library.ecosystem.manifest.json](../examples/library.ecosystem.manifest.json).
