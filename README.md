# Portfolio

Source for Alibek Kerimov's portfolio, a static site built with [Astro](https://astro.build) and TypeScript. The intended address is `https://alibekkerimov.dev`.

## Setup

Requires Node.js 22.21 or later in the 22.x line, or 24.x.

```bash
npm ci
npm run dev
```

## Commands

| Command             | Purpose                                        |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Development server                             |
| `npm run build`     | Static build to `dist/`                        |
| `npm run preview`   | Serve the build locally                        |
| `npm run typecheck` | Type checking                                  |
| `npm run lint`      | ESLint                                         |
| `npm run format`    | Prettier (`format:check` to verify only)       |
| `npm test`          | Unit tests                                     |
| `npm run test:e2e`  | Browser and accessibility tests; needs a build |

The browser tests use the installed Google Chrome, plus Firefox and WebKit from `npx playwright install firefox webkit`. To use Chrome alone, run `npm run test:e2e -- --project=chrome`.

## Documentation

- [Architecture and content](docs/architecture.md)
- [Design](docs/design.md)
- [Hosting, releases and rollback](docs/deployment.md)
- [Snake](docs/snake.md)
- [Repository history notes](docs/repository-history.md)
