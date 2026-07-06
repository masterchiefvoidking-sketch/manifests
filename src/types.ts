export const UNKNOWN = "UNKNOWN" as const;

export const LAYERS = [
  "foundation",
  "infrastructure",
  "core-system",
  "kingdom",
  "machine",
  "workbench",
  "provider",
  "adapter",
  "application",
] as const;

export const STATUSES = [
  "planned",
  "active",
  "paused",
  "maintenance",
  "deprecated",
  "archived",
  "retired",
] as const;

export const MATURITY_LEVELS = [
  "concept",
  "prototype",
  "alpha",
  "beta",
  "stable",
  "trusted",
  "foundation",
] as const;

export type Layer = (typeof LAYERS)[number];
export type Status = (typeof STATUSES)[number];
export type Maturity = (typeof MATURITY_LEVELS)[number];

export interface EcosystemManifest {
  name: string;
  displayName: string;
  description: string;
  layer: Layer;
  kingdom: string;
  responsibility: string;
  owns: string[];
  doesNotOwn: string[];
  consumes: string[];
  produces: string[];
  dependencies: string[];
  contracts: string[];
  capabilities: string[];
  systems: string[];
  maturity: Maturity;
  status: Status;
  repositoryUrl: string;
  localPath: string;
  docs: Record<string, string>;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ValidationIssue {
  path: string;
  message: string;
  rule: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}
