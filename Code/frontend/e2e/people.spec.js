import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { MEMBER, mockCabinet, SCHOOL, STATISTICS } from './support/mocks.js'

// Bu testlar backendsiz ishlaydi.
test.beforeEach(({ page }) => mockCabinet(page))

const enterAs = (page, ...roles) =>
  page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: { ...SCHOOL, roles } }))
const TEACHER = { id: 'm9', roleCode: 'TEACHER', startsOn: '2026-12-27' }
const NEW_PERSON = { id: '9', publicId: '12345678', fullName: 'Yangi Ustoz', photoUrl: null, roles: [] }

test('administrator ID orqali rol beradi va tugatadi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 800 })
  await enterAs(page, 'SCHOOL_ADMIN')
  let items = []
  let sent
  await page.route('**/api/schools/*/members?*', (route) => route.fulfill({ json: { items, nextCursor: null } }))
  await page.route('**/api/schools/*/people/*', (route) =>
    route.request().url().endsWith('/12345678')
      ? route.fulfill({ json: NEW_PERSON })
      : route.fulfill({ status: 404, json: { code: 'PERSON_NOT_FOUND', message: 'Bunday ID topilmadi.' } }),
  )
  await page.route('**/api/schools/*/memberships{,/*}', (route) => {
    if (route.request().method() === 'DELETE') {
      items = []
      return route.fulfill({ json: { id: 'm9', status: 'ENDED' } })
    }
    sent = route.request().postDataJSON()
    items = [{ ...NEW_PERSON, roles: [TEACHER] }]
    return route.fulfill({ status: 201, json: items[0] })
  })
  await page.goto('/school/demo/staff')
  const main = page.getByRole('main')
  await expect(main.getByText('Hali xodim yo‘q')).toBeVisible()

  const add = main.getByRole('button', { name: 'Rol berish' }).first()
  await add.click()
  const dialog = page.getByRole('dialog', { name: 'Rol berish' })
  const id = dialog.getByLabel('ID raqami')
  await expect(id).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog.getByText('8 ta raqam kiriting.')).toBeVisible()
  await expect(dialog.getByText('Rolni tanlang.')).toBeVisible()
  await id.fill('9999 9999')
  await expect(dialog.getByText('Bunday ID topilmadi.')).toBeVisible()
  await dialog.getByLabel('Rol', { exact: true }).selectOption('TEACHER')
  await dialog.getByRole('button', { name: 'Rol berish' }).click()
  await expect(id).toBeFocused()
  expect(sent).toBeUndefined()

  await id.fill('1234 5678')
  await expect(dialog.getByText('Yangi Ustoz')).toBeVisible()
  await expect(dialog.getByText('Bunday ID topilmadi.')).toHaveCount(0)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((violation) => violation.id)).toEqual([])
  await dialog.getByRole('button', { name: 'Rol berish' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Yangi Ustoz: rol berildi.')).toBeVisible()
  expect(sent).toEqual({ publicId: '12345678', roleCode: 'TEACHER' })
  await expect(main.locator('tbody')).toContainText('2026-yil 27-dekabrdan')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

  await main.getByRole('button', { name: 'Rolni tugatish: O‘qituvchi, Yangi Ustoz' }).click()
  const confirm = page.getByRole('dialog', { name: 'Rol tugatilsinmi?' })
  await confirm.getByRole('button', { name: 'Rolni tugatish' }).click()
  await expect(confirm).toBeHidden()
  await expect(main.getByText('Hali xodim yo‘q')).toBeVisible()
  await expect(main.getByRole('group', { name: 'Xodimlar' })).toBeFocused()
})

test('xodimlar qidiriladi va sahifalanadi, direktor rol bermaydi', async ({ page }) => {
  await page.route('**/api/schools/*/members?*', (route) => {
    const query = new URL(route.request().url()).searchParams
    if (query.get('search') === 'yo‘q') return route.fulfill({ json: { items: [], nextCursor: null } })
    const second = query.get('cursor') === 'c2'
    const items = [{ ...MEMBER, fullName: second ? 'Ikkinchi' : 'Birinchi' }]
    return route.fulfill({ json: { items, nextCursor: second ? null : 'c2' } })
  })
  await page.goto('/school/demo/staff')
  const main = page.getByRole('main')
  await expect(main.getByText('Birinchi')).toBeVisible()
  await expect(main.getByRole('button', { name: /Rol/ })).toHaveCount(0)
  await main.getByRole('button', { name: 'Keyingi' }).click()
  await expect(main.getByText('Ikkinchi')).toBeVisible()
  await expect(main.getByRole('button', { name: 'Keyingi' })).toBeDisabled()
  await main.getByRole('button', { name: 'Oldingi' }).click()
  await expect(main.getByText('Birinchi')).toBeVisible()
  await main.getByLabel('Ism yoki ID bo‘yicha qidirish').fill('yo‘q')
  await expect(main.getByText('Hech kim topilmadi')).toBeVisible()
  await main.getByRole('button', { name: 'Qidiruvni tozalash' }).click()
  await expect(main.getByText('Birinchi')).toBeVisible()
})

test('o‘qituvchi ko‘rsatkich va odamlar bo‘limini ko‘rmaydi', async ({ page }) => {
  await enterAs(page, 'TEACHER')
  let asked = false
  await page.route('**/api/schools/*/statistics', (route) => {
    asked = true
    return route.fulfill({ status: 403, json: {} })
  })
  await page.route('**/api/schools/*/members?*', (route) =>
    route.fulfill({ status: 403, json: { code: 'ROLE_NOT_ALLOWED', message: 'Bu bo‘lim sizning rolingizga ochiq emas.' } }),
  )
  await page.goto('/school/demo')
  await expect(page.getByRole('region', { name: 'Maktab kartasi' })).toBeVisible()
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Davomat' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Xodimlar' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Ko‘rsatkichlar' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Hozir maktabda' })).toHaveCount(0)
  expect(asked).toBe(false)
  await page.goto('/school/demo/staff')
  await expect(page.getByText('Bu bo‘lim sizning rolingizga ochiq emas.')).toBeVisible()
})

test('diagrammalar klaviatura, sichqoncha va jadval bilan o‘qiladi', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/school/demo')
  const main = page.getByRole('main')
  const trend = main.getByRole('group', { name: 'Oxirgi 12 oyda odamlar soni' })
  const tip = trend.getByRole('status')
  await main.getByRole('button', { name: /^Oxirgi 12 oyda/ }).focus()
  await page.keyboard.press('Tab')
  await expect(trend).toBeFocused()
  await expect(tip).toContainText('2026-yil dekabr')
  await expect(tip).toContainText('O‘quvchilar128')
  await page.keyboard.press('Home')
  await expect(tip).toContainText('2026-yil yanvar')
  await page.keyboard.press('Escape')
  await expect(tip).toBeEmpty()
  const box = await tip.locator('..').boundingBox()
  await page.mouse.move(box.x + box.width / 24, box.y + 50)
  await expect(tip).toContainText('2026-yil yanvar')

  await main.getByRole('button', { name: 'Oxirgi 12 oyda odamlar soni: jadvalda ko‘rish' }).click()
  const table = main.getByRole('table', { name: 'Oxirgi 12 oyda odamlar soni' })
  await expect(table.getByRole('row')).toHaveCount(13)
  await expect(table.getByRole('row').nth(1)).toContainText('2026-yil dekabr')
  await expect(main.getByText('Toshkent shahri')).toBeVisible()
  await expect(main.getByText('2 yil')).toBeVisible()
})

test('ko‘rsatkichlar bo‘sh va xato holatda', async ({ page }) => {
  let fail = true
  await page.route('**/api/schools/*/statistics', (route) =>
    fail
      ? route.fulfill({ status: 400, json: {} })
      : route.fulfill({
          json: {
            ...STATISTICS,
            studentsPerTeacher: null,
            regions: [],
            studentAges: STATISTICS.studentAges.map((row) => ({ ...row, count: 0 })),
          },
        }),
  )
  await page.goto('/school/demo')
  const main = page.getByRole('main')
  await expect(main.getByText('Kutilmagan xato')).toBeVisible()
  fail = false
  await main.getByRole('button', { name: 'Qayta urinish' }).click()
  await expect(main.getByText('O‘quvchilar yoshi hali ma’lum emas')).toBeVisible()
  await expect(main.getByText('Viloyatlar hali ma’lum emas')).toBeVisible()
  await expect(main.getByText('Bir o‘qituvchiga o‘quvchi')).toHaveCount(0)
})
