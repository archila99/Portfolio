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
  {
    path: '/',
    heading:
      'Alibek Kerimov, backend-oriented full-stack software engineer Building reliable software, from database to deployment.',
  },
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
const pageScripts: Record<string, RegExp> = {
  '/contact': /contact/,
  '/game': /game/,
  '/projects/eventora': /LockDemo/,
}

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const LIGHT = 'rgb(244, 244, 242)'
const DARK = 'rgb(17, 19, 21)'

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

    test('has no automatically detectable accessibility issues on a phone', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(path)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)])).toEqual([])
    })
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
    'https://eventora.alibekkerimov.dev/',
    'https://github.com/archila99',
    'https://github.com/archila99/eventora',
    'https://github.com/archila99/eventora/actions/runs/52175263348',
    'https://github.com/archila99/eventora/blob/main/backend/src/services/bookingService.ts',
    'https://github.com/archila99/eventora/blob/main/backend/tests/concurrency.test.ts',
    'https://github.com/archila99/eventwise-ai',
    'https://github.com/archila99/eventwise-ai/blob/main/docs/testing/FINAL-REPORT.md',
    'https://github.com/archila99/eventwise-ai/blob/main/eventwise/retrieval/retrieve.py',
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
  // Safari tabs to links with Option held, unless a system setting is on.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await page.goto('/')
  await page.keyboard.press(tab)
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused()
  for (let i = 0; i < 10; i++) {
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement!)
      return `${style.outlineStyle} ${style.outlineWidth}`
    })
    expect(outline).toBe('solid 3px')
    await page.keyboard.press(tab)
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
      .getByRole('link', { name: 'Explore my work' })
      .evaluate((link) => parseFloat(getComputedStyle(link).transitionDuration))
  await page.goto('/')
  expect(await duration()).toBeGreaterThan(0.1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await duration()).toBeLessThan(0.001)
})

test('copies the email address and announces it', async ({ page, context, browserName }) => {
  // Only Chromium lets a test read the clipboard. Elsewhere, record what the page writes to it.
  const canRead = browserName === 'chromium'
  if (canRead) await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  else {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = async (text) => {
        document.documentElement.dataset['copied'] = text
      }
    })
  }
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Copy address' }).click()
  await expect(page.getByRole('status')).toHaveText('Copied')
  const copied = await page.evaluate(
    (read) => (read ? navigator.clipboard.readText() : document.documentElement.dataset['copied']),
    canRead,
  )
  expect(copied).toBe('alibek010299@gmail.com')
})

test('says so when the email address cannot be copied', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('refused'))
  })
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Copy address' }).click()
  await expect(page.getByRole('status')).toContainText('Could not copy')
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
    await expect(page.getByRole('heading', { name: 'Two buyers, one ticket' })).toBeVisible()
    await expect(page.locator('[data-demo="live"]')).toBeHidden()
    await expect(page.getByRole('table', { name: /Two buyers and one ticket/ })).toContainText(
      'Is refused',
    )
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
  await page.goto('/projects/eventwise-ai')
  await expect(page.getByText('Not deployed yet')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Live demo' })).toHaveCount(0)
  await page.goto('/projects/self-hosted-infrastructure')
  const section = (name: string) =>
    page.locator('section').filter({ has: page.getByRole('heading', { name, exact: true }) })
  for (const name of ['Portfolio', 'Eventora']) {
    await expect(section('In place')).toContainText(`${name} deployment`)
    await expect(section('Planned')).not.toContainText(`${name} deployment`)
  }
  await expect(section('In place')).not.toContainText('EventWise AI deployment')
  await expect(section('Planned')).toContainText('EventWise AI deployment')
})

test('the live Eventora demo is linked and says that registration is open', async ({ page }) => {
  await page.goto('/projects/eventora')
  await expect(page.getByRole('link', { name: 'Live demo' })).toHaveAttribute(
    'href',
    'https://eventora.alibekkerimov.dev/',
  )
  await expect(page.getByText('Live, open for registration')).toBeVisible()
})

test('row locks are explained only in the Eventora case study', async ({ page }) => {
  for (const path of ['/', '/projects', '/about']) {
    await page.goto(path)
    expect(await page.locator('main').innerText(), path).not.toMatch(
      /row.?(level )?lock|concurren|same moment|sold twice|last ticket/i,
    )
  }
})

test('the infrastructure page reveals no addresses, accounts or server paths', async ({ page }) => {
  await page.goto('/projects/self-hosted-infrastructure')
  const html = await page.content()
  expect(html).not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b/)
  expect(html).not.toMatch(/\/etc\/|\/var\/|\/home\/|ssh \w+@|BEGIN [A-Z ]*KEY/)
})

test('the TrailTales page credits the team and does not link to its repository', async ({
  page,
}) => {
  await page.goto('/projects/trailtales')
  await expect(page.getByText('The application as a whole is the team’s work.')).toBeVisible()
  expect(await page.content()).not.toMatch(/git\.cardiff|ngrok/)
})

test('screenshots load, are described and reserve their space', async ({ page }) => {
  let total = 0
  for (const { path } of indexable) {
    await page.goto(path)
    const images = page.locator('main img')
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded()
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
        .toBeGreaterThan(0)
      expect((await image.getAttribute('alt'))?.length, path).toBeGreaterThan(20)
      // Width and height let the browser reserve the space, so text does not jump.
      expect(Number(await image.getAttribute('width')), path).toBeGreaterThan(0)
      expect(Number(await image.getAttribute('height')), path).toBeGreaterThan(0)
      total++
    }
  }
  expect(total).toBeGreaterThanOrEqual(22)
})

test('phones download small pictures', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL: baseURL!,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  await page.goto('/')
  const images = page.locator('main img')
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded()
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBeGreaterThan(0)
    const file = await image.evaluate((img: HTMLImageElement) => img.currentSrc)
    expect((await (await page.request.get(file)).body()).length).toBeLessThan(60_000)
  }
  await context.close()
})

test.describe('lock demonstration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/projects/eventora')
  })

  test('moves forwards, backwards and starts again', async ({ page }) => {
    const demo = page.getByRole('group', { name: 'Two buyers, one ticket' })
    const next = demo.getByRole('button', { name: 'Next step' })
    const back = demo.getByRole('button', { name: 'Back' })
    const status = demo.getByRole('status')

    await expect(status).toContainText('Step 1 of 7')
    await expect(back).toHaveAttribute('aria-disabled', 'true')
    await expect(demo).toContainText('Not locked')
    await expect(page.getByRole('table', { name: /Two buyers and one ticket/ })).toBeHidden()

    await next.click()
    await expect(demo).toContainText('Locked by buyer A')
    await next.click()
    await expect(status).toContainText('Buyer B has to wait')
    await next.click()
    await expect(demo).toContainText('1 left')
    await next.click()
    await expect(demo).toContainText('Locked by buyer B')
    await expect(demo).toContainText('0 left')
    await back.click()
    await expect(status).toContainText('Step 4 of 7')
    await expect(demo).toContainText('1 left')
    for (let i = 0; i < 3; i++) await next.click()
    await expect(demo).toContainText('Is refused')
    await expect(demo).toContainText('Not locked')

    await demo.getByRole('button', { name: 'Start again' }).click()
    await expect(status).toContainText('Step 1 of 7')
  })

  test('works from the keyboard without losing focus', async ({ page }) => {
    const next = page.locator('[data-demo="next"]')
    const back = page.locator('[data-demo="back"]')
    await next.focus()
    for (let i = 0; i < 6; i++) await page.keyboard.press('Enter')
    await expect(next).toHaveText('Start again')
    await expect(next).toBeFocused()
    await back.focus()
    for (let i = 0; i < 8; i++) await page.keyboard.press('Space')
    await expect(page.locator('[data-demo="count"]')).toHaveText('Step 1 of 7')
    await expect(back).toBeFocused()
  })

  test('has no accessibility issues at any step, in either theme', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      for (let i = 0; i < 7; i++) {
        const { violations } = await new AxeBuilder({ page }).include('[data-lock-demo]').analyze()
        expect(violations.map(({ id }) => id)).toEqual([])
        await page.locator('[data-demo="next"]').click()
      }
    }
  })

  test('says that it is a simulation, and sends nothing', async ({ page }) => {
    await expect(page.locator('[data-lock-demo] figcaption')).toContainText('simulation')
    const requests: string[] = []
    await page.waitForLoadState('networkidle')
    page.on('request', (request) => {
      if (request.resourceType() !== 'image') requests.push(request.url())
    })
    for (let i = 0; i < 7; i++) await page.locator('[data-demo="next"]').click()
    expect(requests).toEqual([])
  })
})
