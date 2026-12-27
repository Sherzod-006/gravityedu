import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('kirish oynasi klaviatura bilan ishlaydi', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('banner').getByRole('button', { name: 'Kirish' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'GravityEdu hisobi' })
  const phone = dialog.getByLabel('Telefon raqam')
  await expect(phone).toBeFocused()

  await page.keyboard.type('+998901234567')
  await expect(phone).toHaveValue('90 123 45 67')
  // O‘rtadagi raqamni almashtirganda kursor joyida qoladi.
  await phone.evaluate((input) => input.setSelectionRange(4, 5))
  await page.keyboard.type('99')
  await page.keyboard.press('Backspace')
  await expect(phone).toHaveValue('90 193 45 67')

  await page.keyboard.press('Enter')
  await expect(dialog.getByLabel('Parol', { exact: true })).toBeFocused()
  await expect(dialog.getByText('Parolni kiriting.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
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
