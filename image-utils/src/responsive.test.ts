import { describe, expect, it, vi } from "vitest";
import { getResponsiveImage, type UrlBuilder } from "./responsive.js";
import desertrock from "./__fixtures__/desertrock-v4.json" with { type: "json" };
import desertrockLogo from "./__fixtures__/desertrock-v4-logo-avif.json" with { type: "json" };
import desertrockVideo from "./__fixtures__/desertrock-v4-video.json" with { type: "json" };
import amala from "./__fixtures__/amala-v5-jpeg.json" with { type: "json" };
import amalaTiny from "./__fixtures__/amala-v5-tiny-png.json" with { type: "json" };
import itePortrait from "./__fixtures__/ite-portrait-webp.json" with { type: "json" };
import itePng from "./__fixtures__/ite-png-heavier-copies.json" with { type: "json" };
import iteThumbOnly from "./__fixtures__/ite-thumbnail-only-webp.json" with { type: "json" };
import iteUpper from "./__fixtures__/ite-uppercase-png.json" with { type: "json" };
import philAvif from "./__fixtures__/phil-avif-null-dims.json" with { type: "json" };
import philSvg from "./__fixtures__/phil-svg.json" with { type: "json" };
import philRelative from "./__fixtures__/phil-relative-webp.json" with { type: "json" };
import gif from "./__fixtures__/synthetic-gif.json" with { type: "json" };
import asWide from "./__fixtures__/synthetic-format-as-wide.json" with { type: "json" };
import equalWidths from "./__fixtures__/synthetic-equal-widths.json" with { type: "json" };
import spaced from "./__fixtures__/synthetic-space-in-url.json" with { type: "json" };
import lastKept from "./__fixtures__/synthetic-last-kept.json" with { type: "json" };

// Every expected srcSet below is written out by hand from the fixture numbers.
// Fixtures are passed exactly as the CMS returned them, without casts.

const DR = "https://objectstorage.me-jeddah-1.oraclecloud.com/n/axqkeco0itrs/b/desert-rock-assets/o/";
const HERO = "Screenshot_2025_03_20_at_10_52_10_PM_61d8fcbafe.jpg";
const AM = "https://objectstorage.me-jeddah-1.oraclecloud.com/n/axqkeco0itrs/b/amala-assets/o/";
const AM_IMG = "Alternative_for_accomdation_6c36b56053.jpg";
const ITE = "https://cdn.itegroupnews.com/";
const PORTRAIT = "photo_2023_12_06_14_48_31_5184322853_a0304260e9.webp";
const REG = "https://regional-cdn.itegroupnews.com/";
const EX = "https://cdn.example.com/";

const heroAttrs = desertrock.data.attributes;

const HERO_SRCSET =
  `${DR}thumbnail_${HERO} 245w, ` +
  `${DR}small_${HERO} 500w, ` +
  `${DR}medium_${HERO} 750w, ` +
  `${DR}large_${HERO} 1000w, ` +
  `${DR}${HERO} 1905w`;

describe("getResponsiveImage on real CMS media", () => {
  it("v4 desertrock hero relation: the original and every copy", () => {
    expect(getResponsiveImage(desertrock, { sizes: "100vw" })).toStrictEqual({
      src: `${DR}${HERO}`,
      srcSet: HERO_SRCSET,
      sizes: "100vw",
      width: 1905,
      height: 1064,
    });
  });

  it("v4 desertrock hero as a bare entity { id, attributes }", () => {
    expect(getResponsiveImage(desertrock.data, { sizes: "100vw" })).toStrictEqual({
      src: `${DR}${HERO}`,
      srcSet: HERO_SRCSET,
      sizes: "100vw",
      width: 1905,
      height: 1064,
    });
  });

  it("v4 desertrock AVIF logo with null width, height and formats: src only", () => {
    expect(getResponsiveImage(desertrockLogo, { sizes: "100vw" })).toStrictEqual({
      src: `${DR}3keys_rect_fa9f42a799.avif`,
    });
  });

  it("v4 desertrock video: src only", () => {
    expect(getResponsiveImage(desertrockVideo, { sizes: "100vw" })).toStrictEqual({
      src: `${DR}DESERTROCK_90s_16x9_4_K_PRORES_NO_VO_a221f1fd28.mp4`,
    });
  });

  it("v5 amala without the original's size: no copy is dropped for weight", () => {
    expect(getResponsiveImage(amala, { sizes: "100vw" })).toStrictEqual({
      src: `${AM}${AM_IMG}`,
      srcSet:
        `${AM}thumbnail_${AM_IMG} 234w, ` +
        `${AM}small_${AM_IMG} 500w, ` +
        `${AM}medium_${AM_IMG} 750w, ` +
        `${AM}large_${AM_IMG} 1000w, ` +
        `${AM}${AM_IMG} 7952w`,
      sizes: "100vw",
      width: 7952,
      height: 5304,
    });
  });

  it("ITE portrait 960×1280: w descriptors are the copies' real widths, not their names", () => {
    expect(getResponsiveImage(itePortrait, { sizes: "33vw" })).toStrictEqual({
      src: `${ITE}${PORTRAIT}`,
      srcSet:
        `${ITE}thumbnail_${PORTRAIT} 117w, ` +
        `${ITE}small_${PORTRAIT} 375w, ` +
        `${ITE}medium_${PORTRAIT} 562w, ` +
        `${ITE}large_${PORTRAIT} 750w, ` +
        `${ITE}${PORTRAIT} 960w`,
      sizes: "33vw",
      width: 960,
      height: 1280,
    });
  });

  it("ITE PNG whose large and medium copies outweigh the original: both dropped", () => {
    expect(getResponsiveImage(itePng, { sizes: "50vw" })).toStrictEqual({
      src: `${ITE}2_3b1f61fb6f.png`,
      srcSet:
        `${ITE}thumbnail_2_3b1f61fb6f.png 245w, ` +
        `${ITE}small_2_3b1f61fb6f.png 500w, ` +
        `${ITE}2_3b1f61fb6f.png 1200w`,
      sizes: "50vw",
      width: 1200,
      height: 600,
    });
  });

  it("ITE uppercase .PNG passes through unchanged; the heavier small copy is dropped", () => {
    expect(getResponsiveImage(iteUpper, { sizes: "50vw" })).toStrictEqual({
      src: `${REG}Slajd1_9e3086d974.PNG`,
      srcSet: `${REG}thumbnail_Slajd1_9e3086d974.PNG 156w, ${REG}Slajd1_9e3086d974.PNG 720w`,
      sizes: "50vw",
      width: 720,
      height: 720,
    });
  });

  it("ITE 450×375 original with only a thumbnail", () => {
    expect(getResponsiveImage(iteThumbOnly, { sizes: "50vw" })).toStrictEqual({
      src: `${ITE}banner_8398644d58_5f5003258e.webp`,
      srcSet:
        `${ITE}thumbnail_banner_8398644d58_5f5003258e.webp 187w, ` +
        `${ITE}banner_8398644d58_5f5003258e.webp 450w`,
      sizes: "50vw",
      width: 450,
      height: 375,
    });
  });

  it("amala 104×104 PNG with formats: null: no srcSet, one candidate is no choice", () => {
    expect(getResponsiveImage(amalaTiny, { sizes: "104px" })).toStrictEqual({
      src: `${AM}nature_dcc54ed23b.png`,
      width: 104,
      height: 104,
    });
  });

  it("philantrophy AVIF with null width, height and formats: src only", () => {
    expect(getResponsiveImage(philAvif, { sizes: "100vw" })).toStrictEqual({
      src: "/uploads/logoipsum_423_3774ffad17.avif",
    });
  });

  it("philantrophy SVG: src, width and height, no srcSet", () => {
    expect(getResponsiveImage(philSvg, { sizes: "173px" })).toStrictEqual({
      src: "/uploads/logo_f940798b22.svg",
      width: 173,
      height: 90,
    });
  });

  it("philantrophy relative /uploads URLs pass through unchanged", () => {
    expect(getResponsiveImage(philRelative, { sizes: "100vw" })).toStrictEqual({
      src: "/uploads/Header_b8e849e14e.webp",
      srcSet:
        "/uploads/thumbnail_Header_b8e849e14e.webp 219w, " +
        "/uploads/small_Header_b8e849e14e.webp 500w, " +
        "/uploads/medium_Header_b8e849e14e.webp 750w, " +
        "/uploads/large_Header_b8e849e14e.webp 1000w, " +
        "/uploads/Header_b8e849e14e.webp 1440w",
      sizes: "100vw",
      width: 1440,
      height: 1024,
    });
  });
});

describe("getResponsiveImage input", () => {
  it("returns null when there is no URL", () => {
    expect(getResponsiveImage(null, { sizes: "100vw" })).toBeNull();
    expect(getResponsiveImage(undefined, { sizes: "100vw" })).toBeNull();
    expect(getResponsiveImage("", { sizes: "100vw" })).toBeNull();
    expect(getResponsiveImage("   ", { sizes: "100vw" })).toBeNull();
    expect(getResponsiveImage({ data: null }, { sizes: "100vw" })).toBeNull();
    expect(getResponsiveImage({ url: "" }, { sizes: "100vw" })).toBeNull();
  });

  it("returns src only for a URL string, untrimmed, even with sizes", () => {
    expect(getResponsiveImage(`${DR}${HERO}`, { sizes: "100vw" })).toStrictEqual({
      src: `${DR}${HERO}`,
    });
    expect(getResponsiveImage(" /uploads/a.webp ")).toStrictEqual({ src: " /uploads/a.webp " });
  });

  it("returns src only when width or height is not a finite number above 0", () => {
    for (const bad of [null, undefined, 0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(getResponsiveImage({ ...heroAttrs, width: bad }, { sizes: "100vw" })).toStrictEqual({
        src: `${DR}${HERO}`,
      });
      expect(getResponsiveImage({ ...heroAttrs, height: bad }, { sizes: "100vw" })).toStrictEqual({
        src: `${DR}${HERO}`,
      });
    }
  });
});

describe("getResponsiveImage sizes", () => {
  const plainHero = { src: `${DR}${HERO}`, width: 1905, height: 1064 };

  it("emits no srcSet when sizes is absent", () => {
    expect(getResponsiveImage(desertrock)).toStrictEqual(plainHero);
    expect(getResponsiveImage(desertrock, {})).toStrictEqual(plainHero);
  });

  it("emits no srcSet when sizes is blank", () => {
    expect(getResponsiveImage(desertrock, { sizes: "" })).toStrictEqual(plainHero);
    expect(getResponsiveImage(desertrock, { sizes: "  " })).toStrictEqual(plainHero);
  });

  it("returns sizes exactly as passed", () => {
    const sizes = " (min-width: 1024px) 50vw,  100vw ";
    expect(getResponsiveImage(desertrock, { sizes })?.sizes).toBe(sizes);
  });
});

describe("getResponsiveImage GIF and SVG", () => {
  it("emits no srcSet for a GIF with copies", () => {
    expect(getResponsiveImage(gif, { sizes: "100vw" })).toStrictEqual({
      src: `${EX}loader_5d1e2f3a4b.gif`,
      width: 1200,
      height: 800,
    });
  });

  it("emits no srcSet for an SVG, even one with copies", () => {
    // Synthetic: Strapi makes no copies of an SVG. This checks the mime alone decides.
    const svgWithCopies = {
      ...philSvg,
      width: 1200,
      height: 624,
      formats: {
        large: { url: "/uploads/large_logo_f940798b22.png", width: 1000, height: 520, size: 40 },
        small: { url: "/uploads/small_logo_f940798b22.png", width: 500, height: 260, size: 12 },
      },
    };
    expect(getResponsiveImage(svgWithCopies, { sizes: "100vw" })).toStrictEqual({
      src: "/uploads/logo_f940798b22.svg",
      width: 1200,
      height: 624,
    });
  });

  it("decides by mime: a GIF whose URL has no .gif still gets no srcSet", () => {
    expect(
      getResponsiveImage({ ...gif, url: `${EX}loader?v=2` }, { sizes: "100vw" }),
    ).toStrictEqual({ src: `${EX}loader?v=2`, width: 1200, height: 800 });
  });

  it("decides by mime: a JPEG whose URL ends in .gif or .svg still gets a srcSet", () => {
    expect(getResponsiveImage({ ...heroAttrs, url: `${DR}hero.gif` }, { sizes: "100vw" })?.srcSet).toBe(
      `${DR}thumbnail_${HERO} 245w, ` +
        `${DR}small_${HERO} 500w, ` +
        `${DR}medium_${HERO} 750w, ` +
        `${DR}large_${HERO} 1000w, ` +
        `${DR}hero.gif 1905w`,
    );
    expect(getResponsiveImage({ ...heroAttrs, url: `${DR}hero.svg` }, { sizes: "100vw" })?.srcSet).toBe(
      `${DR}thumbnail_${HERO} 245w, ` +
        `${DR}small_${HERO} 500w, ` +
        `${DR}medium_${HERO} 750w, ` +
        `${DR}large_${HERO} 1000w, ` +
        `${DR}hero.svg 1905w`,
    );
  });

  it("matches the mime in any case", () => {
    expect(getResponsiveImage({ ...gif, mime: "IMAGE/GIF" }, { sizes: "100vw" })).toStrictEqual({
      src: `${EX}loader_5d1e2f3a4b.gif`,
      width: 1200,
      height: 800,
    });
  });

  it("does not skip an image whose mime is missing", () => {
    const { mime: _mime, ...noMime } = heroAttrs;
    expect(getResponsiveImage(noMime, { sizes: "100vw" })?.srcSet).toBe(HERO_SRCSET);
    expect(getResponsiveImage({ ...heroAttrs, mime: null }, { sizes: "100vw" })?.srcSet).toBe(HERO_SRCSET);
  });
});

describe("getResponsiveImage candidates", () => {
  const AS_WIDE_BELOW =
    `${EX}thumbnail_banner_0a1b2c3d4e.jpg 245w, ` +
    `${EX}small_banner_0a1b2c3d4e.jpg 500w, ` +
    `${EX}medium_banner_0a1b2c3d4e.jpg 750w, `;

  it("puts a lighter copy as wide as the original in its place; src stays the original", () => {
    expect(getResponsiveImage(asWide, { sizes: "100vw" })).toStrictEqual({
      src: `${EX}banner_0a1b2c3d4e.jpg`,
      srcSet: `${AS_WIDE_BELOW}${EX}large_banner_0a1b2c3d4e.jpg 1000w`,
      sizes: "100vw",
      width: 1000,
      height: 563,
    });
  });

  it("keeps the original over a copy as wide that is not lighter", () => {
    const withLarge = (size: number | null) => ({
      ...asWide,
      formats: { ...asWide.formats, large: { ...asWide.formats.large, size } },
    });
    for (const size of [140, 200]) {
      expect(getResponsiveImage(withLarge(size), { sizes: "100vw" })?.srcSet).toBe(
        `${AS_WIDE_BELOW}${EX}banner_0a1b2c3d4e.jpg 1000w`,
      );
    }
  });

  it("keeps the original over a copy as wide when either size is missing", () => {
    const largeNoSize = {
      ...asWide,
      formats: { ...asWide.formats, large: { ...asWide.formats.large, size: null } },
    };
    for (const media of [{ ...asWide, size: null }, largeNoSize]) {
      expect(getResponsiveImage(media, { sizes: "100vw" })?.srcSet).toBe(
        `${AS_WIDE_BELOW}${EX}banner_0a1b2c3d4e.jpg 1000w`,
      );
    }
  });

  it("keeps the lighter of two copies of the same width", () => {
    expect(getResponsiveImage(equalWidths, { sizes: "100vw" })?.srcSet).toBe(
      `${EX}thumbnail_stage_9f8e7d6c5b.jpg 245w, ` +
        `${EX}small_stage_9f8e7d6c5b.jpg 500w, ` +
        `${EX}tablet_stage_9f8e7d6c5b.jpg 750w, ` +
        `${EX}large_stage_9f8e7d6c5b.jpg 1000w, ` +
        `${EX}stage_9f8e7d6c5b.jpg 1600w`,
    );
  });

  it("keeps the first of two copies of the same width in formats order when a size is missing", () => {
    const tabletNoSize = {
      ...equalWidths,
      formats: { ...equalWidths.formats, tablet: { ...equalWidths.formats.tablet, size: null } },
    };
    expect(getResponsiveImage(tabletNoSize, { sizes: "100vw" })?.srcSet).toContain(
      `${EX}medium_stage_9f8e7d6c5b.jpg 750w`,
    );
  });

  it("compares each copy with the last one kept, not the next wider copy", () => {
    // medium 260 (50) outweighs the original (40): dropped. small 255 (45) is lighter
    // than medium but heavier than the original, the last kept: dropped. large 250 (30) kept.
    expect(getResponsiveImage(lastKept, { sizes: "100vw" })?.srcSet).toBe(
      `${EX}large_badge_3e4f5a6b7c.png 250w, ${EX}badge_3e4f5a6b7c.png 300w`,
    );
  });

  it("drops a copy exactly as heavy as the last one kept", () => {
    // Derived from a real fixture: the thumbnail given the original's own size, 8.78.
    const sameSize = {
      ...iteThumbOnly,
      formats: { thumbnail: { ...iteThumbOnly.formats.thumbnail, size: 8.78 } },
    };
    expect(getResponsiveImage(sameSize, { sizes: "50vw" })).toStrictEqual({
      src: `${ITE}banner_8398644d58_5f5003258e.webp`,
      width: 450,
      height: 375,
    });
  });

  it("never drops for weight when the original's size is null", () => {
    expect(getResponsiveImage({ ...amala, size: null }, { sizes: "100vw" })?.srcSet).toBe(
      `${AM}thumbnail_${AM_IMG} 234w, ` +
        `${AM}small_${AM_IMG} 500w, ` +
        `${AM}medium_${AM_IMG} 750w, ` +
        `${AM}large_${AM_IMG} 1000w, ` +
        `${AM}${AM_IMG} 7952w`,
    );
  });

  it("never drops for weight when the last kept copy's size is null", () => {
    // large (727.73) would outweigh the original; without its size it is kept, and
    // medium (433.33) is compared with large, whose size is now unknown: kept too.
    const pngNoLargeSize = {
      ...itePng,
      formats: { ...itePng.formats, large: { ...itePng.formats.large, size: null } },
    };
    expect(getResponsiveImage(pngNoLargeSize, { sizes: "50vw" })?.srcSet).toBe(
      `${ITE}thumbnail_2_3b1f61fb6f.png 245w, ` +
        `${ITE}small_2_3b1f61fb6f.png 500w, ` +
        `${ITE}medium_2_3b1f61fb6f.png 750w, ` +
        `${ITE}large_2_3b1f61fb6f.png 1000w, ` +
        `${ITE}2_3b1f61fb6f.png 1200w`,
    );
  });

  it("ignores copies without a non-empty url and a width above 0", () => {
    const f = heroAttrs.formats;
    const media = {
      ...heroAttrs,
      formats: {
        large: null,
        medium: { ...f.medium, url: "" },
        small: { ...f.small, width: null, size: null },
        xlarge: { ...f.large, width: 0, size: null },
        thumbnail: f.thumbnail,
      },
    };
    expect(getResponsiveImage(media, { sizes: "100vw" })?.srcSet).toBe(
      `${DR}thumbnail_${HERO} 245w, ${DR}${HERO} 1905w`,
    );
  });

  it("emits no srcSet when every copy is dropped", () => {
    const heavyOnly = {
      ...itePng,
      formats: { large: itePng.formats.large, medium: itePng.formats.medium },
    };
    expect(getResponsiveImage(heavyOnly, { sizes: "50vw" })).toStrictEqual({
      src: `${ITE}2_3b1f61fb6f.png`,
      width: 1200,
      height: 600,
    });
  });

  it("percent-encodes whitespace in srcSet URLs only", () => {
    expect(getResponsiveImage(spaced, { sizes: "100vw" })).toStrictEqual({
      src: `${EX}hero image final_7c1d2e3f4a.jpg`,
      srcSet:
        `${EX}thumbnail_hero%20image%20final_7c1d2e3f4a.jpg 234w, ` +
        `${EX}small_hero%20image%20final_7c1d2e3f4a.jpg 500w, ` +
        `${EX}medium_hero%20image%20final_7c1d2e3f4a.jpg 750w, ` +
        `${EX}large_hero%20image%20final_7c1d2e3f4a.jpg 1000w, ` +
        `${EX}hero%20image%20final_7c1d2e3f4a.jpg 1600w`,
      sizes: "100vw",
      width: 1600,
      height: 1067,
    });
  });
});

describe("getResponsiveImage maxWidth", () => {
  // Synthetic: the real amala original with WebP copies as a Strapi plugin would add them.
  const webp = (w: number, h: number, size: number) => ({
    url: `${AM}webp_${w}_${AM_IMG.replace(".jpg", ".webp")}`,
    width: w,
    height: h,
    size,
    mime: "image/webp",
  });
  const amalaWebp = {
    ...amala,
    formats: {
      ...amala.formats,
      webp_2560: webp(2560, 1707, 420),
      webp_1920: webp(1920, 1281, 260),
      webp_1440: webp(1440, 960, 160),
      webp_1000: webp(1000, 667, 85),
      webp_750: webp(750, 500, 52),
      webp_500: webp(500, 334, 26),
    },
  };
  const W = (w: number) => `${AM}webp_${w}_${AM_IMG.replace(".jpg", ".webp")} ${w}w`;
  const UP_TO_1920 = [`${AM}thumbnail_${AM_IMG} 234w`, W(500), W(750), W(1000), W(1440), W(1920)];

  it("drops the original by default once a 2560w copy exists, and prefers lighter WebP copies", () => {
    expect(getResponsiveImage(amalaWebp, { sizes: "100vw" })).toStrictEqual({
      src: `${AM}${AM_IMG}`,
      srcSet: [...UP_TO_1920, W(2560)].join(", "),
      sizes: "100vw",
      width: 7952,
      height: 5304,
    });
  });

  it("keeps every candidate with maxWidth Infinity", () => {
    expect(getResponsiveImage(amalaWebp, { sizes: "100vw", maxWidth: Infinity })?.srcSet).toBe(
      [...UP_TO_1920, W(2560), `${AM}${AM_IMG} 7952w`].join(", "),
    );
  });

  it("keeps the narrowest candidate at least maxWidth wide and drops the wider ones", () => {
    expect(getResponsiveImage(amalaWebp, { sizes: "100vw", maxWidth: 1920 })?.srcSet).toBe(
      UP_TO_1920.join(", "),
    );
    expect(getResponsiveImage(amalaWebp, { sizes: "100vw", maxWidth: 1600 })?.srcSet).toBe(
      UP_TO_1920.join(", "),
    );
    expect(getResponsiveImage(amalaWebp, { sizes: "100vw", maxWidth: 3000 })?.srcSet).toBe(
      [...UP_TO_1920, W(2560), `${AM}${AM_IMG} 7952w`].join(", "),
    );
  });

  it("falls back to 2560 for a maxWidth that is not a number above 0", () => {
    const expected = [...UP_TO_1920, W(2560)].join(", ");
    for (const maxWidth of [0, -1, Number.NaN, "1920" as unknown as number]) {
      expect(getResponsiveImage(amalaWebp, { sizes: "100vw", maxWidth })?.srcSet).toBe(expected);
    }
  });

  it("emits a single-copy srcSet when the cap leaves one copy", () => {
    const wide = {
      url: `${EX}wide_1a2b3c4d5e.jpg`,
      width: 3000,
      height: 2000,
      size: 900,
      mime: "image/jpeg",
      formats: { webp_2560: { url: `${EX}webp_2560_wide_1a2b3c4d5e.webp`, width: 2560, height: 1707, size: 300 } },
    };
    expect(getResponsiveImage(wide, { sizes: "100vw" })).toStrictEqual({
      src: `${EX}wide_1a2b3c4d5e.jpg`,
      srcSet: `${EX}webp_2560_wide_1a2b3c4d5e.webp 2560w`,
      sizes: "100vw",
      width: 3000,
      height: 2000,
    });
  });

  it("emits a single-copy srcSet for a lighter copy as wide as a small original", () => {
    const tiny = {
      ...amalaTiny,
      size: 20,
      formats: { webp_104: { url: `${AM}webp_104_nature_dcc54ed23b.webp`, width: 104, height: 104, size: 4 } },
    };
    expect(getResponsiveImage(tiny, { sizes: "104px" })).toStrictEqual({
      src: `${AM}nature_dcc54ed23b.png`,
      srcSet: `${AM}webp_104_nature_dcc54ed23b.webp 104w`,
      sizes: "104px",
      width: 104,
      height: 104,
    });
  });
});

describe("getResponsiveImage urlBuilder", () => {
  const byWidth: UrlBuilder = (src, width) => `${src}?w=${width}`;

  it("builds every srcSet URL and src from (media.url, width, media)", () => {
    const builder = vi.fn(byWidth);
    expect(getResponsiveImage(desertrock, { sizes: "100vw", urlBuilder: builder })).toStrictEqual({
      src: `${DR}${HERO}?w=1905`,
      srcSet:
        `${DR}${HERO}?w=245 245w, ` +
        `${DR}${HERO}?w=500 500w, ` +
        `${DR}${HERO}?w=750 750w, ` +
        `${DR}${HERO}?w=1000 1000w, ` +
        `${DR}${HERO}?w=1905 1905w`,
      sizes: "100vw",
      width: 1905,
      height: 1064,
    });

    // once per kept candidate, once for src
    expect(builder).toHaveBeenCalledTimes(6);
    for (const [src, , media] of builder.mock.calls) {
      expect(src).toBe(`${DR}${HERO}`);
      expect(media).toBe(heroAttrs);
    }
    expect(builder.mock.calls.map(([, width]) => width).sort((a, b) => a - b)).toEqual([
      245, 500, 750, 1000, 1905, 1905,
    ]);
  });

  it("builds only the candidates Strapi's copies leave", () => {
    expect(getResponsiveImage(itePng, { sizes: "50vw", urlBuilder: byWidth })?.srcSet).toBe(
      `${ITE}2_3b1f61fb6f.png?w=245 245w, ` +
        `${ITE}2_3b1f61fb6f.png?w=500 500w, ` +
        `${ITE}2_3b1f61fb6f.png?w=1200 1200w`,
    );
  });

  it("percent-encodes whitespace in built srcSet URLs, not in src", () => {
    const image = getResponsiveImage(spaced, { sizes: "100vw", urlBuilder: byWidth });
    expect(image?.src).toBe(`${EX}hero image final_7c1d2e3f4a.jpg?w=1600`);
    expect(image?.srcSet).toBe(
      `${EX}hero%20image%20final_7c1d2e3f4a.jpg?w=234 234w, ` +
        `${EX}hero%20image%20final_7c1d2e3f4a.jpg?w=500 500w, ` +
        `${EX}hero%20image%20final_7c1d2e3f4a.jpg?w=750 750w, ` +
        `${EX}hero%20image%20final_7c1d2e3f4a.jpg?w=1000 1000w, ` +
        `${EX}hero%20image%20final_7c1d2e3f4a.jpg?w=1600 1600w`,
    );
  });

  it("is never called when no srcSet is emitted", () => {
    const builder = vi.fn(byWidth);
    const urlBuilder = builder;

    // no usable width or height
    expect(getResponsiveImage(`${DR}${HERO}`, { sizes: "100vw", urlBuilder })).toStrictEqual({
      src: `${DR}${HERO}`,
    });
    expect(getResponsiveImage(philAvif, { sizes: "100vw", urlBuilder })).toStrictEqual({
      src: "/uploads/logoipsum_423_3774ffad17.avif",
    });
    // GIF or SVG
    expect(getResponsiveImage(gif, { sizes: "100vw", urlBuilder })).toStrictEqual({
      src: `${EX}loader_5d1e2f3a4b.gif`,
      width: 1200,
      height: 800,
    });
    expect(getResponsiveImage(philSvg, { sizes: "100vw", urlBuilder })).toStrictEqual({
      src: "/uploads/logo_f940798b22.svg",
      width: 173,
      height: 90,
    });
    // no sizes
    expect(getResponsiveImage(desertrock, { urlBuilder })).toStrictEqual({
      src: `${DR}${HERO}`,
      width: 1905,
      height: 1064,
    });
    expect(getResponsiveImage(desertrock, { sizes: " ", urlBuilder })).toStrictEqual({
      src: `${DR}${HERO}`,
      width: 1905,
      height: 1064,
    });
    // one candidate
    expect(getResponsiveImage(amalaTiny, { sizes: "104px", urlBuilder })).toStrictEqual({
      src: `${AM}nature_dcc54ed23b.png`,
      width: 104,
      height: 104,
    });

    expect(builder).not.toHaveBeenCalled();
  });
});
