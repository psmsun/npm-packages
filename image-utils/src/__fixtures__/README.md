Media fixtures for the tests. Not shipped (see `files` in package.json) and not
compiled (see `exclude` in tsconfig.json).

## Real

Each file is one media object copied verbatim, every field as the CMS returned it,
from GraphQL responses captured on 2026-12-14. Nothing was added, removed or
reordered.

| Fixture | Project | Captured response | Path in the response |
| --- | --- | --- | --- |
| `desertrock-v4.json` | desertrock (Strapi v4) | `desertrock-v4.json` | `data.homepage.data.attributes.HeroSection.Image` (keeps the `{ data: { id, attributes } }` wrapper) |
| `desertrock-v4-logo-avif.json` | desertrock (Strapi v4) | `desertrock-v4.json` | `data.homepage.data.attributes.HeroSection.LogoImage` |
| `desertrock-v4-video.json` | desertrock (Strapi v4) | `desertrock-v4.json` | `data.homepage.data.attributes.HeroSection.Video` |
| `amala-v5-jpeg.json` | amala (Strapi v5), Arabic locale | `amala3ar.json` | `data.homepage.Sections.1.Section01Images.0` (no `size` selected) |
| `amala-v5-tiny-png.json` | amala (Strapi v5), Arabic locale | `amala3ar.json` | `data.homepage.Sections.3.TextBlock02Data.0.Icon` |
| `ite-portrait-webp.json` | ITE Mosbuild, prod CMS | `prod-mosb.json` | `data.mosBuildArticles.100.Image` |
| `ite-png-heavier-copies.json` | ITE Pharmtech, prod CMS | `prod-pharm2.json` | `data.pharmtechV2Articles.0.Image` |
| `ite-thumbnail-only-webp.json` | ITE Pharmtech, prod CMS | `prod-pharm2.json` | `data.pharmtechV2Articles.23.Image` |
| `ite-uppercase-png.json` | ITE Mosbuild, regional CMS | `reg-mosb2.json` | `data.mosBuildArticles.53.Image` |
| `phil-avif-null-dims.json` | philantrophy (Strapi v5) | `phil.json` | `data.home.data.homepage.Sections.2.Images.0` |
| `phil-svg.json` | philantrophy (Strapi v5) | `phil.json` | `data.nav.data.navBar.Logo` |
| `phil-relative-webp.json` | philantrophy (Strapi v5) | `phil.json` | `data.home.data.homepage.Hero.BackgroundImage` |

## Synthetic

Written by hand for cases the captured data has none of. Shaped like a Strapi v5
media object; the numbers are chosen to separate one rule from another.

| Fixture | Case |
| --- | --- |
| `synthetic-gif.json` | a GIF with copies (no GIF exists in the samples) |
| `synthetic-format-as-wide.json` | a copy as wide as the original |
| `synthetic-equal-widths.json` | two copies of the same width (`medium` and `tablet`, 750) |
| `synthetic-space-in-url.json` | URLs containing spaces |
| `synthetic-last-kept.json` | original 300, `medium` 260, `small` 255, `large` 250: `small` is lighter than the next wider copy (`medium`) but heavier than the last one kept (the original), so it is dropped |
