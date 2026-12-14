import type { ResponsiveImage } from "./responsive.js";

/** Props for a `<link>` that preloads an image. */
export interface PreloadProps {
  rel: "preload";
  as: "image";
  href?: string;
  imageSrcSet?: string;
  imageSizes?: string;
}

/**
 * Props for a `<link rel="preload">` matching an image exactly. Pass the same
 * `getResponsiveImage` result the `<img>` renders: a preload whose srcset or
 * sizes differ from the `<img>` downloads the image twice.
 *
 * With a `srcSet` there is no `href`, as next/image does, so a browser without
 * `imagesrcset` support does not fetch the original as well.
 *
 * @returns `null` when there is no image
 */
export function getPreloadProps(image: ResponsiveImage | null): PreloadProps | null {
  if (!image) return null;

  if (image.srcSet) {
    return { rel: "preload", as: "image", imageSrcSet: image.srcSet, imageSizes: image.sizes };
  }

  return { rel: "preload", as: "image", href: image.src };
}
