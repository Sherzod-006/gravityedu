import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { CHILD, CHILD_LINKS, GUARDIAN_LINKS, mockCabinet, NEW_USER, SCHOOL, SCHOOL_LINKS } from './support/mocks.js'

// Bu testlar backendsiz ishlaydi.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await mockCabinet(page)
})

const list = (items) => ({ json: { items, nextCursor: null } })
const signIn = async (page, roles = []) => {
  await page.route('**/api/auth/session', (route) => route.fulfill({ json: { user: NEW_USER } }))
  await page.route('**/api/me/schools', (route) => route.fulfill(list(roles.length ? [{ ...SCHOOL, roles }] : [])))
}
const axe = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
}
const [ACTIVE, PENDING, REJECTED] = CHILD_LINKS

test('yangi ota-ona yordamdan boshlab so‘rov yuboradi', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await signIn(page)
  let items = []
  let sent
  await page.route('**/api/me/children', (route) => {
    if (route.request().method() === 'GET') return route.fulfill(list(items))
    sent = route.request().postDataJSON()
    if (sent.publicId === '99999999') {
      const message = 'Bunday ID raqamli o‘quvchi topilmadi.'
      return route.fulfill({ status: 404, json: { code: 'STUDENT_NOT_FOUND', message } })
    }
    items = [PENDING]
    return route.fulfill({ status: 201, ...list(items) })
  })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Kabinetlar' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Yordamga o‘tish' }).click()
  await page.getByRole('link', { name: 'Servislarni ochish' }).click()
  await page.getByRole('link', { name: 'Huquqni olish' }).click()

  const submit = page.getByRole('button', { name: 'So‘rov yuborish' })
  const id = page.getByLabel('Farzandingizning ID raqami')
  await submit.click()
  await expect(page.getByText('Ota, ona yoki vasiyni tanlang.')).toBeVisible()
  await expect(page.getByText('8 ta raqam kiriting.')).toBeVisible()
  await page.getByLabel('Siz farzandingizga kimsiz?').selectOption({ label: 'Ona' })
  await id.fill('99999999')
  await submit.click()
  await expect(page.getByText('Bunday ID raqamli o‘quvchi topilmadi.')).toBeVisible()
  await expect(id).toBeFocused()
  await id.fill('1111 2222')
  await submit.click()
  await expect(page.locator('h1')).toHaveText('Farzandlarim')
  expect(sent).toEqual({ relationship: 'MOTHER', publicId: '11112222' })
  await expect(page.getByText('Javob kutilmoqda')).toBeVisible()
  // Farzand qabul qilmaguncha kabinet navbarda chiqmaydi.
  await expect(page.getByRole('button', { name: 'Kabinetlar' })).toHaveCount(0)

  await page.goto('/')
  await expect(page.getByText('So‘rovingiz farzandingiz javobini kutmoqda')).toBeVisible()
})

test('bog‘langan farzand kabinetda ko‘rinadi, bog‘lanish uziladi', async ({ page }) => {
  await signIn(page)
  let items = [ACTIVE, REJECTED]
  await page.route('**/api/me/children{,/*}', (route) => {
    if (route.request().method() === 'DELETE') items = [REJECTED]
    return route.fulfill(list(items))
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Kabinetlar' }).click()
  await page.getByRole('link', { name: 'Farzandlarim' }).click()
  const main = page.getByRole('main')
  await expect(main.getByText('Maktabda', { exact: true })).toBeVisible()
  await expect(main.getByRole('list', { name: 'Bugungi kirish-chiqish' }).getByRole('listitem')).toHaveCount(2)
  await expect(main.getByText('So‘rov rad etildi. Savolingiz bo‘lsa')).toBeVisible()

  await main.getByRole('button', { name: 'Bog‘lanishni uzish: Sinov Shaxs' }).click()
  const dialog = page.getByRole('dialog', { name: 'Bog‘lanish uzilsinmi?' })
  await axe(page)
  await dialog.getByRole('button', { name: 'Bog‘lanishni uzish' }).click()
  await expect(dialog).toBeHidden()
  await expect(main.getByText('Sinov Shaxs')).toHaveCount(0)
  await expect(main).toBeFocused()
})

test('farzand so‘rovni ko‘radi, sabab bilan rad etadi yoki qabul qiladi', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await signIn(page, ['STUDENT'])
  const [pending, linked] = GUARDIAN_LINKS
  let items = [pending, { ...pending, id: 'g9', fullName: 'Begona Odam' }]
  let sent
  await page.route('**/api/me/guardians{,/*/*}', (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname.endsWith('/reject')) {
      sent = route.request().postDataJSON()
      items = [pending]
    }
    if (pathname.endsWith('/accept')) items = [{ ...pending, status: 'ACTIVE' }, linked]
    return route.fulfill(list(items))
  })
  await page.goto('/')
  await expect(page.getByText('Aziza Karimova, Begona Odam')).toBeVisible()
  await page.getByRole('link', { name: 'Ko‘rib chiqish' }).click()
  const main = page.getByRole('main')
  await main.getByRole('button', { name: 'So‘rovni rad etish: Begona Odam' }).click()
  const dialog = page.getByRole('dialog', { name: 'So‘rov rad etilsinmi?' })
  const reason = dialog.getByLabel('Sababini yozing')
  await expect(reason).toBeFocused()
  await expect(dialog.getByText('So‘rov yuborgan odamga ko‘rsatilmaydi.')).toBeVisible()
  await dialog.getByRole('button', { name: 'Rad etish' }).click()
  await expect(dialog.getByText('Kamida 3 ta belgi yozing.')).toBeVisible()
  await axe(page)
  await reason.fill('Tanimayman')
  await dialog.getByRole('button', { name: 'Rad etish' }).click()
  await expect(dialog).toBeHidden()
  expect(sent).toEqual({ reason: 'Tanimayman' })
  await expect(main.getByText('Begona Odam')).toHaveCount(0)

  await main.getByRole('button', { name: 'So‘rovni qabul qilish: Aziza Karimova' }).click()
  await expect(main.getByRole('heading', { name: 'Yangi so‘rovlar' })).toHaveCount(0)
  await expect(main.getByRole('heading', { name: 'Bog‘langanlar' })).toBeVisible()
})

test('farzand ota-onasini ID orqali qo‘shadi', async ({ page }) => {
  await signIn(page, ['STUDENT'])
  let items = []
  let sent
  await page.route('**/api/me/guardians', (route) => {
    if (route.request().method() === 'POST') {
      sent = route.request().postDataJSON()
      items = [GUARDIAN_LINKS[1]]
    }
    return route.fulfill(list(items))
  })
  await page.route('**/api/me/guardians/candidates/*', (route) =>
    route.request().url().endsWith('/22223333')
      ? route.fulfill({ json: { publicId: '22223333', shortName: 'Botir K.' } })
      : route.fulfill({ status: 404, json: { code: 'PERSON_NOT_FOUND', message: 'Bunday ID topilmadi.' } }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Kabinetlar' }).click()
  await page.getByRole('link', { name: 'Ota-onam' }).click()
  await page.getByRole('button', { name: 'Ota yoki onani qo‘shish' }).click()
  const dialog = page.getByRole('dialog')
  const id = dialog.getByLabel('Uning ID raqami')
  await dialog.getByLabel('Bu odam sizga kim?').selectOption({ label: 'Ota' })
  await id.fill('00000000')
  await expect(dialog.getByText('Bunday ID topilmadi.')).toBeVisible()
  await dialog.getByRole('button', { name: 'Qo‘shish' }).click()
  expect(sent).toBeUndefined()
  await id.fill('2222 3333')
  await expect(dialog.getByText('Botir K.')).toBeVisible()
  await axe(page)
  await dialog.getByRole('button', { name: 'Qo‘shish' }).click()
  await expect(dialog).toBeHidden()
  expect(sent).toEqual({ relationship: 'FATHER', publicId: '22223333' })
  await expect(page.getByRole('main').getByText('Botir Karimov')).toBeVisible()
})

test('xodim rad etish sababini ko‘radi, faqat administrator uzadi', async ({ page }) => {
  const enterAs = (role) =>
    page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: { ...SCHOOL, roles: [role] } }))
  let items = SCHOOL_LINKS
  await page.route('**/api/schools/*/guardian-links{?*,/*}', (route) => {
    if (route.request().method() === 'DELETE') {
      items = SCHOOL_LINKS.slice(1)
      return route.fulfill({ json: { id: 's1', status: 'ENDED' } })
    }
    return route.fulfill(list(items))
  })
  await enterAs('TEACHER')
  await page.goto('/school/demo/parents')
  const table = page.locator('main tbody')
  await expect(table.getByText('Sababi: Bu odamni tanimayman')).toBeVisible()
  await expect(table.getByText('Sababi sizga ochiq emas')).toBeVisible()
  await expect(table.getByRole('button')).toHaveCount(0)

  await enterAs('SCHOOL_ADMIN')
  await page.reload()
  await table.getByRole('button', { name: 'Sinov Shaxs va Aziza Karimova: rad javobini yopish' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Rad javobi yopilsinmi?' })
  await dialog.getByRole('button', { name: 'Rad javobini yopish' }).click()
  await expect(dialog).toBeHidden()
  await expect(table.getByRole('row')).toHaveCount(2)

  await enterAs('STUDENT')
  await page.goto('/school/demo')
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Davomat' })).toBeVisible()
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Ota-onalar' })).toHaveCount(0)
})

test('ota-ona 16 ga to‘lmagan farzandini tahrirlaydi, keyin faqat ko‘radi', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await signIn(page)
  let child = { ...CHILD, hasAccount: true, phone: null }
  let sent
  await page.route(/\/api\/me\/children\/l1(\/details)?$/, (route) => {
    if (route.request().method() === 'PUT') {
      sent = route.request().postDataJSON()
      child = { ...child, ...sent }
    }
    return route.fulfill({ json: child })
  })
  await page.goto('/children/l1')
  const main = page.getByRole('main')
  await expect(main.getByRole('list', { name: 'Maktabga kelishi' }).getByRole('listitem')).toHaveCount(2)
  await expect(main.getByText('Ketdi: belgilanmagan')).toBeVisible()
  // Hisobi bor farzandda sana, karta va topshirish yo‘q.
  await expect(main.getByRole('button', { name: 'Tug‘ilgan sana: tahrirlash' })).toHaveCount(0)
  await expect(main.getByRole('img', { name: 'Turniket uchun QR kod' })).toHaveCount(0)
  await expect(main.getByRole('link', { name: 'Hisobni topshirish' })).toHaveCount(0)

  await main.getByRole('button', { name: 'Telefon: qo‘shish' }).click()
  await main.getByLabel('Telefon').fill('901234567')
  await main.getByRole('button', { name: 'Saqlash' }).click()
  await expect(page.getByText('Farzandingiz ma’lumoti saqlandi.')).toBeVisible()
  await expect(main.getByText('+998 90 123 45 67')).toBeVisible()
  expect(sent).toMatchObject({ phone: '+998901234567', birthDate: CHILD.birthDate })

  child = { ...child, editable: false }
  await page.reload()
  await expect(main.getByText('faqat farzandingiz 16 yoshga to‘lguncha')).toBeVisible()
  await expect(main.getByRole('button', { name: /tahrirlash|qo‘shish|qo‘yish/ })).toHaveCount(0)

  await page.route(/\/api\/me\/children\/l1$/, (route) =>
    route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: 'Topilmadi.' } }),
  )
  await page.reload()
  await expect(main.getByText('Topilmadi yoki bog‘lanish uzilgan.')).toBeVisible()
})

test('telefoni yo‘q farzandga profil ochiladi va hisob topshiriladi', async ({ page }) => {
  await signIn(page)
  let child = { ...CHILD, schools: [], presence: null, days: [] }
  let created = false
  const posts = []
  await page.route('**/api/me/children', (route) =>
    route.fulfill(list(created ? [{ ...ACTIVE, child: { ...ACTIVE.child, hasAccount: child.hasAccount } }] : [])),
  )
  await page.route(/\/api\/me\/children\/(profiles|l1|l1\/account)$/, (route) => {
    if (route.request().method() === 'POST') {
      const body = route.request().postDataJSON()
      posts.push(body)
      if (body.email === 'band@example.com') {
        const message = 'Bu email bilan hisob ochilgan.'
        return route.fulfill({ status: 409, json: { code: 'EMAIL_TAKEN', message } })
      }
      if (body.email) child = { ...child, hasAccount: true }
      created = true
    }
    return route.fulfill({ json: child })
  })
  await page.goto('/help/services')
  await page.getByRole('link', { name: 'Profil ochish' }).click()
  await page.getByLabel('Siz farzandingizga kimsiz?').selectOption('MOTHER')
  await page.getByLabel('Farzandingizning ism va familiyasi').fill('Sinov Shaxs')
  await page.getByLabel('Tug‘ilgan sanasi').fill('2001-01-01')
  await page.getByRole('button', { name: 'Profil ochish' }).click()
  await expect(page.getByText('16 yoshga to‘lmagan farzandning')).toBeVisible()
  await page.getByLabel('Tug‘ilgan sanasi').fill('2018-03-04')
  await page.getByRole('button', { name: 'Profil ochish' }).click()
  await expect(page.locator('h1')).toHaveText('Sinov Shaxs')
  await expect(page.getByText('Hali maktabga qo‘shilmagan')).toBeVisible()
  expect(posts).toEqual([{ relationship: 'MOTHER', fullName: 'Sinov Shaxs', birthDate: '2018-03-04' }])

  await page.getByRole('link', { name: 'Hisobni topshirish' }).click()
  await expect(page.getByLabel('Qaysi farzandingizga?')).toHaveValue('l1')
  const email = page.getByLabel('Farzandingizning emaili')
  await email.fill('band@example.com')
  await page.getByLabel('Birinchi parol').fill('bola-parol')
  await axe(page)
  await page.getByRole('button', { name: 'Hisobni topshirish' }).click()
  await expect(page.getByText('Bu email bilan hisob ochilgan.')).toBeVisible()
  await email.fill('bola@example.com')
  await page.getByRole('button', { name: 'Hisobni topshirish' }).click()
  await expect(page.getByText('Hisob topshirildi.')).toBeVisible()
  await expect(page.locator('h1')).toHaveText('Sinov Shaxs')
  await expect(page.getByRole('link', { name: 'Hisobni topshirish' })).toHaveCount(0)
})
