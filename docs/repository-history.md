# Repository history notes

- **Personal data:** earlier commits contain a phone number that was once shown in the footer. It is not in the current files, but anyone with access to the repository can still find it. If the repository is or was public, treat the number as disclosed.
- **Dependencies:** `node_modules` was tracked until the Astro migration and remains in older commits, which makes clones large.

Removing either would mean rewriting history, which was decided against. A rewrite could not recall existing copies.

After switching between this version and commits that tracked `node_modules`, run `npm ci`.
