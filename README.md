# @prismetic packages

Monorepo for Prismetic's published npm packages. Managed with [npm workspaces](https://docs.npmjs.com/cli/using-npm/workspaces); each package is versioned and released independently.

## Packages

| Package | Description |
| --- | --- |
| [`@prismetic/article-filters`](./article-filters) | Topic / year / sort filtering for CMS article lists — React 19 / Next 16 |
| [`@prismetic/date-utils`](./date-utils) | Date and time formatting with moment's tokens, without moment, plus `Intl` for other locales |
| [`@prismetic/form-utils`](./form-utils) | NeverBounce email gating for embedded ActiveCampaign forms — React 19 / Next 16 |
| [`@prismetic/i18n-utils`](./i18n-utils) | Locale config, locale-aware paths and a React locale provider for sites with more than one locale — React 18+ / Next 16 |
| [`@prismetic/image-utils`](./image-utils) | Responsive `src` / `srcSet` / `sizes` from Strapi's own resized copies, for statically exported Next.js sites with unoptimized images |
| [`@prismetic/link-utils`](./link-utils) | CMS href normalisation — bare domains, external targets, static-file prefetch |
| [`@prismetic/next-preview-core`](./next-preview-core) | Hybrid static/preview architecture for Next.js + Strapi — React Query provider and live-preview HOC — React 18+ / TanStack Query 5 |
| [`@prismetic/seo-utils`](./seo-utils) | Next.js metadata, JSON-LD and sitemap noIndex helpers for Strapi-backed sites — React 19 / Next 16 |
| [`@prismetic/social-embed-utils`](./social-embed-utils) | LinkedIn, Instagram and YouTube embed URLs from CMS-pasted snippets, Instagram's crop and height messages, and a YouTube click-to-play web component |
| [`@prismetic/text-utils`](./text-utils) | Render `[label](url)` links in plain-text CMS fields; demote rich-text `<h1>`s — React 19 / Next 16 |
| [`@prismetic/typography`](./typography) | `Title` heading with size-mapped tags and `//` / `##` accent markers for CMS titles — React 18+ / Tailwind v4 |
| [`@prismetic/video-utils`](./video-utils) | YouTube and VK video ID extraction utilities |

## Development

```bash
npm install              # installs all workspaces into one hoisted node_modules
npm run test --workspaces --if-present
npm run build --workspaces --if-present
```

## Releasing

Versions are independent — never bump packages in lockstep. Publish one package at a time with the `-w` flag so the wrong workspace can't be published by accident:

```bash
npm version patch -w form-utils
npm publish -w form-utils
```

Each package's `prepublishOnly` hook runs its tests and build before the tarball is created.

## License

MIT
