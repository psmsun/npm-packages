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

// A size that was not selected never drops a candidate.
const isHeavier = (candidate: Candidate, wider: Candidate): boolean =>
  isSize(candidate.size) && isSize(wider.size) && candidate.size >= wider.size;

// A srcset is split on whitespace, so a raw space would cut a URL in two.
const encodeWhitespace = (url: string): string => url.replace(/\s/g, encodeURIComponent);

/**
 * The original first, then Strapi's copies from widest to narrowest. A copy is
 * kept only when it is narrower than the last one kept and, where both sizes
 * are known, lighter: a PNG copy can weigh more than its original.
 */
const pickCandidates = (media: StrapiMedia, width: number): Candidate[] => {
  const formats: Record<string, StrapiMediaFormat | null | undefined> = media.formats ?? {};

  const copies = Object.values(formats)
    .flatMap((format): Candidate[] =>
      typeof format?.url === "string" && format.url !== "" && isDimension(format.width)
        ? [{ url: format.url, width: format.width, size: format.size }]
        : [],
    )
    .sort((a, b) => b.width - a.width);

  const kept: Candidate[] = [{ url: media.url, width, size: media.size }];

  for (const copy of copies) {
    const last = kept[kept.length - 1];
    if (copy.width >= last.width || isHeavier(copy, last)) continue;
    kept.push(copy);
  }

  return kept;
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

  const { sizes, urlBuilder } = options ?? {};
  if (typeof sizes !== "string" || sizes.trim() === "") return plain;

  const kept = pickCandidates(media, width);
  if (kept.length < 2) return plain;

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
