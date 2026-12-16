import { toMedia, type MediaInput, type StrapiMedia, type StrapiMediaFormat } from "./media.js";

/**
 * Builds the URL for one width of an image, e.g. a CDN resizer. Called with the
 * original's URL, the candidate's width and the whole media object.
 */
export type UrlBuilder = (src: string, width: number, media: StrapiMedia) => string;

export interface ResponsiveImageOptions {
  /** The slot's `sizes` attribute. Without it no `srcSet` is emitted. */
  sizes?: string;
  /** Replaces every URL, `src` included, when a `srcSet` is emitted. */
  urlBuilder?: UrlBuilder;
  /**
   * Candidates wider than the narrowest one at least this wide leave the
   * `srcSet`. Default 2560; `Infinity` keeps every candidate.
   */
  maxWidth?: number;
}

/** The attributes an `<img>` needs. Absent keys are left off, never `undefined`. */
export interface ResponsiveImage {
  src: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
}

interface Candidate {
  url: string;
  width: number;
  size?: number | null;
}

const isDimension = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const isSize = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

// A GIF's resized copies can lose the animation; an SVG scales on its own.
const NO_SRCSET_MIME = ["image/svg+xml", "image/gif"];

const DEFAULT_MAX_WIDTH = 2560;

// A size that was not selected never drops a candidate.
const isHeavier = (candidate: Candidate, wider: Candidate): boolean =>
  isSize(candidate.size) && isSize(wider.size) && candidate.size >= wider.size;

const isLighter = (a: Candidate, b: Candidate): boolean =>
  isSize(a.size) && isSize(b.size) && a.size < b.size;

// A srcset is split on whitespace, so a raw space would cut a URL in two.
const encodeWhitespace = (url: string): string => url.replace(/\s/g, encodeURIComponent);

const lighterFirst = (a: Candidate, b: Candidate): number =>
  isSize(a.size) && isSize(b.size) ? a.size - b.size : 0;

/**
 * The original (or a lighter copy of its own width) first, then the copies
 * from widest to narrowest. A copy is kept only when it is narrower than the
 * last one kept and, where both sizes are known, lighter: a PNG copy can weigh
 * more than its original. Then everything wider than the narrowest candidate
 * at least `maxWidth` wide is dropped.
 */
const pickCandidates = (
  media: StrapiMedia,
  original: Candidate,
  maxWidth: number,
): Candidate[] => {
  const formats: Record<string, StrapiMediaFormat | null | undefined> = media.formats ?? {};

  const copies = Object.values(formats)
    .flatMap((format): Candidate[] =>
      typeof format?.url === "string" && format.url !== "" && isDimension(format.width)
        ? [{ url: format.url, width: format.width, size: format.size }]
        : [],
    )
    .sort((a, b) => b.width - a.width || lighterFirst(a, b));

  const ownWidth = copies.find((copy) => copy.width === original.width);
  const kept: Candidate[] = [ownWidth && isLighter(ownWidth, original) ? ownWidth : original];

  for (const copy of copies) {
    const last = kept[kept.length - 1];
    if (copy.width >= last.width || isHeavier(copy, last)) continue;
    kept.push(copy);
  }

  let cap = 0;
  for (let i = 0; i < kept.length; i++) if (kept[i].width >= maxWidth) cap = i;

  return kept.slice(cap);
};

/**
 * Turns a Strapi media object into `<img>` attributes, with a `srcSet` built
 * from Strapi's own resized copies (`formats.thumbnail`, `small`, `medium`,
 * `large`).
 *
 * A `srcSet` is emitted only when the caller passes `sizes`: without it the
 * browser assumes `100vw`, so an image styled `width: auto` would grow to the
 * viewport. Every other case returns the original alone, so a call site can be
 * converted before its `sizes` is written.
 *
 * @param input   a media object (v4 or v5), a v4 relation, a URL string, or nothing
 * @param options `sizes` for the slot; `urlBuilder` to replace Strapi's URLs
 * @returns `null` when there is no URL to render
 */
export function getResponsiveImage(
  input: MediaInput,
  options?: ResponsiveImageOptions,
): ResponsiveImage | null {
  const media = toMedia(input);
  if (!media) return null;

  const src = media.url;
  const { width, height } = media;

  // A URL string, an AVIF upload or a video: nothing to size or choose from.
  if (!isDimension(width) || !isDimension(height)) return { src };

  const plain: ResponsiveImage = { src, width, height };

  if (typeof media.mime === "string" && NO_SRCSET_MIME.includes(media.mime.toLowerCase())) {
    return plain;
  }

  const { sizes, urlBuilder, maxWidth } = options ?? {};
  if (typeof sizes !== "string" || sizes.trim() === "") return plain;

  const original: Candidate = { url: media.url, width, size: media.size };
  const kept = pickCandidates(
    media,
    original,
    typeof maxWidth === "number" && maxWidth > 0 ? maxWidth : DEFAULT_MAX_WIDTH,
  );
  // The original alone is no choice; a single lighter copy still beats `src`.
  if (kept.length === 1 && kept[0] === original) return plain;

  const urlFor = (candidate: Candidate): string =>
    urlBuilder ? urlBuilder(media.url, candidate.width, media) : candidate.url;

  const srcSet = kept
    .slice()
    .reverse()
    .map((candidate) => `${encodeWhitespace(urlFor(candidate))} ${candidate.width}w`)
    .join(", ");

  return {
    src: urlBuilder ? urlBuilder(media.url, width, media) : src,
    srcSet,
    sizes,
    width,
    height,
  };
}
