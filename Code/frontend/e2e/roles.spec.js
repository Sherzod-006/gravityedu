import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { enterAs, MEMBER, mockCabinet, ROLES } from './support/mocks.js'

// Bu testlar backendsiz ishlaydi.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await mockCabinet(page)
  await enterAs(page, 'SCHOOL_ADMIN')
})

const noViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
}
/** So‘rovlarni yig‘adi. `reply` — har biriga javob, bo‘lmasa hozirgi ro‘yxat. */
const record = async (page, reply = () => null) => {
  const sent = []
  await page.route('**/api/schools/*/roles{,/*}', (route) => {
    const method = route.request().method()
    if (method === 'GET') return route.fulfill({ json: { items: ROLES, nextCursor: null } })
    sent.push([method, new URL(route.request().url()).pathname.split('/').at(-1), route.request().postDataJSON()])
    return route.fulfill(reply(sent.length) ?? { json: { items: ROLES, nextCursor: null } })
  })
  return sent
}

test('administrator rol qo‘shadi: rahbari, sinflari va huquqlari bilan', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  const sent = await record(page, (count) =>
    count === 1 ? { status: 409, json: { code: 'ROLE_EXISTS', message: 'Bunday nomli rol bor.' } } : null,
  )
  await page.goto('/school/demo/roles')
  await page.getByRole('button', { name: 'Rol qo‘shish' }).click()
  const dialog = page.getByRole('dialog', { name: 'Rol qo‘shish' })
  const name = dialog.getByLabel('Rol nomi')
  await expect(name).toBeFocused()
  const save = dialog.getByRole('button', { name: 'Rol qo‘shish' })
  await save.click()
  await expect(dialog.getByText('Rol nomini kiriting, kamida 2 ta belgi.')).toBeVisible()
  await expect(dialog.getByText('Kamida bitta rahbar rolni tanlang.')).toBeVisible()
  await noViolations(page)

  await name.fill('Navbatchi')
  const above = dialog.getByRole('group', { name: 'Kimga bo‘ysunadi' })
  await expect(above.getByLabel('O‘quvchi')).toHaveCount(0)
  await above.getByLabel('Direktor', { exact: true }).check()
  const rights = dialog.getByRole('group', { name: 'Huquqlari' })
  await rights.getByLabel('Ko‘rsatkichlar').check()
  await rights.getByLabel('Sinflarni boshqarish').check()
  // Boshqarish ko‘rishni o‘zi bilan yoqadi.
  await expect(rights.getByLabel('Sinflarni ko‘rish')).toBeChecked()
  await expect(rights.getByLabel('Sinflarni ko‘rish')).toBeDisabled()

  await dialog.getByRole('radio', { name: 'Ayrim sinflar' }).check()
  await expect(rights.getByLabel('Ko‘rsatkichlar')).toHaveCount(0)
  await dialog.getByLabel('Shu darajadan').selectOption('9')
  await dialog.getByLabel('Shu darajagacha').selectOption('5')
  await save.click()
  await expect(dialog.getByText('Darajalarni kichigidan kattasiga tanlang.')).toBeVisible()
  expect(sent).toEqual([])
  await dialog.getByLabel('Shu darajagacha').selectOption('11')
  await noViolations(page)
  await save.click()
  await expect(dialog.getByText('Bunday nomli rol bor.')).toBeVisible()
  await expect(name).toBeFocused()
  await save.click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Rol qo‘shildi.')).toBeVisible()
  expect(sent[1]).toEqual([
    'POST',
    'roles',
    {
      name: 'Navbatchi',
      superiorIds: ['DIRECTOR'],
      gradeFrom: 9,
      gradeTo: 11,
      permissions: ['CLASSES_VIEW', 'CLASSES_MANAGE'],
    },
  ])
})

test('tizim roli sozlanadi, administrator roliga tegilmaydi', async ({ page }) => {
  const sent = await record(page)
  await page.goto('/school/demo/roles')
  await expect(page.getByRole('button', { name: 'Rolni sozlash: Maktab administratori' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Rolni sozlash: O‘quvchi' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Rolni o‘chirish: Direktor' })).toHaveCount(0)
  await expect(page.getByText('Bo‘ysunadi: Boshlang‘ich sinflar mudiri, Yuqori sinflar mudiri')).toHaveCount(2)

  await page.getByRole('button', { name: 'Rolni sozlash: Fan o‘qituvchisi' }).click()
  const dialog = page.getByRole('dialog', { name: 'Rolni sozlash: Fan o‘qituvchisi' })
  await expect(dialog.getByLabel('Rol nomi')).toHaveCount(0)
  await dialog.getByLabel('Ota-onalarni ko‘rish').uncheck()
  await dialog.getByLabel('Yuqori sinflar mudiri').uncheck()
  await dialog.getByRole('button', { name: 'Saqlash' }).click()
  await expect(dialog).toBeHidden()
  expect(sent).toEqual([
    [
      'PUT',
      'TEACHER',
      { name: null, superiorIds: ['PRIMARY_HEAD'], gradeFrom: null, gradeTo: null, permissions: ['CLASSES_VIEW'] },
    ],
  ])

  await page.getByRole('button', { name: 'Rolni sozlash: Sinf rahbari' }).click()
  const homeroom = page.getByRole('dialog', { name: 'Rolni sozlash: Sinf rahbari' })
  await expect(homeroom.getByText('Faqat o‘z sinfi.')).toBeVisible()
  await expect(homeroom.getByText('Butun maktab', { exact: true })).toHaveCount(0)
  await expect(homeroom.getByLabel('Turniketni ochish')).toHaveCount(0)
})

test('rolga odam tayinlanadi, bo‘sh rol o‘chiriladi, odami bori o‘chmaydi', async ({ page }) => {
  let assigned
  const sent = await record(page)
  await page.route('**/api/schools/*/people/*', (route) =>
    route.fulfill({ json: { ...MEMBER, roles: [] } }),
  )
  await page.route('**/api/schools/*/memberships', (route) => {
    assigned = route.request().postDataJSON()
    return route.fulfill({ status: 201, json: MEMBER })
  })
  await page.goto('/school/demo/roles')
  await page.getByRole('button', { name: 'Odam tayinlash: Psixolog' }).click()
  const assign = page.getByRole('dialog', { name: 'Rol berish' })
  await expect(assign.getByLabel('Rol', { exact: true })).toHaveValue('r1')
  await assign.getByLabel('ID raqami').fill('4827 1935')
  await expect(assign.getByText(MEMBER.fullName)).toBeVisible()
  await assign.getByRole('button', { name: 'Rol berish' }).click()
  await expect(assign).toBeHidden()
  expect(assigned).toEqual({ publicId: '48271935', roleId: 'r1' })

  const remove = page.getByRole('button', { name: 'Rolni o‘chirish: Psixolog' })
  const dialog = page.getByRole('dialog', { name: 'Rol o‘chirilsinmi?' })
  await remove.click()
  await dialog.getByRole('button', { name: 'Rolni o‘chirish' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Rol o‘chirildi.')).toBeVisible()
  expect(sent.map(([method, id]) => [method, id])).toEqual([['DELETE', 'r1']])

  await page.route('**/api/schools/*/roles', (route) =>
    route.fulfill({
      json: { items: ROLES.map((role) => (role.id === 'r1' ? { ...role, memberCount: 2 } : role)), nextCursor: null },
    }),
  )
  await page.reload()
  await remove.click()
  await expect(dialog.getByText('Bu rolda 2 kishi bor.')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Rolni o‘chirish' })).toHaveCount(0)
})

test('huquqi yo‘q odamga bo‘lim chiqmaydi, o‘zida yo‘q huquqni bera olmaydi', async ({ page }) => {
  await enterAs(page, 'DIRECTOR')
  await page.goto('/school/demo')
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Davomat' })).toBeVisible()
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Rollar' })).toHaveCount(0)

  await page.route('**/api/schools/*/roles', (route) =>
    route.fulfill({
      json: {
        items: ROLES.map((role) => (role.id === 'DIRECTOR' ? { ...role, editable: false, assignable: false } : role)),
        nextCursor: null,
      },
    }),
  )
  await page.goto('/school/demo/roles')
  await page.getByRole('button', { name: 'Rol qo‘shish' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('Maktab administratori')).toBeDisabled()
  await expect(dialog.getByLabel('Direktor', { exact: true })).toBeEnabled()
  await expect(dialog.getByLabel('Turniketni ochish')).toBeDisabled()
  await expect(dialog.getByLabel('Ko‘rsatkichlar')).toBeEnabled()
})
