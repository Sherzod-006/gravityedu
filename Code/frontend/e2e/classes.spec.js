import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { CLASS_GROUP, CLASS_GROUPS, CLASS_STUDENTS, enterAs, GRADES, mockCabinet } from './support/mocks.js'

// Bu testlar backendsiz ishlaydi.
test.beforeEach(({ page }) => mockCabinet(page))

const noViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
}
const TEACHERS = [{ membershipId: 'm2', publicId: '22223333', fullName: 'Botir Karimov' }]

test('mudir sinf ochadi, xato maydon yonida chiqadi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 800 })
  await enterAs(page, 'ACADEMIC_MANAGER')
  const sent = []
  await page.route('**/api/schools/*/class-groups/teachers', (route) =>
    route.fulfill({ json: { items: TEACHERS, nextCursor: null } }),
  )
  await page.route('**/api/schools/*/class-groups', (route) => {
    if (route.request().method() === 'GET') {
      return route.fulfill({ json: { academicYear: '2026/2027', unassignedCount: 0, manageableGrades: [5, 6, 7], items: [], nextCursor: null } })
    }
    sent.push(route.request().postDataJSON())
    return sent.length === 1
      ? route.fulfill({ status: 409, json: { code: 'CLASS_EXISTS', message: 'Bu o‘quv yilida shunday sinf bor.' } })
      : route.fulfill({ status: 201, json: { ...CLASS_GROUP, studentCount: 0 } })
  })
  await page.goto('/school/demo/class-groups')
  await expect(page.getByText('2026/2027 o‘quv yili')).toBeVisible()
  await expect(page.getByText('Hali sinf ochilmagan')).toBeVisible()
  await page.getByRole('button', { name: 'Sinf ochish' }).click()
  const dialog = page.getByRole('dialog', { name: 'Sinf ochish' })
  const save = dialog.getByRole('button', { name: 'Sinf ochish' })
  await save.click()
  for (const text of ['Darajani tanlang.', 'Faqat harfini yozing: A, B yoki FIZIKA.', '1 dan 100 gacha butun son kiriting.'])
    await expect(dialog.getByText(text)).toBeVisible()
  await noViolations(page)
  await dialog.getByLabel('Daraja').selectOption('7')
  await dialog.getByLabel('Harfi').fill('7-A')
  await save.click()
  await expect(dialog.getByText('Faqat harfini yozing: A, B yoki FIZIKA.')).toBeVisible()
  await dialog.getByLabel('Harfi').fill('a')
  await dialog.getByLabel('O‘rinlar soni').fill('30')
  await dialog.getByLabel('Sinf rahbari').selectOption('m2')
  await save.click()
  await expect(dialog.getByText('Bu o‘quv yilida shunday sinf bor.')).toBeVisible()
  await expect(dialog.getByLabel('Harfi')).toBeFocused()
  await save.click()
  await expect(page.getByRole('heading', { level: 1, name: '7-A sinf' })).toBeVisible()
  expect(sent).toEqual(Array(2).fill({ grade: 7, name: 'A', capacity: 30, homeroomMembershipId: 'm2' }))
})

test('o‘quvchilar birdan qo‘shiladi, sig‘im to‘lsa tasdiq so‘raladi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 800 })
  await enterAs(page, 'SCHOOL_ADMIN')
  let students = []
  const sent = []
  const group = () => ({ ...CLASS_GROUP, capacity: 1, studentCount: students.length })
  await page.route('**/api/schools/*/class-groups/c1', (route) => route.fulfill({ json: { ...group(), manageableGrades: GRADES, students } }))
  await page.route('**/api/schools/*/class-groups/c1/candidates?*', (route) => {
    const search = new URL(route.request().url()).searchParams.get('search')
    const items = search
      ? [{ id: 'p2', publicId: '22223333', fullName: 'Vali', photoUrl: null, className: '7-B' }]
      : [{ id: 'p1', publicId: '11112222', fullName: 'Ali', photoUrl: null, className: null }]
    return route.fulfill({ json: { items, nextCursor: null } })
  })
  await page.route('**/api/schools/*/class-groups/c1/enrollments{,/*}', (route) => {
    if (route.request().method() === 'DELETE') {
      students = []
      return route.fulfill({ json: { id: 'e1', status: 'WITHDRAWN' } })
    }
    const body = route.request().postDataJSON()
    sent.push(body)
    if (!body.overCapacity) return route.fulfill({ status: 409, json: { code: 'CLASS_FULL', message: 'To‘la' } })
    students = [CLASS_STUDENTS[0]]
    return route.fulfill({ json: { ...group(), addedCount: 2 } })
  })
  await page.goto('/school/demo/class-groups/c1')
  await page.getByRole('button', { name: 'O‘quvchi qo‘shish' }).click()
  const dialog = page.getByRole('dialog', { name: 'O‘quvchi qo‘shish' })
  await dialog.getByRole('button', { name: 'Qo‘shish', exact: true }).click()
  await expect(dialog.getByText('Kamida bitta o‘quvchini tanlang.')).toBeVisible()
  await dialog.getByRole('checkbox', { name: /Ali/ }).check()
  await dialog.getByLabel('Ism yoki ID bo‘yicha qidirish').fill('vali')
  await expect(dialog.getByText('Hozir 7-B sinfda, ko‘chiriladi')).toBeVisible()
  await dialog.getByRole('checkbox', { name: /Vali/ }).check()
  await expect(dialog.getByText('Tanlandi: 2')).toBeVisible()
  await noViolations(page)
  await dialog.getByRole('button', { name: 'Qo‘shish', exact: true }).click()
  await expect(dialog.getByText(/Bo‘sh o‘rin: 1, tanlangan: 2/)).toBeVisible()
  await dialog.getByRole('button', { name: 'Baribir qo‘shish' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Sinfga qo‘shildi: 2')).toBeVisible()
  expect(sent).toEqual([{ studentIds: ['p1', 'p2'] }, { studentIds: ['p1', 'p2'], overCapacity: true }])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

  await page.getByRole('button', { name: 'Sinfdan chiqarish: Aziza Karimova' }).click()
  const confirm = page.getByRole('dialog', { name: 'O‘quvchi sinfdan chiqarilsinmi?' })
  await confirm.getByRole('button', { name: 'Sinfdan chiqarish' }).click()
  await expect(confirm).toBeHidden()
  await expect(page.getByText('Sinfda hali o‘quvchi yo‘q')).toBeVisible()
  await expect(page.getByRole('group', { name: 'O‘quvchilar' })).toBeFocused()
})

test('sinf tahrirlanadi, bo‘shi o‘chiriladi', async ({ page }) => {
  await enterAs(page, 'SCHOOL_ADMIN')
  let sent
  await page.route('**/api/schools/*/class-groups/teachers', (route) =>
    route.fulfill({ json: { items: TEACHERS, nextCursor: null } }),
  )
  await page.route('**/api/schools/*/class-groups/c1', (route) => {
    const method = route.request().method()
    if (method === 'PUT') sent = route.request().postDataJSON()
    return route.fulfill({ json: method === 'DELETE' ? { id: 'c1' } : { ...CLASS_GROUP, studentCount: 0, manageableGrades: GRADES, students: [] } })
  })
  await page.goto('/school/demo/class-groups')
  await page.getByRole('link', { name: '7-A' }).click()
  await page.getByRole('button', { name: 'Sinfni tahrirlash' }).click()
  const dialog = page.getByRole('dialog', { name: 'Sinfni tahrirlash' })
  await expect(dialog.getByLabel('Sinf rahbari')).toHaveValue('m2')
  await dialog.getByLabel('Sinf rahbari').selectOption('')
  await dialog.getByRole('button', { name: 'Saqlash' }).click()
  await expect(dialog).toBeHidden()
  expect(sent).toEqual({ grade: 7, name: 'A', capacity: 30, homeroomMembershipId: null })

  await page.getByRole('button', { name: 'Sinfni o‘chirish' }).click()
  await page.getByRole('dialog', { name: 'Sinf o‘chirilsinmi?' }).getByRole('button', { name: 'Sinfni o‘chirish' }).click()
  await expect(page).toHaveURL(/\/class-groups$/)
  await expect(page.getByText('7-A sinf o‘chirildi.')).toBeVisible()
})

test('o‘qituvchi sinfni ko‘radi, lekin o‘zgartirmaydi, o‘quvchiga bo‘lim chiqmaydi', async ({ page }) => {
  await enterAs(page, 'TEACHER')
  const viewed = { canManage: false, canOpenStudents: false }
  await page.route('**/api/schools/*/class-groups', (route) =>
    route.fulfill({
      json: {
        academicYear: '2026/2027',
        unassignedCount: 5,
        manageableGrades: [],
        items: CLASS_GROUPS.map((group) => ({ ...group, ...viewed })),
        nextCursor: null,
      },
    }),
  )
  await page.route('**/api/schools/*/class-groups/c1', (route) =>
    route.fulfill({ json: { ...CLASS_GROUP, ...viewed, manageableGrades: [], students: CLASS_STUDENTS } }),
  )
  await page.goto('/school/demo/class-groups')
  await expect(page.getByRole('link', { name: '10-A' })).toBeVisible()
  await expect(page.getByText('Sig‘imdan 1 ta ortiq')).toBeVisible()
  await expect(page.getByText('To‘lgan')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sinf ochish' })).toHaveCount(0)
  await page.getByRole('link', { name: '7-A' }).click()
  await expect(page.getByText('Aziza Karimova')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Aziza Karimova' })).toHaveCount(0)
  await expect(page.getByRole('main').getByRole('button', { name: /sinf|qo‘shish/i })).toHaveCount(0)

  await enterAs(page, 'STUDENT')
  await page.goto('/school/demo')
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Davomat' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sinflar' })).toHaveCount(0)
})
