import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://alibekkerimov.dev',
  output: 'static',
  // Emits about.html rather than about/index.html, so URLs have no trailing slash.
  trailingSlash: 'never',
  build: {
    format: 'file',
    // External files only: cacheable, and compatible with a CSP without 'unsafe-inline'.
    inlineStylesheets: 'never',
  },
  // The highlighter writes inline styles, which the Content Security Policy blocks.
  markdown: { syntaxHighlight: false },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
})
