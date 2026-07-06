import AjvModule, { type ErrorObject, type ValidateFunction } from "ajv";
import addFormatsModule from "ajv-formats";

const Ajv = AjvModule.default ?? AjvModule;
const addFormats = addFormatsModule.default ?? addFormatsModule;
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  UNKNOWN,
  type EcosystemManifest,
  type ValidationIssue,
  type ValidationResult,
} from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const BROAD_OWNERSHIP_PATTERNS = [
  /^\*+$/,
  /^everything$/i,
  /^all(\s|$)/i,
  /^entire(\s|$)/i,
  /^whole(\s|$)/i,
  /^complete(\s|$)/i,
  /^universal(\s|$)/i,
  /^global(\s|$)/i,
];

const VAGUE_DEPENDENCY_PATTERNS = [
  /^various$/i,
  /^many$/i,
  /^some$/i,
  /^etc\.?$/i,
  /^tbd$/i,
  /^n\/a$/i,
  /^none$/i,
  /^other$/i,
  /^misc$/i,
];

const GENERIC_OWNERSHIP_TERMS = new Set([
  "data",
  "systems",
  "services",
  "infrastructure",
  "everything",
  "all",
  "platform",
  "ecosystem",
]);

let cachedValidateSchema: ValidateFunction | undefined;

function loadSchemaValidator(): ValidateFunction {
  if (cachedValidateSchema) {
    return cachedValidateSchema;
  }

  const schemaPath = join(__dirname, "..", "schema", "ecosystem.manifest.schema.json");
  const schema = JSON.parse(readFileSync(schemaPath, "utf8")) as object;

  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);

  cachedValidateSchema = ajv.compile(schema);
  return cachedValidateSchema;
}

function formatAjvIssues(errors: ErrorObject[] | null | undefined): ValidationIssue[] {
  if (!errors) {
    return [];
  }

  return errors.map((error) => ({
    path: error.instancePath || "/",
    message: error.message ?? "Schema validation failed",
    rule: "schema",
  }));
}

function isOneSentence(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) {
    return false;
  }

  const withoutAbbreviations = trimmed.replace(
    /\b(e\.g|i\.e|mr|mrs|ms|dr|vs|etc)\./gi,
    "$1",
  );

  const sentenceEndings = withoutAbbreviations.match(/[.!?](?:\s|$)/g);
  if (!sentenceEndings) {
    return true;
  }

  return sentenceEndings.length <= 1;
}

function isSpecificOwnership(item: string): boolean {
  const normalized = item.trim().toLowerCase();
  if (normalized.length < 3) {
    return false;
  }

  if (GENERIC_OWNERSHIP_TERMS.has(normalized)) {
    return false;
  }

  return !BROAD_OWNERSHIP_PATTERNS.some((pattern) => pattern.test(normalized));
}

function claimsToOwnEverything(owns: string[]): boolean {
  if (owns.length === 1) {
    const only = owns[0]?.trim().toLowerCase() ?? "";
    if (
      BROAD_OWNERSHIP_PATTERNS.some((pattern) => pattern.test(only)) ||
      GENERIC_OWNERSHIP_TERMS.has(only)
    ) {
      return true;
    }
  }

  return owns.some((item) =>
    BROAD_OWNERSHIP_PATTERNS.some((pattern) => pattern.test(item.trim())),
  );
}

function isExplicitDependency(item: string): boolean {
  const trimmed = item.trim();
  if (trimmed === UNKNOWN) {
    return true;
  }

  if (trimmed.length < 2) {
    return false;
  }

  return !VAGUE_DEPENDENCY_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function validateSemanticRules(manifest: EcosystemManifest): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!isOneSentence(manifest.responsibility)) {
    issues.push({
      path: "/responsibility",
      message: "responsibility must be a single sentence",
      rule: "responsibility-one-sentence",
    });
  }

  if (claimsToOwnEverything(manifest.owns)) {
    issues.push({
      path: "/owns",
      message: "no repository may claim to own everything; owns must name specific concerns",
      rule: "owns-not-everything",
    });
  }

  manifest.owns.forEach((item, index) => {
    if (!isSpecificOwnership(item)) {
      issues.push({
        path: `/owns/${index}`,
        message: `owns entries must be specific; "${item}" is too broad or generic`,
        rule: "owns-specific",
      });
    }
  });

  if (!manifest.doesNotOwn.length) {
    issues.push({
      path: "/doesNotOwn",
      message: "doesNotOwn is required and must list explicit boundaries",
      rule: "does-not-own-required",
    });
  }

  manifest.dependencies.forEach((item, index) => {
    if (!isExplicitDependency(item)) {
      issues.push({
        path: `/dependencies/${index}`,
        message: `dependencies must be explicit; use "${UNKNOWN}" when unknown instead of vague placeholders`,
        rule: "dependencies-explicit",
      });
    }
  });

  const unknownAwareFields: Array<{
    key: keyof Pick<
      EcosystemManifest,
      | "consumes"
      | "produces"
      | "dependencies"
      | "contracts"
      | "capabilities"
      | "systems"
      | "tags"
    >;
    label: string;
  }> = [
    { key: "consumes", label: "consumes" },
    { key: "produces", label: "produces" },
    { key: "dependencies", label: "dependencies" },
    { key: "contracts", label: "contracts" },
    { key: "capabilities", label: "capabilities" },
    { key: "systems", label: "systems" },
    { key: "tags", label: "tags" },
  ];

  for (const { key, label } of unknownAwareFields) {
    const values = manifest[key];
    if (!Array.isArray(values) || values.length === 0) {
      issues.push({
        path: `/${label}`,
        message: `${label} must not be omitted; use ["${UNKNOWN}"] when the value is not yet known`,
        rule: "unknown-not-omitted",
      });
    }
  }

  for (const field of ["repositoryUrl", "localPath"] as const) {
    const value = manifest[field]?.trim();
    if (!value) {
      issues.push({
        path: `/${field}`,
        message: `${field} must be present; use "${UNKNOWN}" when not yet assigned`,
        rule: "unknown-not-omitted",
      });
    }
  }

  return issues;
}

export function validateManifest(input: unknown): ValidationResult {
  const validateSchema = loadSchemaValidator();
  const schemaValid = validateSchema(input);

  const issues: ValidationIssue[] = schemaValid
    ? []
    : formatAjvIssues(validateSchema.errors);

  if (schemaValid && input && typeof input === "object") {
    issues.push(...validateSemanticRules(input as EcosystemManifest));
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function assertValidManifest(input: unknown): asserts input is EcosystemManifest {
  const result = validateManifest(input);
  if (!result.valid) {
    const summary = result.issues
      .map((issue) => `${issue.path}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid ecosystem manifest:\n${summary}`);
  }
}
