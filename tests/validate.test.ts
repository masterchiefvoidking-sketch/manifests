import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateManifest } from "../src/validate.js";

const examplesDir = join(import.meta.dirname, "..", "examples");

function loadExample(filename: string): unknown {
  return JSON.parse(readFileSync(join(examplesDir, filename), "utf8"));
}

describe("validateManifest", () => {
  it("accepts valid example manifests", () => {
    for (const filename of [
      "workbench.ecosystem.manifest.json",
      "library.ecosystem.manifest.json",
    ]) {
      const result = validateManifest(loadExample(filename));
      expect(result.valid, filename).toBe(true);
      expect(result.issues, filename).toEqual([]);
    }
  });

  it("rejects manifests that claim to own everything", () => {
    const manifest = loadExample("workbench.ecosystem.manifest.json") as Record<
      string,
      unknown
    >;
    manifest.owns = ["everything"];

    const result = validateManifest(manifest);
    expect(result.valid).toBe(false);
    expect(result.issues.some((issue) => issue.rule === "owns-not-everything")).toBe(
      true,
    );
  });

  it("rejects vague ownership entries", () => {
    const manifest = loadExample("workbench.ecosystem.manifest.json") as Record<
      string,
      unknown
    >;
    manifest.owns = ["data"];

    const result = validateManifest(manifest);
    expect(result.valid).toBe(false);
    expect(result.issues.some((issue) => issue.rule === "owns-specific")).toBe(true);
  });

  it("requires doesNotOwn boundaries", () => {
    const manifest = loadExample("workbench.ecosystem.manifest.json") as Record<
      string,
      unknown
    >;
    manifest.doesNotOwn = [];

    const result = validateManifest(manifest);
    expect(result.valid).toBe(false);
    expect(
      result.issues.some(
        (issue) =>
          issue.path === "/doesNotOwn" ||
          issue.rule === "does-not-own-required" ||
          issue.rule === "schema",
      ),
    ).toBe(true);
  });

  it("requires responsibility to be one sentence", () => {
    const manifest = loadExample("workbench.ecosystem.manifest.json") as Record<
      string,
      unknown
    >;
    manifest.responsibility =
      "Owns the UI. Also owns orchestration. And reporting.";

    const result = validateManifest(manifest);
    expect(result.valid).toBe(false);
    expect(
      result.issues.some((issue) => issue.rule === "responsibility-one-sentence"),
    ).toBe(true);
  });

  it("rejects vague dependencies and accepts UNKNOWN", () => {
    const manifest = loadExample("workbench.ecosystem.manifest.json") as Record<
      string,
      unknown
    >;

    manifest.dependencies = ["various"];
    const vague = validateManifest(manifest);
    expect(vague.valid).toBe(false);
    expect(vague.issues.some((issue) => issue.rule === "dependencies-explicit")).toBe(
      true,
    );

    manifest.dependencies = ["UNKNOWN"];
    const unknown = validateManifest(manifest);
    expect(unknown.valid).toBe(true);
  });

  it("rejects missing required schema fields", () => {
    const result = validateManifest({ name: "incomplete" });
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });
});
