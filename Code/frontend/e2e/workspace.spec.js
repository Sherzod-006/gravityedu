import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { mockCabinet, USER } from './support/mocks.js'

// Bu testlar backendsiz ishlaydi.
test.beforeEach(({ page }) => mockCabinet(page))

test('profilda ism tahrirlanadi', async ({ page }) => {
  let fail = true
  await page.route('**/api/me', (route) => {
    if (fail) return route.fulfill({ status: 500, json: {} })
    return route.fulfill({ json: { user: { ...USER, ...route.request().postDataJSON() } } })
  })
  await page.goto('/me')
  const main = page.getByRole('main')
  const edit = main.getByRole('button', { name: 'Ismni tahrirlash' })
  const input = main.getByLabel('Ism va familiya')
  await edit.click()
  await expect(input).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(edit).toBeFocused()

  await edit.click()
  await input.fill(' ')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Ism va familiyangizni kiriting.')).toBeVisible()
  await input.fill('Yangi Ism')
  await page.keyboard.press('Enter')
  // Saqlash xatosida yozilgan qiymat yo‘qolmaydi.
  await expect(main.getByText('Kutilmagan xato')).toBeVisible()
  await expect(input).toHaveValue('Yangi Ism')
  fail = false
  await page.keyboard.press('Enter')
  await expect(main.getByRole('heading', { name: 'Yangi Ism' })).toBeVisible()
  await expect(page.getByRole('banner')).toContainText('Yangi Ism')
  await expect(edit).toBeFocused()

  // Profilda faqat shaxsiy ma’lumot: kabinetlar navbarda.
  await expect(main.getByRole('link')).toHaveCount(0)
})

test('profilda parol almashtiriladi va hisobdan chiqiladi', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.route('**/api/me/password', (route) =>
    route.request().postDataJSON().currentPassword === 'eski-parol'
      ? route.fulfill({ json: { user: USER } })
      : route.fulfill({ status: 400, json: { code: 'WRONG_PASSWORD', message: 'Hozirgi parol noto‘g‘ri.' } }),
  )
  await page.route('**/api/auth/logout', (route) => route.fulfill({ json: { user: null } }))
  await page.goto('/me')
  const main = page.getByRole('main')
  const change = main.getByRole('button', { name: 'Parolni almashtirish' })
  await change.click()
  const current = main.getByLabel('Hozirgi parol')
  await expect(current).toBeFocused()
  await current.fill('xato')
  await main.getByLabel('Yangi parol').fill('qisqa')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Parol kamida 8 ta')).toBeVisible()
  await main.getByLabel('Yangi parol').fill('yangi-parol')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Hozirgi parol noto‘g‘ri.')).toBeVisible()
  await expect(current).toBeFocused()
  await current.fill('eski-parol')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Parol almashtirildi.')).toBeVisible()
  await expect(change).toBeFocused()

  await main.getByRole('button', { name: 'Hisobdan chiqish' }).click()
  await expect(page.locator('h1')).toHaveText('Davom etish uchun kiring')
})

test('boshqaruv panelida bo‘lim qidiriladi', async ({ page }) => {
  await page.goto('/school/demo')
  const main = page.getByRole('main')
  await expect(page.locator('h1')).toContainText(USER.fullName)
  await expect(main.getByRole('link')).toHaveCount(17)
  const search = main.getByLabel('Bo‘limni topish')
  await search.fill("o'quv")
  await expect(main.getByRole('link')).toHaveText(['O‘quvchilar'])
  await search.fill('yo‘q bo‘lim')
  await expect(main.getByText('Bunday bo‘lim topilmadi')).toBeVisible()
  await main.getByRole('button', { name: 'Qidiruvni tozalash' }).click()
  await search.fill('davom')
  await main.getByRole('link', { name: 'Davomat' }).click()
  await expect(page.locator('h1')).toHaveText('Davomat')
})

test('yon menyu yig‘iladi va holati saqlanadi', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/school/demo')
  const nav = page.getByRole('navigation')
  const width = async () => (await nav.boundingBox()).width
  expect(await width()).toBeGreaterThan(200)
  await page.getByRole('button', { name: 'Menyuni yig‘ish' }).click()
  expect(await width()).toBeLessThan(90)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Menyuni yoyish' })).toBeVisible()
  expect(await width()).toBeLessThan(90)
  await nav.getByRole('link', { name: 'Davomat' }).click()
  await expect(page.locator('h1')).toHaveText('Davomat')
})

test('navbardagi kabinetlar ochiladi va almashtiriladi', async ({ page }) => {
  const schools = ['A', 'B'].map((name) => ({
    school: { id: name.toLowerCase(), name: `${name} maktab` },
    roles: ['TEACHER'],
  }))
  await page.route('**/api/me/schools', (route) =>
    route.fulfill({ json: { items: schools, nextCursor: null } }),
  )
  await page.route('**/api/schools/*/workspace', (route) =>
    route.fulfill({
      json: schools.find(({ school }) => route.request().url().includes(`/${school.id}/`)),
    }),
  )
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/me')
  const toggle = page.getByRole('button', { name: 'Kabinetlar' })
  const list = page.getByRole('list', { name: 'Kabinetlarim' })
  await toggle.click()
  await expect(list.getByRole('link')).toHaveCount(2)
  const box = await list.boundingBox()
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(320)
  await page.keyboard.press('Escape')
  await expect(list).toBeHidden()
  await expect(toggle).toBeFocused()
  await toggle.click()
  await page.getByRole('contentinfo').click({ position: { x: 2, y: 2 } })
  await expect(list).toBeHidden()

  await toggle.click()
  await list.getByRole('link', { name: 'A maktab' }).click()
  await expect(page.getByRole('banner')).toContainText('A maktab')
  await expect(list).toBeHidden()
  await toggle.click()
  await expect(list.locator('[aria-current]')).toContainText('A maktab')
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
  await list.getByRole('link', { name: 'B maktab' }).click()
  await expect(page.getByRole('banner')).toContainText('B maktab')
})
