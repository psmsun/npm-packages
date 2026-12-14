/**
 * One of Strapi's resized copies (`formats.thumbnail`, `small`, `medium`,
 * `large`). Strapi returns more fields (name, hash, ext, path, sizeInBytes);
 * only these are read.
 */
export interface StrapiMediaFormat {
  url: string;
  width?: number | null;
  height?: number | null;
  size?: number | null;
  mime?: string | null;
}

/**
 * A Strapi media object: a v5 relation as returned, or a v4 relation's
 * `attributes`. Strapi returns more fields (documentId, name, hash, ext,
 * provider…); only these are read.
 */
export interface StrapiMedia {
  url: string;
  alternativeText?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
  // Strapi reports KB; only compared, never displayed
  size?: number | null;
  mime?: string | null;
  formats?: Record<string, StrapiMediaFormat | null | undefined> | null;
}

/** A v4 entity, as found inside `{ data }` or in a v4 `data` array. */
export interface StrapiV4Entity {
  id?: string | number | null;
  attributes?: StrapiMedia | null;
}

/**
 * Everything a site passes for an image today: a plain URL, a v5 media object,
 * a v4 entity or a v4 relation.
 */
export type MediaInput =
  | string
  | StrapiMedia
  | StrapiV4Entity
  | { data?: StrapiV4Entity | null }
  | null
  | undefined;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isMedia = (value: unknown): value is StrapiMedia =>
  isObject(value) && typeof value.url === "string" && value.url !== "";

/**
 * Resolves any `MediaInput` to the media object itself, or `null` when there
 * is no usable URL.
 *
 * A v5 media object comes back as the same reference, never a copy. A string
 * becomes `{ url }` so call sites still passing a URL keep working.
 */
export function toMedia(input: MediaInput): StrapiMedia | null {
  if (typeof input === "string") return input.trim() ? { url: input } : null;

  let media: unknown = input;
  // v4 relation: { data: { id, attributes } } or { data: null }
  if (isObject(media) && "data" in media) media = media.data;
  // v4 entity: { id, attributes }, as desertrock passes from `data` arrays
  if (isObject(media) && "attributes" in media) media = media.attributes;

  return isMedia(media) ? media : null;
}
