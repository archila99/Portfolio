import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const origin = 'https://alibekkerimov.dev'
const caseStudies = [
  { path: '/projects/eventora', heading: 'Eventora' },
  { path: '/projects/eventwise-ai', heading: 'EventWise AI' },
  { path: '/projects/trailtales', heading: 'TrailTales' },
  {
    path: '/projects/self-hosted-infrastructure',
    heading: 'Self-Hosted Application Infrastructure',
  },
]
const indexable = [
  { path: '/', heading: 'Alibek Kerimov' },
  { path: '/about', heading: 'About' },
  { path: '/projects', heading: 'Projects' },
  ...caseStudies,
  { path: '/contact', heading: 'Contact' },
]
const hidden = [
  { path: '/game', heading: 'Snake' },
  { path: '/missing-page', heading: 'Page not found' },
]
/** Scripts allowed in addition to the theme script. */
const pageScripts: Record<string, RegExp> = { '/contact': /contact/, '/game': /game/ }

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const LIGHT = 'rgb(238, 240, 238)'
const DARK = 'rgb(17, 25, 29)'

for (const { path, heading } of [...indexable, ...hidden]) {
  test.describe(path, () => {
    test('loads cleanly, using only its own files', async ({ page, baseURL }) => {
      const problems: string[] = []
      const scripts: string[] = []
      page.on('pageerror', (error) => problems.push(error.message))
      page.on('console', (message) => {
        // Browsers log the 404 status of the missing page itself.
        if (message.type() === 'error' && path !== '/missing-page') problems.push(message.text())
      })
      page.on('request', (request) => {
        if (!request.url().startsWith(baseURL!)) problems.push(`external: ${request.url()}`)
        if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname)
      })
      page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`))

      const response = await page.goto(path, { waitUntil: 'load' })
      expect(response?.status()).toBe(path === '/missing-page' ? 404 : 200)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
      expect(problems).toEqual([])

      const extra = scripts.filter((script) => !/\/theme\.[\w-]+\.js$/.test(script))
      const allowed = pageScripts[path]
      expect(extra.filter((script) => !allowed?.test(script))).toEqual([])
      expect(extra.length > 0).toBe(allowed !== undefined)
    })

    test('has no horizontal overflow', async ({ page }) => {
      await page.goto(path)
      for (const width of [320, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 800 })
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        )
        expect(overflow, `${width}px`).toBeLessThanOrEqual(0)
      }
    })

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`has no automatically detectable accessibility issues (${colorScheme})`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme })
        await page.goto(path)
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)])).toEqual([])
      })
    }
  })
}

test('indexable pages have unique, complete metadata', async ({ page, request }) => {
  const titles = new Set<string>()
  const descriptions = new Set<string>()
  const meta = (selector: string) => page.locator(`meta[${selector}]`).getAttribute('content')

  for (const { path } of indexable) {
    await page.goto(path)
    const title = await page.title()
    const description = await meta('name="description"')
    titles.add(title)
    descriptions.add(description ?? '')
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(origin + path)
    expect(await meta('property="og:url"')).toBe(origin + path)
    expect(await meta('property="og:title"')).toBe(title)
    expect(await meta('property="og:description"')).toBe(description)
    expect(await page.locator('meta[name="robots"]').count()).toBe(0)
  }
  expect(titles.size).toBe(indexable.length)
  expect(descriptions.size).toBe(indexable.length)

  const image = new URL((await meta('property="og:image"'))!)
  expect(image.origin).toBe(origin)
  expect((await request.get(image.pathname)).headers()['content-type']).toBe('image/png')
})

test('sitemap lists exactly the indexable pages', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
  expect(listed.sort()).toEqual(indexable.map(({ path }) => origin + path).sort())
  expect(await (await request.get('/robots.txt')).text()).toContain(`${origin}/sitemap.xml`)
})

test('the game, the 404 page and withdrawn projects stay out of search', async ({
  page,
  request,
}) => {
  for (const { path } of hidden) {
    await page.goto(path)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  }
  expect((await request.get('/projects/maritime-ais')).status()).toBe(404)
  await page.goto('/projects')
  await expect(page.getByText('Maritime')).toHaveCount(0)
})

test('every internal link and anchor resolves', async ({ page, request }) => {
  const seen = new Set(['/'])
  for (const path of seen) {
    expect((await request.get(path)).status(), path).toBe(200)
    if (path.endsWith('.pdf')) continue // Some browsers download it instead of opening it.
    await page.goto(path)
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
    hrefs.forEach((href) => seen.add(href))
    const brokenAnchors = await page
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .map((link) => link.getAttribute('href')!.slice(1))
          .filter((id) => !document.getElementById(id)),
      )
    expect(brokenAnchors, path).toEqual([])
  }
  expect(seen.size).toBeGreaterThanOrEqual(indexable.length + 1)
})

test('external links are the approved ones, over HTTPS', async ({ page }) => {
  const found = new Set<string>()
  for (const { path } of indexable) {
    await page.goto(path)
    const hrefs = await page
      .locator('a[href]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
    hrefs.filter((href) => !/^[/#]/.test(href)).forEach((href) => found.add(href))
  }
  expect([...found].sort()).toEqual([
    'https://github.com/archila99',
    'https://github.com/archila99/eventora',
    'https://github.com/archila99/eventwise-ai',
    'https://movie-selection-pi.vercel.app/',
    'https://news-beta-drab.vercel.app/',
    'https://video-color-analyzer.vercel.app/',
    'https://www.linkedin.com/in/alibek-kerimov',
    'mailto:alibek010299@gmail.com',
  ])
})

test('navigation marks the current page and leaves out the game', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/projects/eventora')
    const nav = page.getByRole('navigation', { name: 'Primary' })
    await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    await expect(nav.getByRole('link', { name: 'Snake' })).toHaveCount(0)
    await nav.getByRole('link', { name: 'About' }).click()
    await expect(page).toHaveURL('/about')
    await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page')
  }
  await page.getByRole('contentinfo').getByRole('link', { name: 'Play Snake' }).click()
  await expect(page).toHaveURL('/game')
})

test.describe('theme', () => {
  for (const [system, start, other] of [
    ['light', LIGHT, DARK],
    ['dark', DARK, LIGHT],
  ] as const) {
    test(`follows a ${system} system, then remembers a choice`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: system, reducedMotion: 'reduce' })
      await page.goto('/')
      const toggle = page.getByRole('button', { name: 'Dark theme' })
      await expect(toggle).toHaveAttribute('aria-pressed', String(system === 'dark'))
      expect(await background(page)).toBe(start)

      await toggle.click()
      expect(await background(page)).toBe(other)
      await expect(toggle).toHaveAttribute('aria-pressed', String(system !== 'dark'))

      await page.goto('/about')
      expect(await background(page)).toBe(other)
      await page.reload()
      expect(await background(page)).toBe(other)
    })
  }

  test('applies a saved choice before the page is drawn', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    await page.evaluate(() => localStorage.setItem('theme', 'dark'))
    // Runs as soon as <body> exists, before any deferred script.
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (!document.body) return
        observer.disconnect()
        document.documentElement.dataset['seen'] = document.documentElement.dataset['theme'] ?? ''
      }).observe(document, { childList: true, subtree: true })
    })
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-seen', 'dark')
  })

  test('ignores an invalid saved value', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    await page.evaluate(() => localStorage.setItem('theme', 'nonsense'))
    await page.reload()
    expect(await background(page)).toBe(LIGHT)
  })
})

test('controls show a visible outline when focused by keyboard', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari only tabs to links when a system setting is on')
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused()
  for (let i = 0; i < 10; i++) {
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement!)
      return `${style.outlineStyle} ${style.outlineWidth}`
    })
    expect(outline).toBe('solid 3px')
    await page.keyboard.press('Tab')
  }
})

test('skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/about')
  await page.getByRole('link', { name: 'Skip to main content' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
})

test('transitions are removed when reduced motion is requested', async ({ page }) => {
  const duration = () =>
    page
      .getByRole('link', { name: 'Explore projects' })
      .evaluate((link) => parseFloat(getComputedStyle(link).transitionDuration))
  await page.goto('/')
  expect(await duration()).toBeGreaterThan(0.1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await duration()).toBeLessThan(0.001)
})

test('copies the email address and announces it', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium lets a test read the clipboard')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Copy address' }).click()
  await expect(page.getByRole('status')).toHaveText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('alibek010299@gmail.com')
})

test('CV links work', async ({ page, request }) => {
  await page.goto('/about')
  const links = page.getByRole('link', { name: /\bCV\b/ })
  expect(await links.count()).toBeGreaterThan(0)
  for (const link of await links.all()) {
    const response = await request.get((await link.getAttribute('href'))!)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('application/pdf')
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-')
  }
})

test('text has no missing spaces or placeholder wording', async ({ page }) => {
  for (const { path } of indexable) {
    await page.goto(path)
    const text = await page.locator('main').innerText()
    expect(text.match(/[a-z][.,:][A-Z]\w+/g) ?? [], path).toEqual([])
    expect(text, path).not.toMatch(/lorem|todo|in preparation|coming soon|undefined|\[object/i)
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('content is complete and dead controls are hidden', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Backend-oriented full-stack software engineer')).toBeVisible()
    await expect(page.locator('[data-theme-toggle]')).toBeHidden()
    await page.goto('/projects/eventora')
    await expect(page.getByRole('heading', { name: 'Why lock rows?' })).toBeVisible()
    await page.goto('/contact')
    await expect(page.locator('[data-copy]')).toBeHidden()
    await page.goto('/game')
    await expect(page.getByText('Snake needs JavaScript to run.')).toBeVisible()
  })
})

test('featured projects appear in the agreed order on Home and Projects', async ({ page }) => {
  for (const path of ['/', '/projects']) {
    await page.goto(path)
    const links = await page
      .locator('main article h3 a')
      .evaluateAll((all) => all.map((link) => link.getAttribute('href')))
    expect(links).toEqual(caseStudies.map((study) => study.path))
  }
})

test('applications that are not deployed are never presented as live', async ({ page }) => {
  for (const path of ['/projects/eventora', '/projects/eventwise-ai']) {
    await page.goto(path)
    await expect(page.getByText('Not deployed yet')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Live demo' })).toHaveCount(0)
  }
  await page.goto('/projects/self-hosted-infrastructure')
  const section = (name: string) =>
    page.locator('section').filter({ has: page.getByRole('heading', { name, exact: true }) })
  await expect(section('In place')).not.toContainText('deployment')
  for (const name of ['Portfolio', 'Eventora', 'EventWise AI']) {
    await expect(section('Planned')).toContainText(`${name} deployment`)
  }
})

test('the infrastructure page reveals no addresses, accounts or server paths', async ({ page }) => {
  await page.goto('/projects/self-hosted-infrastructure')
  const html = await page.content()
  expect(html).not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b/)
  expect(html).not.toMatch(/\/etc\/|\/var\/|\/home\/|ssh \w+@|BEGIN [A-Z ]*KEY/)
})
