# Hosting, releases and rollback

Nothing here has been applied to a server. The example configuration was tested locally with Nginx 1.24.

## Build

```bash
npm ci
npm run build
```

The output is `dist/`: plain files that Nginx serves directly. Node.js is needed only to build, so build locally or in CI, not on the server.

## Routes

See [`deploy/nginx/portfolio.conf.example`](../deploy/nginx/portfolio.conf.example).

| Request                  | Result                          |
| ------------------------ | ------------------------------- |
| `/about`                 | `about.html`                    |
| `/about/`                | 301 to `/about`                 |
| Unknown path             | `404.html` with HTTP status 404 |
| `/Alibek-Kerimov-CV.pdf` | The CV                          |
| `www` host               | 301 to the main domain          |

Do not add a single-page-app fallback to `index.html`: it would turn every 404 into a 200.

## Caching

- `/_astro/*`: one year, immutable. File names change with content.
- Everything else, including HTML and the CV: `no-cache`, meaning stored but revalidated, so releases appear at once.

Cloudflare can follow these headers. It does not cache HTML by default.

## Releases

```text
/var/www/portfolio/
  releases/<timestamp>-<commit>/   contents of dist/
  current -> releases/<timestamp>-<commit>
```

1. Upload `dist/` to a new release directory.
2. Switch atomically: `ln -s releases/<new> current.tmp && mv -T current.tmp current`.
3. Check the home page, a case study and an unknown URL.
4. Keep the last few releases.

The existing web root is `/var/www/portfolio`, so the first release must also change Nginx's `root` to `/var/www/portfolio/current`.

## Showing what is live

The infrastructure case study and the demo links follow two settings. Change them only when they are true:

- `portfolioLive` in `src/data/site.ts`: set to `true` in the build that is deployed first.
- `demoLive` in `src/content/projects/eventora.md` and `eventwise-ai.md`: set to `true` after checking that the application works at its address.

Update the "not deployed yet" test in `tests/e2e/site.spec.ts` at the same time.

## Rollback

Repeat step 2 with the previous release directory. No rebuild or Nginx reload is needed. If HTML is ever cached at Cloudflare, purge it afterwards.
