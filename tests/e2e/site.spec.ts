import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = [
  { path: '/', heading: 'Alibek Kerimov' },
  { path: '/about', heading: 'About' },
  { path: '/projects', heading: 'Projects' },
  { path: '/projects/eventora', heading: 'Eventora' },
  { path: '/contact', heading: 'Contact' },
  { path: '/game', heading: 'Snake' },
  { path: '/missing-page', heading: 'Page not found' },
]

for (const { path, heading } of pages) {
  test.describe(path, () => {
    test('renders with correct status, metadata and only its own scripts', async ({ page }) => {
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(error.message))
      const scripts: string[] = []
      page.on('request', (request) => {
        if (request.resourceType() === 'script') scripts.push(request.url())
      })

      const response = await page.goto(path)
      expect(response?.status()).toBe(path === '/missing-page' ? 404 : 200)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
      await expect(page).toHaveTitle(/Alibek Kerimov$/)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{10,}/)
      expect(problems).toEqual([])

      if (path === '/game') expect(scripts.length).toBeGreaterThan(0)
      else {
        expect(scripts).toEqual([])
        await expect(page.locator('script')).toHaveCount(0)
      }
    })

    test('fits a 320px viewport', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 })
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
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

test('indexable pages have unique titles and correct canonical URLs', async ({ page }) => {
  const titles = new Set<string>()
  const paths = ['/', '/about', '/projects', '/contact']
  for (const path of paths) {
    await page.goto(path)
    titles.add(await page.title())
    const expected = `https://alibekkerimov.dev${path}`
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expected)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', expected)
  }
  expect(titles.size).toBe(paths.length)
})

test('case studies in preparation are not indexable', async ({ page, request }) => {
  await page.goto('/projects/eventora')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain('<loc>https://alibekkerimov.dev/projects</loc>')
  expect(sitemap).not.toContain('eventora')
  expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap.xml')
})

test('every internal link resolves', async ({ page, request }) => {
  const seen = new Set(['/'])
  for (const path of seen) {
    expect((await request.get(path)).status(), path).toBe(200)
    await page.goto(path)
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
    hrefs.forEach((href) => seen.add(href))
  }
  expect(seen.size).toBeGreaterThanOrEqual(9)
})

test('skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/about')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
})

test('primary navigation marks the current page and excludes the game', async ({ page }) => {
  await page.goto('/projects')
  const nav = page.getByRole('navigation', { name: 'Primary' })
  await expect(nav.getByRole('link')).toHaveText(['About', 'Projects', 'Contact'])
  await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page')
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: 'Play Snake' }),
  ).toBeVisible()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('content is present', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Backend-oriented full-stack software engineer')).toBeVisible()
    await page.goto('/projects')
    await expect(page.getByRole('heading', { name: 'Maritime AIS' })).toBeVisible()
    await page.goto('/game')
    await expect(page.getByText('Snake needs JavaScript to run.')).toBeVisible()
  })
})
