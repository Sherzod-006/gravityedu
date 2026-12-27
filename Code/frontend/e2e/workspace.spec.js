import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { DETAILS, DEVICES, mockCabinet, NEW_USER, USER } from './support/mocks.js'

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
  const edit = main.getByRole('button', { name: 'Ism va familiya: tahrirlash' })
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
  await page.goto('/me?tab=security')
  const main = page.getByRole('main')
  const change = main.getByRole('button', { name: 'Parol: tahrirlash' })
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

test('profilga rasm qo‘yiladi, navbarda ko‘rinadi va o‘chiriladi', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  let photo = null
  let fail = true
  await page.route('**/api/me/photo**', (route) => {
    const request = route.request()
    if (request.method() === 'GET') {
      return route.fulfill({ contentType: 'image/jpeg', body: photo })
    }
    if (request.method() === 'PUT') {
      if (fail) return route.fulfill({ status: 500, json: {} })
      photo = Buffer.from(request.postDataJSON().photo, 'base64')
      return route.fulfill({ json: { user: { ...USER, photoUrl: '/me/photo?v=1' } } })
    }
    return route.fulfill({ json: { user: { ...USER, photoUrl: null } } })
  })
  await page.goto('/me')
  const main = page.getByRole('main')
  const choose = async (file) => {
    const chooser = page.waitForEvent('filechooser')
    await main.getByRole('button', { name: /^Rasm(ni almashtirish| qo‘yish)$/ }).click()
    await (await chooser).setFiles(file)
  }
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 600
    canvas.height = 400
    return canvas.toDataURL('image/png').split(',')[1]
  })
  const image = { name: 'rasm.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }

  await choose({ name: 'matn.png', mimeType: 'image/png', buffer: Buffer.from('rasm emas') })
  await expect(page.getByText('Bu faylni ochib bo‘lmadi.')).toBeVisible()
  await choose(image)
  await expect(page.getByText('Kutilmagan xato')).toBeVisible()
  await expect(page.locator('img')).toHaveCount(0)
  fail = false
  // Shu faylning o‘zi qayta tanlanadi.
  await choose(image)
  await expect(page.getByText('Rasm saqlandi.')).toBeVisible()
  await expect(page.getByRole('banner').locator('img')).toBeVisible()
  const shown = main.locator('img')
  await expect(shown).toBeVisible()
  expect(await shown.evaluate((img) => [img.naturalWidth, img.naturalHeight])).toEqual([256, 256])
  expect([...photo.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff])

  await main.getByRole('button', { name: 'Rasmni o‘chirish' }).click()
  await expect(page.locator('img')).toHaveCount(0)
  await expect(main.getByRole('button', { name: 'Rasm qo‘yish' })).toBeFocused()
})

test('profilda email parol bilan almashtiriladi', async ({ page }) => {
  await page.route('**/api/me/email', (route) => {
    const { email, currentPassword } = route.request().postDataJSON()
    const fail = (status, code, message) => route.fulfill({ status, json: { code, message } })
    if (currentPassword !== 'parolim') return fail(400, 'WRONG_PASSWORD', 'Hozirgi parol noto‘g‘ri.')
    if (email === 'band@example.com') return fail(409, 'EMAIL_TAKEN', 'Bu email bilan hisob ochilgan.')
    return route.fulfill({ json: { user: { ...USER, email } } })
  })
  await page.goto('/me?tab=security')
  const main = page.getByRole('main')
  const edit = main.getByRole('button', { name: 'Email: tahrirlash' })
  await edit.click()
  const email = main.getByLabel('Yangi email')
  const password = main.getByLabel('Tasdiqlash uchun parol')
  await expect(email).toBeFocused()
  await email.fill('xato@')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Email to‘liq emas')).toBeVisible()
  await email.fill('band@example.com')
  await password.fill('xato')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Hozirgi parol noto‘g‘ri.')).toBeVisible()
  await expect(password).toBeFocused()
  await password.fill('parolim')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Bu email bilan hisob ochilgan.')).toBeVisible()
  await expect(email).toBeFocused()
  await email.fill('yangi@example.com')
  await page.keyboard.press('Enter')
  await expect(main.getByText('yangi@example.com')).toBeVisible()
  await expect(edit).toBeFocused()
})

test('profilda seanslar birma-bir va birdan yopiladi', async ({ page }) => {
  let items = DEVICES
  let fail = true
  await page.route('**/api/me/sessions{,/*}', (route) => {
    const id = new URL(route.request().url()).pathname.split('/')[4]
    if (route.request().method() === 'DELETE') {
      if (fail) return route.fulfill({ status: 500, json: {} })
      items = items.filter((item) => item.current || (id && item.id !== id))
    }
    return route.fulfill({ json: { items, nextCursor: null } })
  })
  await page.goto('/me?tab=security')
  const main = page.getByRole('main')
  const close = main.getByRole('button', { name: /^Seansni yopish/ })
  await expect(main.getByText('Shu qurilma')).toHaveCount(1)
  await expect(close).toHaveCount(2)
  await close.first().click()
  await expect(page.getByText('Kutilmagan xato')).toBeVisible()
  await expect(close).toHaveCount(2)
  fail = false
  await close.first().click()
  await expect(close).toHaveCount(1)
  await expect(main.getByRole('heading', { name: 'Faol seanslar' })).toBeFocused()
  await main.getByRole('button', { name: 'Boshqa hammasini yopish' }).click()
  await expect(close).toHaveCount(0)
  await expect(main.getByText('Shu qurilma')).toBeVisible()
  await expect(main.getByRole('button', { name: 'Boshqa hammasini yopish' })).toHaveCount(0)
})

test('mavzu va til profilda tanlanadi va saqlanadi', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('/me')
  // Bo‘limlar strelka bilan almashadi, tanlangani manzilda qoladi.
  await page.getByRole('tab', { name: 'Ma’lumotlar' }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('tab', { name: 'Ko‘rinish' })).toBeFocused()
  await expect(page).toHaveURL(/\?tab=appearance$/)
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const light = await background()
  const main = page.getByRole('main')
  await main.getByRole('radio', { name: 'Qurilmadagidek' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(main.getByRole('radio', { name: 'Yorug‘' })).toBeChecked()
  await page.keyboard.press('ArrowRight')
  await expect(main.getByRole('radio', { name: 'Qorong‘i' })).toBeChecked()
  const dark = await background()
  expect(dark).not.toBe(light)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])

  await main.getByRole('radio', { name: 'Русский' }).check()
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Личный профиль')
  await expect(main.getByRole('radio', { name: 'Тёмная' })).toBeChecked()
  expect(await background()).toBe(dark)
  await main.getByRole('radio', { name: 'Как на устройстве' }).check()
  expect(await background()).toBe(light)
})

test('profilda rollar maktabi bilan ko‘rinadi', async ({ page }) => {
  await page.goto('/me')
  const roles = page.getByRole('list', { name: 'Rollarim' })
  await expect(roles).toContainText('12-M')
  await expect(roles).toContainText('Fan o‘qituvchisi, Direktor')
  await expect(roles.locator('svg')).toHaveCount(2)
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

test('yon menyu guruhlari yopiladi va holati saqlanadi', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/school/demo/attendance')
  const nav = page.getByRole('navigation')
  const learning = nav.getByRole('button', { name: 'O‘quv jarayoni' })
  const attendance = nav.getByRole('link', { name: 'Davomat' })
  await expect(learning).toHaveAttribute('aria-expanded', 'true')
  await learning.focus()
  await page.keyboard.press('Enter')
  await expect(learning).toHaveAttribute('aria-expanded', 'false')
  await expect(attendance).toBeHidden()
  await expect(nav.getByRole('link', { name: 'Ota-onalar' })).toBeVisible()

  await page.reload()
  await expect(learning).toHaveAttribute('aria-expanded', 'false')
  await expect(attendance).toBeHidden()

  // Belgilar qatorida guruh nomi yo‘q: yopiq guruh bo‘limlari ham ochiq turadi.
  await page.getByRole('button', { name: 'Menyuni yig‘ish' }).click()
  await expect(learning).toBeHidden()
  await expect(attendance).toBeVisible()
  await page.getByRole('button', { name: 'Menyuni yoyish' }).click()

  await page.setViewportSize({ width: 375, height: 800 })
  await page.getByRole('button', { name: 'Menyu' }).click()
  await expect(attendance).toBeHidden()
  await learning.click()
  await expect(attendance).toBeVisible()
})

test('navbardagi kabinetlar ochiladi va almashtiriladi', async ({ page }) => {
  const schools = ['A', 'B'].map((name) => ({
    school: { id: name.toLowerCase(), name: `${name} maktab` },
    roles: ['TEACHER'],
    permissions: [],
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

test('to‘lmagan profil eslatiladi, ma’lumotlar profilda to‘ldiriladi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 800 })
  let user = NEW_USER
  let sent
  await page.route('**/api/auth/session', (route) => route.fulfill({ json: { user } }))
  await page.route('**/api/me/details', (route) => {
    sent = route.request().postDataJSON()
    user = { ...user, ...sent }
    return route.fulfill({ json: { user } })
  })
  await page.goto('/')
  const reminder = page.getByRole('region', { name: 'Profilingizni to‘ldiring' })
  await expect(reminder).toContainText('Profil 25% to‘ldirilgan')
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

  // Yopilgani shu oynada eslab qolinadi.
  await reminder.getByRole('button', { name: 'Eslatmani yopish' }).click()
  await expect(reminder).toHaveCount(0)
  await expect(page.getByRole('main')).toBeFocused()
  await page.reload()
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Hisob' })).toContainText(USER.fullName)
  await expect(reminder).toHaveCount(0)

  await page.evaluate(() => sessionStorage.clear())
  await page.goto('/school/demo')
  await reminder.getByRole('link', { name: 'To‘ldirish' }).click()
  const main = page.getByRole('main')
  const birthDate = main.getByLabel('Tug‘ilgan sana', { exact: true })
  await expect(birthDate).toBeFocused()
  await expect(reminder).toHaveCount(0)
  // Yopilgan forma sahifa yangilanganda o‘zi qayta ochilmaydi.
  await page.keyboard.press('Escape')
  await expect(main.getByRole('button', { name: 'Tug‘ilgan sana: qo‘shish' })).toBeFocused()
  await page.reload()
  await expect(main.getByRole('button', { name: 'Tug‘ilgan sana: qo‘shish' })).toBeVisible()
  await expect(birthDate).toHaveCount(0)

  // Eslatmadan kelganda bo‘sh maydonlar birin-ketin ochiladi.
  await page.goto('/')
  await reminder.getByRole('link', { name: 'To‘ldirish' }).click()
  await expect(birthDate).toBeFocused()
  await birthDate.fill('1990-02-28')
  await page.keyboard.press('Enter')
  const phone = main.getByLabel('Telefon', { exact: true })
  await expect(phone).toBeFocused()
  await phone.fill('90 123')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Telefon raqami to‘liq emas')).toBeVisible()
  await phone.fill('90 123-45-67')
  await page.keyboard.press('Enter')
  const region = main.getByLabel('Viloyat', { exact: true })
  await expect(region).toBeFocused()
  await region.selectOption('SAMARKAND')
  await main.getByRole('button', { name: 'Saqlash' }).click()
  await expect(main.getByLabel('Tuman yoki shahar', { exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(main.getByText('+998 90 123 45 67')).toBeVisible()
  await expect(main.getByText('1990-yil 28-fevral')).toBeVisible()
  await expect(main.getByText('Samarqand viloyati')).toBeVisible()
  await expect(main.getByText('Profil 63% to‘ldirilgan')).toBeVisible()

  // Guvohnomadagi tugma boshqa bo‘limdan ham kerakli maydonni ochadi.
  await page.getByRole('tab', { name: 'Xavfsizlik' }).click()
  const left = main.getByRole('list', { name: 'Qo‘shish mumkin' })
  await left.getByRole('button', { name: 'Tuman yoki shahar' }).click()
  await expect(main.getByLabel('Tuman yoki shahar', { exact: true })).toBeFocused()
  await page.keyboard.type('1')
  await page.keyboard.press('Enter')
  await left.getByRole('button', { name: 'Manzil' }).click()
  await expect(main.getByLabel('Manzil', { exact: true })).toBeFocused()
  await page.keyboard.type('2')
  await page.keyboard.press('Enter')
  await expect(main.getByRole('button', { name: 'Manzil: tahrirlash' })).toBeFocused()
  expect(sent).toEqual(DETAILS)
  await expect(left.getByRole('button')).toHaveText(['Rasm'])
  user = { ...user, photoUrl: '/me/photo?v=1' }
  await page.reload()
  await expect(main.getByText('Profil to‘liq')).toBeVisible()

  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await expect(reminder).toHaveCount(0)
})

test('ID raqami ko‘rinadi va nusxalanadi', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/me')
  const main = page.getByRole('main')
  await expect(main.getByText('4827 1935')).toBeVisible()
  await main.getByRole('button', { name: 'ID raqamini nusxalash' }).click()
  await expect(page.getByText('ID nusxalandi.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('48271935')
})
