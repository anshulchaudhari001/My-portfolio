import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
for (const [width, height] of [
  [1440, 900],
  [768, 1024],
  [390, 844],
]) {
  test('layout ' + width, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.waitForSelector('.controls', { state: 'visible' })
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('canvas')).toBeHidden()
    await expect(page).toHaveScreenshot('hero-' + width + '.png', {
      maxDiffPixelRatio: 0.02,
      mask: [page.locator('.progress')],
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    if (width <= 960) {
      await page.getByLabel('Toggle menu').click()
      await expect(page.getByRole('navigation')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.getByRole('navigation')).toBeHidden()
    }
    await page.getByLabel('Next sculpture').click()
    await expect(page.locator('.controls')).toContainText('Helix')
    await page.getByLabel('Previous sculpture').click()
    await page.getByText('View my work').click()
    const trigger = page.getByRole('button', { name: 'View project', exact: true }).first()
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await page.getByText('Backend', { exact: true }).click()
    await expect(page.locator('.tech li:visible')).toHaveCount(3)
    await page.getByText('Discover', { exact: true }).click()
    await expect(page.locator('details[open]')).toHaveCount(1)
    await page.getByText('Copy email').click()
    await expect(page.locator('.copy')).toHaveText(/Copied|Select/)
    expect(errors).toEqual([])
    if (width === 1440) {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    }
  })
}
test('motion loads, pauses and resumes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 })
  await page.getByLabel('Pause animation').click()
  await expect(page.locator('.stage img')).toBeVisible()
  await page.getByLabel('Play animation').click()
  await expect(page.locator('canvas')).toBeVisible()
})
test('fallback when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...rest: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...rest])
      },
    })
  })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.locator('astro-island:not([ssr]) .controls').waitFor()
  await expect(page.locator('.stage img')).toBeVisible()
  await expect(page.locator('canvas')).toBeHidden()
  await page.getByLabel('Next sculpture').click()
  await expect(page.locator('.stage img')).toHaveAttribute('src', '/images/form1.webp')
})
test('mobile motion is opt-in', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByLabel('Play animation').click()
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 })
})
test('scroll gallery follows the active project in both directions', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
  })
  await page.goto('/')
  await page.locator('#work.cinematic').waitFor()
  await page.getByRole('link', { name: 'View my work' }).click()
  const number = page.getByLabel('Project number')
  const aligned = async () => {
    const marker = await page.locator('.stage').boundingBox()
    const line = await page.locator('.orbit-line').boundingBox()
    return Math.abs(marker!.y + marker!.height / 2 - line!.y - line!.height / 2)
  }
  await expect.poll(aligned).toBeLessThan(3)
  await page.getByLabel('Next project').click()
  await expect(number).toHaveText('2 / 3')
  await page.getByRole('button', { name: 'View Forma project' }).click()
  await expect(page.getByRole('dialog', { name: 'Forma' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('ArrowRight')
  await expect(number).toHaveText('3 / 3')
  await expect(page.getByLabel('Next project')).toHaveAttribute('aria-disabled', 'true')
  await page.getByLabel('Previous project').click()
  await expect(number).toHaveText('2 / 3')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.gallery-nav')).toBeHidden()
  await expect(page.locator('.project[inert]')).toHaveCount(0)
  await expect(page.locator('.stage')).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 0, /)
})
