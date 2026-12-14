# @prismetic/image-utils

> Built for Prismetic's statically exported Next.js sites (Red Sea fleet, amala,
> ITE, philantrophy). They all build with `output: "export"` and
> `images.unoptimized: true`, so no page has a `srcset` and every visitor
> downloads the full-size Strapi original.

Responsive `src`, `srcSet`, `sizes`, `width` and `height` from the resized copies
Strapi already makes on upload (`formats.thumbnail`, `small`, `medium`, `large`).
Pure functions: each site keeps its own image component and look.

On the desertrock hero that is 81.58 KB for the original, 32.33 KB for the
`large` copy and 11.83 KB for `small`.

## Install

```bash
npm install @prismetic/image-utils
```

## Requirements

| | |
| --- | --- |
| Dependencies | none |
| Peer dependencies | **none at all**, not even React |
| Next.js | not a peer dep, never imported: this returns props, it does not render |
| Module format | ESM |
| Side effects | none at import; `"sideEffects": false` |

Because it only computes props, it runs anywhere: a server or client component,
the App or Pages Router, JavaScript or TypeScript.

## Quick start

```ts
import { getResponsiveImage } from "@prismetic/image-utils";

getResponsiveImage(section.Image, { sizes: "100vw" });
// {
//   src:    "https://…/Screenshot_…_61d8fcbafe.jpg",
//   srcSet: "https://…/thumbnail_Screenshot_…_61d8fcbafe.jpg 245w, " +
//           "https://…/small_Screenshot_…_61d8fcbafe.jpg 500w, " +
//           "https://…/medium_Screenshot_…_61d8fcbafe.jpg 750w, " +
//           "https://…/large_Screenshot_…_61d8fcbafe.jpg 1000w, " +
//           "https://…/Screenshot_…_61d8fcbafe.jpg 1905w",
//   sizes:  "100vw",
//   width:  1905,
//   height: 1064,
// }

getResponsiveImage(section.Image);       // no sizes: { src, width, height }, no srcSet
getResponsiveImage("/uploads/logo.png"); // a plain URL: { src }
getResponsiveImage(null);                // null
```

Keys that don't apply are left off, never set to `undefined`, so the result
spreads straight onto an `<img>`.

### Select the media fields

Each site must add these fields to its media selection. No site selects
`width`, `height`, `mime`, `size` or `formats` today, and without them there is
nothing to build a `srcSet` from:

```graphql
# Strapi v5 (flat), e.g. ITE's shared media fragment
url alternativeText caption width height mime size formats

# Strapi v4 (desertrock, shebara, thuwal)
Image { data { id attributes { url alternativeText caption width height mime size formats } } }
```

| Field missing | Effect |
| --- | --- |
| `width` or `height` | `{ src }` only |
| `formats` | no `srcSet` |
| `mime` | a GIF with copies gets a `srcSet`, whose copies may not animate |
| `size` | copies heavier than a wider candidate are no longer dropped |

### Real-world usage

**Red Sea `VariableImage`** (desertrock style, v4 media, JavaScript). Pass the
media itself, such as `section.Image`, and the slot's `sizes`:

```jsx
import { useLocale } from "next-intl";
import { getResponsiveImage, toMedia } from "@prismetic/image-utils";
import { cn } from "@/lib/utils";

// <VariableImage media={section.Image} sizes="(min-width: 1024px) 50vw, 100vw" />
const VariableImage = ({
  media,
  sizes,
  className = "",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
  ...props
}) => {
  const locale = useLocale();
  const image = getResponsiveImage(media, { sizes });
  if (!image) return null;

  const { alternativeText, caption } = toMedia(media);
  const alt = (locale === "en" ? alternativeText : caption) || "desert-rock";

  // No blur placeholder: a server-rendered <img> cannot clear next/image's blur.
  return (
    <img
      {...image}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      className={cn("relative", className)}
      {...props}
    />
  );
};
```

Keep the existing next/image path for call sites that still pass `src`, and
convert them one at a time.

**ITE `VariableImage`** (v5 flat media, TypeScript):

```tsx
import type { ImgHTMLAttributes } from "react";
import { getResponsiveImage, type StrapiMedia } from "@prismetic/image-utils";
import { cn } from "@/lib/utils";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes" | "alt"> & {
  media: StrapiMedia | string | null | undefined;
  sizes?: string;
  label?: string;
  eager?: boolean;
};

const VariableImage = ({ media, sizes, label, eager, className, ...props }: Props) => {
  const image = getResponsiveImage(media, { sizes });
  if (!image) return null;

  const alt = (typeof media === "object" && media?.alternativeText) || label || "";

  return (
    <img
      {...image}
      alt={alt}
      className={cn("size-auto", className)}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      {...props}
    />
  );
};
```

A plain `<img>` loads eagerly by default, so `loading="lazy"` keeps next/image's
default. With `size-auto`, an image with a `srcSet` renders at its `sizes`
width, so write `sizes` as the width the image really takes.

**Preloading the LCP image.** The preload must come from the same
`getResponsiveImage` result as the `<img>`: the same media, `sizes` and
`urlBuilder`. A preload whose srcset or sizes differ from the `<img>` downloads
the image twice.

Pages Router, React 18 (Thuwal):

```jsx
import Head from "next/head";
import { getPreloadProps, getResponsiveImage } from "@prismetic/image-utils";

const Hero = ({ hero }) => {
  const image = getResponsiveImage(hero.Image, { sizes: "100vw" });
  const preload = getPreloadProps(image);

  return (
    <>
      <Head>{preload && <link key="lcp-image" {...preload} />}</Head>
      {/* React 18 warns on camelCase fetchPriority; write it in lowercase */}
      {image && <img {...image} alt="" loading="eager" fetchpriority="high" />}
    </>
  );
};
```

App Router, React 19:

```tsx
import { preload } from "react-dom";
import { getResponsiveImage } from "@prismetic/image-utils";

const image = getResponsiveImage(hero.Image, { sizes: "100vw" });
if (image) {
  preload(image.src, {
    as: "image",
    imageSrcSet: image.srcSet,
    imageSizes: image.sizes,
    fetchPriority: "high",
  });
}
```

React leaves `href` off by itself when `imageSrcSet` is set.

## API reference

### `getResponsiveImage(input, options?)`

```ts
getResponsiveImage(input: MediaInput, options?: ResponsiveImageOptions): ResponsiveImage | null
```

| param | type | |
| --- | --- | --- |
| `input` | `MediaInput` | a v5 media object, a v4 relation `{ data: { id, attributes } }`, a v4 entity `{ id, attributes }`, a URL string, `null` or `undefined` |
| `options.sizes` | `string \| undefined` | the slot's `sizes` attribute; returned exactly as passed |
| `options.urlBuilder` | `UrlBuilder \| undefined` | replaces every URL when a `srcSet` is emitted |

Returns `ResponsiveImage`:

```ts
interface ResponsiveImage {
  src: string;
  srcSet?: string;
  sizes?: string;
  width?: number;   // the original's
  height?: number;  // the original's
}
```

Rules, checked in this order:

| When | Returns | Why |
| --- | --- | --- |
| no URL: `null`, `undefined`, `""`, `"  "`, `{ data: null }`, `{ url: "" }` | `null` | nothing to render |
| `width` or `height` is not a finite number above 0 (a URL string, an AVIF upload, a video) | `{ src }` | the sampled AVIF and video uploads have no dimensions and no copies |
| `mime` is `image/svg+xml` or `image/gif`, in any case | `{ src, width, height }` | a GIF's resized copies can lose the animation; an SVG scales on its own. Decided by `mime`, never the URL. A missing `mime` is not skipped |
| `sizes` missing or blank | `{ src, width, height }` | without `sizes` the browser assumes `100vw`, so an image styled `width: auto` would grow to the viewport; unconverted call sites stay unchanged |
| fewer than two candidates are kept | `{ src, width, height }` | one candidate is no choice |
| otherwise | `{ src, srcSet, sizes, width, height }` | |

How candidates are kept:

- The candidates are the original plus every copy with a non-empty `url` and a
  `width` above 0, widest first.
- A copy is kept only when it is **narrower than the last one kept**. That drops
  a copy as wide as the original, and the second of two copies with the same
  width (the first in `formats` order wins).
- A copy is also dropped when it is **at least as heavy as the last one kept**,
  where both `size`s are numbers. A missing or `null` size on either side never
  drops a copy.
- Each `w` descriptor is the copy's real `width`, never its name. A portrait
  960×1280 gets `large` 750w, `medium` 562w, `small` 375w, `thumbnail` 117w.
- `srcSet` lists the kept candidates narrowest first as `"<url> <width>w"`, joined
  by `", "`. Whitespace in a `srcSet` URL is percent-encoded, because a srcset is
  split on whitespace. `src` is left as is.
- URLs are otherwise untouched: `/uploads/…` stays relative and `.PNG` stays
  uppercase.

Heavier copies happen with PNGs. ITE's `2_3b1f61fb6f.png` is 1200 px and
293.29 KB, but its `large` copy is 727.73 KB and `medium` 433.33 KB:

```ts
getResponsiveImage(pngMedia, { sizes: "50vw" }).srcSet;
// "…/thumbnail_2_3b1f61fb6f.png 245w, …/small_2_3b1f61fb6f.png 500w, …/2_3b1f61fb6f.png 1200w"
```

**`urlBuilder`** builds each URL from the original instead of using Strapi's
copies, e.g. for a CDN resizer once ops enables one:

```ts
type UrlBuilder = (src: string, width: number, media: StrapiMedia) => string;

getResponsiveImage(media, {
  sizes: "100vw",
  urlBuilder: (src, width) => `${src}?x-oss-process=image/resize,w_${width}`,
});
```

It is called with `(media.url, width, media)`: once per `srcSet` candidate with
that candidate's width, and once for `src` with the original's width. It is
never called when no `srcSet` is emitted. It changes the URLs, not the widths:
the candidates are still the widths of Strapi's copies, kept by the rules above.

---

### `getPreloadProps(image)`

```ts
getPreloadProps(image: ResponsiveImage | null): PreloadProps | null
```

Props for a `<link rel="preload">` matching a `getResponsiveImage` result.

```ts
getPreloadProps(getResponsiveImage(media, { sizes: "100vw" }));
// { rel: "preload", as: "image", imageSrcSet: "…", imageSizes: "100vw" }

getPreloadProps(getResponsiveImage(media));
// { rel: "preload", as: "image", href: "https://…/original.jpg" }

getPreloadProps(null); // null
```

With a `srcSet` there is no `href`, as next/image does, so a browser without
`imagesrcset` support does not fetch the original too. There is no
`fetchPriority`: React 18 warns on the camelCase prop.

### `toMedia(input)`

```ts
toMedia(input: MediaInput): StrapiMedia | null
```

Resolves any `MediaInput` to the media object, for reading `alternativeText`
or `caption`. `getResponsiveImage` calls it first.

| Input | Output |
| --- | --- |
| v5 media `{ url, … }` | the same object, not a copy |
| v4 relation `{ data: { id, attributes } }` | `attributes` |
| v4 entity `{ id, attributes }` | `attributes` |
| a non-empty string | `{ url: input }`, untrimmed |
| `""`, `"  "`, `null`, `undefined`, `{ data: null }`, anything without a non-empty `url` | `null` |

### Type exports

`StrapiMedia`, `StrapiMediaFormat`, `StrapiV4Entity`, `MediaInput`,
`ResponsiveImage`, `ResponsiveImageOptions`, `UrlBuilder`, `PreloadProps`. The
media types list only the fields read here. Strapi's other fields (`documentId`,
`hash`, `ext`, `sizeInBytes`, …) pass without a cast.

## Limits

- **Wide slots still load the original.** Strapi's copies fit inside 245×156,
  500, 750 and 1000 px boxes, so the largest is 1000 px. Any slot needing more
  than 1000 device pixels gets the original. Extra breakpoints in Strapi's
  config only apply to new uploads.
- **3× phones may load the original.** A `100vw` image on a 390 px wide 3× phone
  needs about 1170 px, more than the `large` copy. A browser that picks the
  smallest sufficient candidate (Firefox) then loads the original. Pilots should
  measure on iPhone Safari too.
- **No WebP or AVIF conversion.** A copy keeps the original's format.
- **`size` must be selected** for the heavier-copy rule. Without it, a PNG copy
  heavier than the original stays in the `srcSet`.
- **GIF and SVG get no `srcSet`.**
- **Relative URLs are not prefixed.** If the site prefixes media URLs with its
  CMS origin (philantrophy's `/uploads/…`), apply its helper to `url` and every
  `formats.*.url` first, then call `getResponsiveImage`.
- **`sizes` is not checked.** Writing a correct `sizes` for each slot (hero,
  grid, card, carousel) is the site's work.

## Development

```bash
npm test -w image-utils     # vitest — 51 tests
npm run build -w image-utils
```

The tests run every rule above against real CMS responses from desertrock (v4),
amala and philantrophy (v5) and ITE prod and regional. The responses are
copied verbatim into `src/__fixtures__/` and listed in its README. Every
expected `srcSet` is written out by hand from the fixture numbers. Synthetic
fixtures, marked as such, cover what the real data lacks: a GIF, a copy as wide
as the original, equal widths, spaces in URLs, and a copy lighter than the next
wider copy but heavier than the last one kept. Each rule was broken by hand and
turned a test red.
