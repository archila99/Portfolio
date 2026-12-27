import { expect, test } from '@playwright/test'

test('plays, scores, pauses, ends at the wall and restarts', async ({ page }) => {
  // Fixed food at (12, 12); the snake starts at (10, 10) moving right.
  await page.addInitScript(() => {
    Math.random = () => 0.6
  })
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(1000)
  await page.goto('/game')
  const ticks = (n: number) => page.clock.runFor(150 * n)
  const score = page.locator('[data-score]')

  await page.getByRole('button', { name: 'Play' }).click()
  await ticks(2)
  await page.keyboard.press('ArrowLeft') // Reversing is ignored.
  await page.keyboard.press('ArrowDown')
  await page.evaluate(() => {
    Math.random = () => 0
  })
  await ticks(2)
  await expect(score).toHaveText('1')
  await expect(page.locator('[data-length]')).toHaveText('2')

  await page.keyboard.press('Space')
  await expect(page.getByText('Paused. Tap Resume or press Space.')).toBeVisible()
  await ticks(20)
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
  await page.keyboard.press('Space')
  await ticks(10)
  await expect(page.getByText('Game over. Tap Restart to play again.')).toBeVisible()

  await page.getByRole('button', { name: 'Restart' }).click()
  await expect(score).toHaveText('0')
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
})

test('on-screen arrows steer on small screens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(1000)
  await page.goto('/game')
  await page.getByRole('button', { name: 'Play' }).click()
  await page.getByRole('button', { name: 'Up' }).click()
  await page.clock.runFor(150)
  const index = await page
    .locator('[data-board] > div')
    .evaluateAll((cells) => cells.findIndex((cell) => cell.className === 'game-snake'))
  expect(index).toBe(9 * 20 + 10)
})
