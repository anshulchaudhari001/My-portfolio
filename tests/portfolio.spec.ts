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
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('canvas,.stage,.gallery-nav')).toHaveCount(0)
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
for (const width of [1440, 390]) {
  test('native vertical scroll and project access at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const assets: string[] = []
    page.on('request', (r) => assets.push(r.url()))
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const projects = page.locator('.project')
    await expect(projects).toHaveCount(3)
    const positions = await projects.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().top + scrollY),
    )
    expect(positions[0]).toBeLessThan(1200)
    for (let i = 1; i < 3; i++) expect(positions[i] - positions[i - 1]).toBeGreaterThan(250)
    await page.getByRole('link', { name: 'View my work' }).click()
    await expect
      .poll(() => page.locator('#work').evaluate((e) => e.getBoundingClientRect().top))
      .toBeLessThan(100)
    // Complete the anchor animation before simulating instant jumps between cards.
    await expect(page.locator('html')).not.toHaveClass(/lenis-scrolling/)
    for (const i of [0, 1, 2, 1, 0]) {
      const card = projects.nth(i)
      await page.evaluate((y) => scrollTo({ top: y - 140, behavior: 'instant' }), positions[i])
      await expect
        .poll(() => card.evaluate((e) => Math.abs(e.getBoundingClientRect().top - 140)))
        .toBeLessThan(2)
      await expect(card.locator('.mockup')).toBeInViewport({ ratio: 0.95 })
      await expect(card.getByText('View project')).toBeEnabled()
      expect(await page.evaluate(() => scrollX)).toBe(0)
    }
    await page.mouse.move(width / 2, 440)
    const start = await page.evaluate(() => scrollY)
    await page.mouse.wheel(0, 320)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 280)
    await page.mouse.wheel(0, -320)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(start + 40)
    expect(assets.filter((url) => /sculpture|form[0-9].webp|three\.module/.test(url))).toEqual([])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('.horizon svg')).toHaveCSS('animation-name', 'none')
  })
}

test('scroll position drives project framing, focus and motion preferences take priority', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 820 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const art = page.locator('.mockup').first()
  const top = await art.evaluate((el) => el.getBoundingClientRect().top + scrollY)
  const move = async (y: number) =>
    page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y)
  const clip = () => art.evaluate((el) => getComputedStyle(el).clipPath)
  await move(top - 720)
  await expect(art).toHaveCSS('animation-name', 'expand-frame')
  await expect.poll(clip).toMatch(/inset\([1-9]/)
  const intermediate = await clip()
  await move(top - 230)
  await expect.poll(clip).not.toBe(intermediate)
  await move(top - 720)
  await expect.poll(clip).toBe(intermediate)
  await move(top - 230)
  await art.hover({ position: { x: 90, y: 80 } })
  const pointer = art.locator('.project-pointer')
  await expect(pointer).toHaveCSS('opacity', '1')
  const initial = await pointer.boundingBox()
  await art.hover({ position: { x: 350, y: 190 } })
  await expect.poll(async () => (await pointer.boundingBox())!.x).toBeGreaterThan(initial!.x + 140)
  await art.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(art).toBeFocused()
  await page.mouse.move(0, 0)
  await page.getByRole('button', { name: 'Backend' }).click()
  await expect(page.locator('.tech li:visible')).toHaveCount(3)
  await page.getByText('Discover', { exact: true }).click()
  await expect(page.locator('details[open] p')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(art).toHaveCSS('animation-name', 'none')
  await expect(art).toHaveCSS('transform', 'none')
  await expect(page.locator('.project-pointer').first()).toHaveCSS('opacity', '0')
})

test('touch layouts do not require hover to open or dismiss projects', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'no-preference',
  })
  try {
    await page.goto('http://127.0.0.1:4173/')
    const art = page.locator('.mockup').first()
    await art.tap()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Close project' }).tap()
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(art.locator('.project-pointer')).toHaveCSS('opacity', '0')
    await expect(page.locator('.mockup').nth(1)).toHaveCSS('animation-name', 'expand-frame')
  } finally {
    await page.close()
  }
})

test('project links open working samples without leaving the portfolio', async ({ page }) => {
  await page.goto('/#project-devtrack')
  const dialog = page.getByRole('dialog')
  await dialog.getByText('Start', { exact: true }).click()
  await expect(dialog.getByRole('timer')).not.toHaveText('25:00')
  await dialog.getByText('Pause', { exact: true }).click()
  await dialog.getByText('Reset', { exact: true }).click()
  await expect(dialog.getByRole('timer')).toHaveText('25:00')
  await page.keyboard.press('Escape')
  await page.locator('.mockup').nth(1).click()
  await expect(page).toHaveURL(/#project-resume$/)
  await dialog.getByLabel('Sample skills').fill('ReactJS, Node.js, Amazon Web Services')
  await expect(dialog.locator('output')).toHaveText('3 of 3 skills matched')
  await page.keyboard.press('Escape')
  await page.locator('.mockup').last().click()
  await dialog.getByText('Log sample visit').click()
  await dialog.getByRole('checkbox').check()
  await expect(dialog.locator('output')).toHaveText('Completed')
  await dialog.getByText('Reset visit').click()
  await expect(dialog.getByRole('checkbox')).toBeHidden()
})

test('keyboard search connects case studies, journal entries and samples', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const field = page.getByRole('searchbox')
  await field.fill('DevTrack')
  await field.press('Enter')
  await expect(page).toHaveURL(/work\/devtrack\/$/)
  await page.getByRole('link', { name: /Why a focus timer/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Why a focus timer needs a deadline',
  )
  await page.getByRole('link', { name: /Try the DevTrack sample/ }).click()
  await expect(page.getByRole('dialog', { name: 'DevTrack' })).toBeVisible()
})

test('Lenis follows navigation, honors motion preferences, and filters search', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const root = page.locator('html')
  await expect(root).toHaveClass(/lenis/)
  const nav = page.getByRole('navigation')
  await nav.getByText('About').click()
  await expect(page).toHaveURL(/#about$/)
  await expect(nav.getByText('About')).toHaveAttribute('aria-current', 'location')
  await expect
    .poll(() => page.locator('#about').evaluate((el) => Math.round(el.getBoundingClientRect().top)))
    .toBe(90)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(root).not.toHaveClass(/lenis/)
  await page.getByLabel('Find a project or section').click()
  await page.getByRole('searchbox').fill('hcp')
  await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('Toggle menu').click()
  await nav.getByText('Work').click()
  await expect(nav).toBeHidden()
  await expect(page).toHaveURL(/#work$/)
})
