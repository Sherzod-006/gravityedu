import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const USER = { personId: '1', fullName: 'Sinov Shaxs', email: 'sinov@example.com' }

// Bu testlar backendsiz ishlaydi. Server tomoni Code/backend/test/auth.e2e-spec.ts da.
test.beforeEach(async ({ page }) => {
  let user = null
  const reply = (route) => route.fulfill({ json: { user } })
  await page.route('**/api/auth/session', reply)
  await page.route('**/api/auth/login', (route) => {
    user = USER
    return reply(route)
  })
  await page.route('**/api/auth/logout', (route) => {
    user = null
    return reply(route)
  })
})

test('klaviatura bilan kirish va chiqish', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  const trigger = page.getByRole('banner').getByRole('button', { name: 'Kirish' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'GravityEdu hisobi' })
  const email = dialog.getByLabel('Email')
  await expect(email).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()

  await page.keyboard.press('Enter')
  await page.keyboard.type(USER.email)
  await page.keyboard.press('Enter')
  await expect(dialog.getByLabel('Parol', { exact: true })).toBeFocused()
  await expect(dialog.getByText('Parolni kiriting.')).toBeVisible()
  await page.keyboard.type('sinov-parol')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()

  const account = page.getByRole('group', { name: 'Hisob' })
  await expect(account).toContainText(USER.fullName)
  await expect(account).toBeFocused()
  await page.reload()
  await expect(account).toContainText(USER.fullName)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0)
  await account.getByRole('button', { name: 'Chiqish' }).click()
  await expect(trigger).toBeVisible()
  await expect(account).toBeFocused()
})

for (const colorScheme of ['light', 'dark']) {
  for (const width of [320, 1280]) {
    test(`kirish oynasi: ${colorScheme}, ${width}px`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      await page.getByRole('button', { name: 'Kirish' }).click()
      const dialog = page.getByRole('dialog')
      for (const mode of ['Kirish', 'Ro‘yxatdan o‘tish']) {
        await dialog.getByRole('button', { name: mode, exact: true }).click()
        for (const submitted of [false, true]) {
          if (submitted) await dialog.locator('[type=submit]').click()
          const { violations } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
            .analyze()
          expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)])).toEqual([])
          expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
        }
      }
    })
  }
}
