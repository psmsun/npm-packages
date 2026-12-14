import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

const pkg = JSON.parse(read("../package.json"));

describe("styles.css", () => {
  it("registers dist/ as a Tailwind source and nothing else", () => {
    expect(read("../styles.css")).toBe('@source "./dist";\n');
  });

  it("is exported, published and kept by bundlers", () => {
    expect(pkg.exports["./styles.css"]).toBe("./styles.css");
    expect(pkg.files).toContain("styles.css");
    expect(pkg.sideEffects).toEqual(["*.css"]);
  });

  it("resolves by package name", () => {
    const resolved = createRequire(import.meta.url).resolve(
      "@prismetic/typography/styles.css",
    );
    expect(resolved).toBe(
      fileURLToPath(new URL("../styles.css", import.meta.url)),
    );
  });
});
