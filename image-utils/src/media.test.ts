import { describe, expect, it } from "vitest";
import { toMedia, type MediaInput } from "./media.js";
import desertrock from "./__fixtures__/desertrock-v4.json" with { type: "json" };
import amala from "./__fixtures__/amala-v5-jpeg.json" with { type: "json" };

// Fixtures are passed exactly as the CMS returned them, without casts: the
// extra fields Strapi sends (documentId, hash, ext, sizeInBytes…) must type-check.

describe("toMedia", () => {
  it("wraps a non-empty string as { url }, untrimmed", () => {
    expect(toMedia("https://cdn.itegroupnews.com/a.webp")).toStrictEqual({
      url: "https://cdn.itegroupnews.com/a.webp",
    });
    expect(toMedia(" /uploads/a.webp ")).toStrictEqual({ url: " /uploads/a.webp " });
  });

  it("returns null for an empty or whitespace-only string", () => {
    expect(toMedia("")).toBeNull();
    expect(toMedia("   ")).toBeNull();
    expect(toMedia("\n\t")).toBeNull();
  });

  it("returns null for null and undefined", () => {
    expect(toMedia(null)).toBeNull();
    expect(toMedia(undefined)).toBeNull();
  });

  it("unwraps a v4 relation { data: { id, attributes } }", () => {
    expect(toMedia(desertrock)).toBe(desertrock.data.attributes);
  });

  it("unwraps a bare v4 entity { id, attributes }", () => {
    expect(toMedia(desertrock.data)).toBe(desertrock.data.attributes);
  });

  it("returns null for an empty v4 relation or entity", () => {
    expect(toMedia({ data: null })).toBeNull();
    expect(toMedia({ data: undefined })).toBeNull();
    expect(toMedia({})).toBeNull();
    expect(toMedia({ id: 632, attributes: null })).toBeNull();
  });

  it("returns a v5 media object as the same reference", () => {
    expect(toMedia(amala)).toBe(amala);
  });

  it("returns null when the resolved url is not a non-empty string", () => {
    expect(toMedia({ url: "" })).toBeNull();
    expect(toMedia({ data: { id: 1, attributes: { url: "" } } })).toBeNull();
    expect(toMedia({ id: 1, attributes: { url: "" } })).toBeNull();
    expect(toMedia({ url: 42 } as unknown as MediaInput)).toBeNull();
    expect(toMedia({ alternativeText: "x" } as unknown as MediaInput)).toBeNull();
  });

  it("returns null for a v4 multiple-media relation", () => {
    const many = { data: [desertrock.data] } as unknown as MediaInput;
    expect(toMedia(many)).toBeNull();
  });
});
