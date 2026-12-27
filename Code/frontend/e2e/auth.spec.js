import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { SCHOOL, USER } from './support/mocks.js'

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
  await page.setViewportSize({ width: 1280, height: 800 })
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

test('maktab kabineti avval kirishni so‘raydi, keyin shu sahifani ochadi', async ({ page }) => {
  await page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: SCHOOL }))
  await page.goto('/school/1/students')
  await expect(page.locator('h1')).toHaveText('Davom etish uchun kiring')
  await expect(page.getByRole('link', { name: 'Davomat' })).toHaveCount(0)
  const main = page.getByRole('main')
  await main.getByLabel('Email').fill(USER.email)
  await main.getByLabel('Parol', { exact: true }).fill('sinov-parol')
  await main.getByRole('button', { name: 'Hisobga kirish' }).click()
  await expect(page.locator('h1')).toHaveText('O‘quvchilar')
  await expect(page.getByRole('banner')).toContainText('Fan o‘qituvchisi, Direktor')
  await expect(main).toBeFocused()

  await page.getByRole('button', { name: 'Chiqish' }).click()
  await expect(page.locator('h1')).toHaveText('Davom etish uchun kiring')
})

test('begona maktab kabineti ochilmaydi, roli yo‘q odamga kabinetlar ko‘rinmaydi', async ({ page }) => {
  await page.route('**/api/auth/session', (route) => route.fulfill({ json: { user: USER } }))
  await page.route('**/api/me/{schools,sessions}', (route) =>
    route.fulfill({ json: { items: [], nextCursor: null } }),
  )
  await page.route('**/api/schools/*/workspace', (route) =>
    route.fulfill({ status: 403, json: { code: 'SCHOOL_ACCESS_DENIED', message: '-' } }),
  )
  await page.goto('/school/begona/students')
  await expect(page.locator('h1')).toHaveText('Bu kabinetga ruxsatingiz yo‘q')
  await expect(page.getByRole('link', { name: 'Davomat' })).toHaveCount(0)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])

  // Roli yo‘q odamga kabinetga oid hech narsa ko‘rinmaydi.
  for (const path of ['/school/begona/students', '/me']) {
    const loaded = page.waitForResponse('**/api/me/schools')
    await page.goto(path)
    await loaded
    await expect(page.getByRole('group', { name: 'Hisob' })).toBeVisible()
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Kabinetlar' })).toHaveCount(0)
    await expect(page.getByText(/Kabinetlarim|Rollarim/)).toHaveCount(0)
  }
})

for (const action of ['o‘qish', 'saqlash']) {
  test(`server sessiyani rad etsa kirish formasi chiqadi: ${action}`, async ({ page }) => {
    let expired = false
    const reject = (route) => {
      expired = true
      return route.fulfill({ status: 401, json: { code: 'UNAUTHENTICATED', message: '-' } })
    }
    await page.route('**/api/auth/session', (route) =>
      route.fulfill({ json: { user: expired ? null : USER } }),
    )
    const empty = (route) => route.fulfill({ json: { items: [], nextCursor: null } })
    await page.route('**/api/me/schools', action === 'o‘qish' ? reject : empty)
    await page.route('**/api/me/sessions', empty)
    await page.route('**/api/me', reject)
    await page.goto('/me')
    if (action === 'saqlash') {
      await page.getByRole('button', { name: 'Ism va familiya: tahrirlash' }).click()
      await page.getByLabel('Ism va familiya').fill('Yangi Ism')
      await page.keyboard.press('Enter')
    }
    await expect(page.locator('h1')).toHaveText('Davom etish uchun kiring')
  })
}
