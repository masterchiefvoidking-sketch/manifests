# Manifest Model

The ecosystem manifest is a boundary contract. It tells kingdom councils, Atlas, and operators what a repository is for, what it owns, what it refuses to own, and how it connects to neighbors.

## Why manifests exist

Hand-maintained ecosystem maps drift. Repositories change faster than wiki pages. A manifest gives every repo a single, machine-readable declaration that map assemblers can ingest without interviews or archaeology.

```
┌─────────────┐     ecosystem.manifest.json     ┌──────────────┐
│  workbench  │ ──────────────────────────────► │    Atlas     │
└─────────────┘                                 │  map builder │
┌─────────────┐     ecosystem.manifest.json     │              │
│   library   │ ──────────────────────────────► │              │
└─────────────┘                                 └──────┬───────┘
┌─────────────┐     ecosystem.manifest.json            │
│   manifest  │ ─ schema + validator ─────────────────►│
└─────────────┘                                        ▼
                                                ecosystem map
```

## Layers

Repositories sit in one architectural layer. Layers describe elevation, not importance.

| Layer | Role |
|-------|------|
| `foundation` | Shared primitives and stable building blocks |
| `infrastructure` | Runtime, hosting, and platform services |
| `core-system` | Cross-cutting system services |
| `kingdom` | Domain governance and policy |
| `machine` | Automated workers and agents |
| `workbench` | Operator-facing surfaces |
| `provider` | External capability providers |
| `adapter` | Translation between systems |
| `application` | End-user experiences |

## Lifecycle dimensions

Two independent axes describe maturity and operations:

- **maturity** — how proven the design is (`concept` → `foundation`)
- **status** — how the repo is being operated today (`planned` → `retired`)

A prototype can be `active`. A stable package can be `maintenance`. Do not conflate the two.

## Boundary model

Every manifest answers four boundary questions:

1. **responsibility** — one sentence describing the repo's job
2. **owns** — specific concerns this repo is accountable for
3. **doesNotOwn** — explicit exclusions that prevent scope creep
4. **dependencies** — named upstream repos or systems

The `consumes`, `produces`, `contracts`, `capabilities`, and `systems` fields describe interfaces and runtime context. Together they let Atlas draw edges without guessing.

## UNKNOWN is intentional

Unknown is a valid state. When a value is not yet determined, write `UNKNOWN` rather than omitting the field or using vague words like `various` or `TBD`.

Examples:

```json
"dependencies": ["UNKNOWN"]
"repositoryUrl": "UNKNOWN"
```

Omission hides uncertainty. `UNKNOWN` makes it visible to councils and repair workflows.

## This repository's role

`manifest` is the schema authority. It does not aggregate manifests from sibling repos in this initial release. It provides the contract those repos will adopt.

## Related documents

- [FIELDS.md](./FIELDS.md) — field-by-field reference
- [VALIDATION.md](./VALIDATION.md) — schema and semantic rules
- [ADOPTION_GUIDE.md](./ADOPTION_GUIDE.md) — rollout steps for new repos
