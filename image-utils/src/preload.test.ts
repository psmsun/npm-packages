import { describe, expect, it } from "vitest";
import { getPreloadProps } from "./preload.js";
import { getResponsiveImage } from "./responsive.js";
import desertrock from "./__fixtures__/desertrock-v4.json" with { type: "json" };
import philAvif from "./__fixtures__/phil-avif-null-dims.json" with { type: "json" };

const DR = "https://objectstorage.me-jeddah-1.oraclecloud.com/n/axqkeco0itrs/b/desert-rock-assets/o/";
const HERO = "Screenshot_2025_03_20_at_10_52_10_PM_61d8fcbafe.jpg";

describe("getPreloadProps", () => {
  it("returns null for no image", () => {
    expect(getPreloadProps(null)).toBeNull();
    expect(getPreloadProps(getResponsiveImage(null))).toBeNull();
  });

  it("preloads the srcSet and sizes, with no href, when the image has a srcSet", () => {
    expect(getPreloadProps(getResponsiveImage(desertrock, { sizes: "100vw" }))).toStrictEqual({
      rel: "preload",
      as: "image",
      imageSrcSet:
        `${DR}thumbnail_${HERO} 245w, ` +
        `${DR}small_${HERO} 500w, ` +
        `${DR}medium_${HERO} 750w, ` +
        `${DR}large_${HERO} 1000w, ` +
        `${DR}${HERO} 1905w`,
      imageSizes: "100vw",
    });
  });

  it("copies imageSrcSet and imageSizes from the same result the <img> renders", () => {
    const image = getResponsiveImage(desertrock, { sizes: " (min-width: 768px) 50vw, 100vw" });
    const props = getPreloadProps(image);
    expect(props?.imageSrcSet).toBe(image?.srcSet);
    expect(props?.imageSizes).toBe(image?.sizes);
  });

  it("preloads src as href when the image has no srcSet", () => {
    expect(getPreloadProps(getResponsiveImage(desertrock))).toStrictEqual({
      rel: "preload",
      as: "image",
      href: `${DR}${HERO}`,
    });
    expect(getPreloadProps(getResponsiveImage(philAvif, { sizes: "100vw" }))).toStrictEqual({
      rel: "preload",
      as: "image",
      href: "/uploads/logoipsum_423_3774ffad17.avif",
    });
    expect(getPreloadProps({ src: "/uploads/a.webp" })).toStrictEqual({
      rel: "preload",
      as: "image",
      href: "/uploads/a.webp",
    });
  });
});
