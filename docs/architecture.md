# Architecture

Every page is rendered to HTML at build time. There is no server, database, analytics or cookie.

```text
src/pages/            routes, sitemap
src/layouts/          shared page shell
src/components/       header, footer, metadata, screenshots, diagrams, project sections
src/styles/           design tokens and global styles
src/scripts/          theme choice, lock demonstration
src/assets/projects/  original screenshots, resized by the build
src/content/          projects/*.md (case studies), archive.json (other projects)
src/content.config.ts content collections
src/data/             site settings, professional profile, layers, screenshot texts
src/lib/              schemas and helpers
src/game/             Snake
public/               files copied as they are
tests/unit, tests/e2e automated tests
deploy/nginx/         example server configuration
```

## JavaScript

| Script       | Pages                | Purpose                                                         |
| ------------ | -------------------- | --------------------------------------------------------------- |
| Lock steps   | `/projects/eventora` | Steps through two buyers competing for one ticket               |
| `theme.js`   | All                  | Applies a saved theme before the page is drawn; runs the toggle |
| Copy address | Contact              | Copies the email address                                        |
| Snake        | `/game`              | The game                                                        |

The theme choice is kept in the browser's local storage under `theme`. It never leaves the device. Everything except the game works without JavaScript: the lock demonstration is then shown as a table of the same steps.

## Adding content

Publish only facts the owner has confirmed. Leave a field out if it is unknown.

**Case study:** add `src/content/projects/<slug>.md`. The file name becomes the URL. The schema is in `src/lib/projectSchema.ts`.

- `contentStatus: in-preparation` is a draft. No page is built and nothing links to it.
- `contentStatus: published` requires `problem`, `category`, `technologies` and body text, or the build fails.
- `demoUrl` is the intended address. It becomes a link only when `demoLive` is `true`; set that after checking the deployed application. `demoNote` tells visitors what to expect there.
- `scope` lists what the project covers, beside its preview on the home page.
- `role`, `projectStatus`, `team`, dates and `repositoryUrl` are optional. Dates are written as `YYYY-MM`.
- `architecture` draws a flow diagram. It must match the implemented system.
- `preview` chooses what stands for the project on the home page. A featured project needs one.
- `contributions` lists the owner's own part in a team project.
- Start headings in the body at `##`.
- Place a figure with a comment on its own line: `<!-- figure: architecture -->`. The other names are `evolution`, `infrastructure`, `lifecycle`, `lock-demo`, `status`, `trail`, and any screenshot in `src/data/shots.ts`. Two screenshot names separated by a comma sit side by side. An unknown name fails the build.

**Screenshot:** save the original in `src/assets/projects/` and describe it in `src/data/shots.ts`. Use the real application with invented data. Check the picture for names, addresses, keys and account details first, because the whole image is public.

**CV:** edit `cv/cv.html`, open it in Chrome and save it as `public/Alibek-Kerimov-CV.pdf` (no headers or footers, background graphics on). `cvPath` in `src/data/profile.ts` turns on the links in the navigation, Home, About and Contact. The build fails if the file is missing or is not a PDF. The file is public, so keep phone numbers and home addresses out of it, and keep its facts in step with the site.

**Layers:** each entry in `src/data/expertise.ts` names the case studies that support it.

**Eventora's history:** `src/components/Evolution.astro` and `Lifecycle.astro` follow the public repository. Check a new entry against its commits.

**Lock demonstration:** its steps are in `src/lib/lockSteps.ts` and follow Eventora's `bookingService.ts`. If Eventora's booking code changes, check them again.

## Decisions

- **Astro 7.3.8, pinned.** The newest version that supports Node 22.21.
- **No UI framework.** Four small scripts do not justify one.
- **WebP only.** For these screenshots, AVIF files came out larger at the same quality setting.
- **No syntax highlighting.** Astro's highlighter writes inline styles, which the Content Security Policy blocks.
- **TypeScript 6.** `@astrojs/check` and `typescript-eslint` do not support 7 yet.
- **CSS and scripts are external files.** This allows long caching and a strict Content Security Policy.
- **Dates are text, not `Date` values.** Converting them turned a blank date into January 1970.

## Dependency advisories

Nine advisories in `css-what` and `domutils` are fixed by the `overrides` in `package.json`. They reach the project through Astro and `svgo`, and the latest `svgo` still asks for the affected versions. Remove the overrides once `svgo` updates.

Two remain, both in Astro 7.3.8 itself:

| Advisory            | Severity | Fixed in | Why it does not affect this site       |
| ------------------- | -------- | -------- | -------------------------------------- |
| GHSA-mh32-jxcr-mh9f | Low      | 7.4.5    | No tag names come from untrusted input |
| GHSA-r3h5-4585-7x3w | Moderate | 7.4.7    | `@astrojs/node` is not used            |

Clearing them needs Node 22.23.4 or later. After upgrading Node, run `npm install --save-exact astro@7.5.3` and change `engines.node` to `^22.23.4 || ^24.0.0`.

CI rejects high and critical advisories.
