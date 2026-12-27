# Architecture

Every page is rendered to HTML at build time. There is no server, database, analytics or cookie. Only `/game` loads JavaScript.

```text
src/pages/            routes, sitemap
src/layouts/          shared page shell
src/components/       header, footer, metadata, lists
src/styles/           design tokens and global styles
src/content/          projects/*.md (case studies), archive.json (older projects)
src/content.config.ts content collections
src/data/             site settings and professional profile
src/lib/              schemas, metadata and collection helpers
src/game/             Snake: rules, DOM adapter, styles
public/               files copied as they are
tests/unit, tests/e2e automated tests
deploy/nginx/         example server configuration
```

## Adding content

**Case study:** add `src/content/projects/<slug>.md`. The file name becomes the URL. The schema is in `src/lib/projectSchema.ts`.

- `contentStatus: in-preparation` lets unconfirmed facts be left out. The page is marked `noindex` and omitted from the sitemap.
- `contentStatus: published` requires `role`, `projectStatus`, `startDate` and at least one technology, or the build fails.
- `repositoryUrl` and `demoUrl` are always optional. Leave them out rather than linking to something unreliable.
- Start headings in the body at `##`; the title is the page's only `h1`.

**CV:** put the PDF under `public/` and set `cvPath` in `src/data/profile.ts`. The download link then appears on About and Contact. A missing file fails the build.

**Email:** set `email` in `src/data/profile.ts`.

## Decisions

- **Astro 7.3.8, pinned.** The newest version that supports Node 22.21. Later 7.x releases need 22.23.4 or newer.
- **No React.** Snake was its only possible use. A small DOM adapter over the unchanged rules replaces it.
- **TypeScript 6.** `@astrojs/check` and `typescript-eslint` do not support 7 yet.
- **Own sitemap endpoint.** It needs the publication status of each case study, and avoids a dependency.
- **CSS and scripts are always external files.** This allows long caching and a strict Content Security Policy.
- **Themes** follow the system setting. `data-theme` on `<html>` overrides it, ready for a toggle.

## Accepted advisories

`npm audit` reports five packages (two high, three moderate) in Astro 7.3.8 and its SVG optimiser. They concern dynamic tag names, the `@astrojs/node` image endpoint and processing hostile SVG or CSS. This site uses none of these, and the packages run only at build time. Upgrading Node, then Astro to 7.5.3 or later, is the suggested fix.
