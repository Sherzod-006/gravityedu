import { expect, test } from '@playwright/test'
import { ACTIVITY, mockCabinet, USER } from './support/mocks.js'

// Bu testlar backendsiz ishlaydi.
test.beforeEach(({ page }) => mockCabinet(page))

test('chiroq navbar va profilda ko‘rinadi, kartasi yo‘qda chiqmaydi', async ({ page }) => {
  let presence = { present: true, changedAt: null, school: null }
  await page.route('**/api/me/presence', (route) => route.fulfill({ json: { presence } }))
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/me')
    await expect(page.getByRole('banner').getByText('Maktabda')).toBeAttached()
    await expect(page.getByRole('region', { name: 'Shaxsiy guvohnoma' }).getByText('Maktabda')).toBeVisible()
  }
  await expect(page.getByRole('banner').getByText('Maktabda')).toBeVisible()
  presence = { ...presence, present: false }
  await page.reload()
  await expect(page.getByRole('banner').getByText('Maktabda emas')).toBeVisible()
  presence = null
  await page.reload()
  await expect(page.getByRole('banner')).toContainText(USER.fullName)
  await expect(page.getByText(/^Maktabda/)).toHaveCount(0)
})

test('o‘z faoliyati profilda, davomi tugma bilan ochiladi', async ({ page }) => {
  await page.route('**/api/me/activity*', (route) => {
    const next = new URL(route.request().url()).searchParams.get('cursor') === 'a2'
    return route.fulfill({
      json: next ? { items: ACTIVITY.slice(2), nextCursor: null } : { items: ACTIVITY.slice(0, 2), nextCursor: 'a2' },
    })
  })
  await page.goto('/me')
  await page.getByRole('tab', { name: 'Faoliyat' }).click()
  const main = page.getByRole('main')
  const items = main.getByRole('list', { name: 'Faoliyat' }).getByRole('listitem')
  await expect(items).toHaveCount(2)
  await expect(items.first()).toContainText('Ma’lumotlarini o‘zgartirdi (telefon, viloyat)')
  await expect(items.first()).toContainText('Maktabda')
  await expect(items.nth(1)).toContainText(`Rol berdi (${USER.fullName}, Fan o‘qituvchisi)`)
  await expect(items.nth(1)).toContainText('Maktabdan tashqarida')
  await expect(main.getByText('sizdan yuqori turgan, shunga huquqi bor rahbarlar ko‘radi')).toBeVisible()
  await main.getByRole('button', { name: 'Yana ko‘rsatish' }).click()
  await expect(items).toHaveCount(3)
  await expect(items.nth(2)).toContainText('Joyi noma’lum')
  await expect(main.getByRole('button', { name: 'Yana ko‘rsatish' })).toHaveCount(0)
})

test('rahbar ro‘yxatdan odam profiliga kirib faoliyatini ko‘radi', async ({ page }) => {
  await page.goto('/school/demo/staff')
  const main = page.getByRole('main')
  await main.getByRole('link', { name: USER.fullName }).click()
  await expect(page).toHaveURL(/\/school\/demo\/people\/48271935$/)
  await expect(page.locator('h1')).toHaveText(USER.fullName)
  await expect(main.getByText('Maktabda', { exact: true }).first()).toBeVisible()
  await expect(main.getByRole('list', { name: 'Faoliyat' }).getByRole('listitem')).toHaveCount(3)

  await page.route(/\/api\/schools\/[^/]+\/members\/\d+$/, (route) =>
    route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: 'Topilmadi.' } }),
  )
  await page.reload()
  await expect(main.getByText('Bu odam maktab a’zosi emas.')).toBeVisible()
})
