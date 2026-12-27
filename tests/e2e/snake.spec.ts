import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const head = (page: Page) =>
  page.locator('[data-board] > div').evaluateAll((cells) => {
    const i = cells.findIndex((cell) => cell.className === 'is-snake')
    return { x: i % 20, y: Math.floor(i / 20) }
  })

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0 // Food always lands on the first free square, top left.
  })
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(1000)
  await page.goto('/game')
})

const ticks = (page: Page, n: number) => page.clock.runFor(150 * n)
const main = (page: Page) => page.locator('[data-action="main"]')

test('starts with Space, keeps focus and does not scroll the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 })
  await main(page).focus()
  await page.keyboard.press('Space')
  await expect(main(page)).toHaveText('Pause')
  await expect(main(page)).toBeFocused()
  const before = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('ArrowDown')
  await ticks(page, 2)
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
  expect(await head(page)).toEqual({ x: 10, y: 12 })
})

test('ignores a reversal', async ({ page }) => {
  await main(page).click()
  await page.keyboard.press('ArrowLeft')
  await ticks(page, 1)
  expect(await head(page)).toEqual({ x: 11, y: 10 })
})

test('scores, pauses, ends at the wall and starts again', async ({ page }) => {
  const status = page.getByRole('status')
  await main(page).click()
  await page.keyboard.press('ArrowUp')
  await ticks(page, 10)
  await page.keyboard.press('ArrowLeft')
  await ticks(page, 10)
  await expect(page.locator('[data-score]')).toHaveText('1')
  await expect(status).toHaveText('Score: 1.')
  await expect(page.locator('.is-snake')).toHaveCount(2)

  await main(page).blur()
  await page.keyboard.press('Space')
  await expect(status).toHaveText('Paused.')
  await ticks(page, 20)
  await expect(main(page)).toHaveText('Resume')

  await main(page).click()
  await ticks(page, 1)
  await expect(status).toHaveText('Game over. Score: 1.')
  await page.clock.resume() // The checker needs working timers.
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])

  await main(page).click()
  await expect(page.locator('[data-score]')).toHaveText('0')
  await expect(main(page)).toHaveText('Pause')
})

test('Restart from pause moves focus to the main button', async ({ page }) => {
  await main(page).click()
  await main(page).click()
  await page.getByRole('button', { name: 'Restart' }).focus()
  await page.keyboard.press('Enter')
  await expect(main(page)).toBeFocused()
  await expect(main(page)).toHaveText('Pause')
})

test('steers with the buttons and by swiping on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1000 })
  await main(page).click()
  await page.getByRole('button', { name: 'Up' }).click()
  await ticks(page, 1)
  expect(await head(page)).toEqual({ x: 10, y: 9 })

  const box = (await page.locator('[data-board]').boundingBox())!
  await page.mouse.move(box.x + 200, box.y + 100)
  await page.mouse.down()
  await page.mouse.move(box.x + 140, box.y + 105, { steps: 3 })
  await page.mouse.up()
  await ticks(page, 1)
  expect(await head(page)).toEqual({ x: 9, y: 9 })
})
