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

  // Karta butunicha bosiladi.
  await main.getByRole('listitem').filter({ hasText: '12-M' }).click({ position: { x: 8, y: 8 } })
  await expect(page.locator('h1')).toContainText('Yangi Ism')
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

test('hamburger menyuda kabinetlar chiqadi va almashtiriladi', async ({ page }) => {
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
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/school/a/students')
  const list = page.getByRole('list', { name: 'Kabinetlarim' })
  await expect(page.locator('h1')).toBeVisible()
  await expect(list).toBeHidden()
  await page.getByRole('button', { name: 'Menyu' }).click()
  await expect(list.getByRole('link')).toHaveText(['A maktab', 'B maktab'])
  await expect(list.locator('[aria-current]')).toHaveText('A maktab')
  await list.getByRole('link', { name: 'B maktab' }).click()
  await expect(page.getByRole('banner')).toContainText('B maktab')
  await expect(list).toBeHidden()
})
