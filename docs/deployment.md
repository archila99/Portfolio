# Hosting, releases and rollback

The portfolio is static files served by Nginx 1.24 at <https://alibekkerimov.dev>, on an Ubuntu 24.04 server. It was first deployed on 29 December 2026, from commit `9730d0e`. Releases are made by hand.

## On the server

```text
/var/www/portfolio/
  current -> releases/<name>       the active release
  releases/<name>/                 contents of dist/
  index.html                       the placeholder used before the first release
```

- A release is named `<UTC time>-<short commit>`, for example `20261229T115736Z-9730d0e`.
- Everything belongs to `root:root`: directories 755, files 644. Nginx only reads.
- The site file is `/etc/nginx/sites-available/portfolio`. [`deploy/nginx/portfolio.conf.example`](../deploy/nginx/portfolio.conf.example) is a copy. Never install the copy without comparing the two first, because Certbot manages lines in the real file.
- Node.js is not needed on the server.

## Making a release

Release only a commit on `main` whose GitHub checks have passed.

### 1. Build from a clean copy

```bash
git clone --branch main https://github.com/archila99/Portfolio.git portfolio-release
cd portfolio-release
git rev-parse HEAD        # must be the checked commit
npm ci
npm run typecheck && npm run lint && npm run format:check
npm test && npm run test:e2e
npm audit --audit-level=high
npm run build
(cd dist && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256) > manifest.sha256
```

### 2. Upload without activating

`<server>` is the SSH alias. Only `dist/` and its checksums are uploaded.

```bash
REL="$(date -u +%Y%m%dT%H%M%SZ)-$(git rev-parse --short=7 HEAD)"; echo "$REL"
ssh -o ForwardAgent=no <server> "mkdir -m 700 /tmp/portfolio-$REL"
rsync -rt dist/ "<server>:/tmp/portfolio-$REL/dist/"
rsync -t manifest.sha256 "<server>:/tmp/portfolio-$REL/"
```

Then on the server, with the same `REL`:

```bash
cd /tmp/portfolio-$REL/dist && sha256sum --quiet -c ../manifest.sha256
sudo mkdir -m 755 /var/www/portfolio/releases/$REL
sudo cp -r . /var/www/portfolio/releases/$REL/
cd /var/www/portfolio/releases/$REL
sudo chown -R root:root .
sudo find . -type d -exec chmod 755 {} +
sudo find . -type f -exec chmod 644 {} +
sha256sum --quiet -c /tmp/portfolio-$REL/manifest.sha256 && echo verified
```

### 3. Activate

```bash
cd /var/www/portfolio
readlink current          # note it: this is the release to go back to
sudo ln -s releases/$REL current.tmp && sudo mv -T current.tmp current
```

The switch is atomic and needs no Nginx reload. Remove `/tmp/portfolio-$REL` afterwards, and keep earlier releases.

### 4. Verify

```bash
curl -sI https://alibekkerimov.dev/                    # 200 and the security headers
curl -sI https://alibekkerimov.dev/no-such-page        # 404
curl -sI http://www.alibekkerimov.dev/about            # 301 to https://alibekkerimov.dev/about
E2E_BASE_URL=https://alibekkerimov.dev npm run test:e2e
```

Check that the other applications on the server still answer as before.

## Rollback

To an earlier release, with no reload:

```bash
cd /var/www/portfolio
sudo ln -s releases/<previous> current.tmp && sudo mv -T current.tmp current
```

To the site as it was before the first release:

```bash
cd /etc/nginx/sites-available
sudo cp -p portfolio.backup-20261229T115736Z portfolio
sudo nginx -t && sudo systemctl reload nginx
```

## Changing Nginx

1. Copy the site file to `portfolio.backup-<UTC time>` in `sites-available`. Only `sites-enabled` is loaded.
2. Edit the site file, keeping the Certbot lines and the IPv6 listener.
3. Run `sudo nginx -t`. If it fails, restore the copy and do not reload.
4. Run `sudo systemctl reload nginx`. Do not restart: the other sites share the process.

## Routes

| Request                  | Result                          |
| ------------------------ | ------------------------------- |
| `/about`                 | `about.html`                    |
| `/about/`                | 301 to `/about`                 |
| Unknown path             | `404.html` with HTTP status 404 |
| `/Alibek-Kerimov-CV.pdf` | The CV                          |
| HTTP, or the `www` host  | 301 to the main HTTPS domain    |

Do not add a single-page-app fallback to `index.html`: it would turn every 404 into a 200.

## Headers and caching

- `/_astro/*`: one year, immutable. File names change with content.
- Everything else, including HTML and the CV: `no-cache`, meaning stored but revalidated, so releases appear at once.
- `Strict-Transport-Security` starts at one day (`max-age=86400`), without `includeSubDomains` or `preload`. Raise it to `31536000` once the site has run without HTTPS problems.
- The Content Security Policy allows only this site's own files. Do not loosen it to make a test pass.

## Showing what is live

- `portfolioLive` in `src/data/site.ts` is `true` since the first release.
- `demoLive` in `src/content/projects/eventora.md` and `eventwise-ai.md`: set to `true` only after checking that the application works at its address. Update the "not deployed" test in `tests/e2e/site.spec.ts` at the same time.

## Known advisories

On 29 December 2026 `npm audit` reports Astro as moderate, with two advisories:

| Advisory                                                                                                    | Why it matters little here                                                                |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [GHSA-mh32-jxcr-mh9f](https://github.com/advisories/GHSA-mh32-jxcr-mh9f), attributes on dynamic tag names   | Pages are built in advance from this repository's own content, never from visitors' input |
| [GHSA-r3h5-4585-7x3w](https://github.com/advisories/GHSA-r3h5-4585-7x3w), image endpoint in `@astrojs/node` | That package is not installed, and no Node.js runs on the server                          |

Proposed fix: update Astro to 7.5.4 or later on a branch, run every check, compare the pages, and release it like any other change. Do not use `npm audit fix --force`.
