import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { MEMBER, mockCabinet, SCHOOL, USER } from './support/mocks.js'

// Bu testlar backendsiz ishlaydi.
test.beforeEach(({ page }) => mockCabinet(page))

const enterAs = (page, ...roles) =>
  page.route('**/api/schools/*/workspace', (route) => route.fulfill({ json: { ...SCHOOL, roles } }))

test('o‘quvchi kartasida chiroq turniketdan keyin o‘zi yonadi', async ({ page }) => {
  await enterAs(page, 'STUDENT')
  let presence = { present: false, changedAt: null }
  await page.route('**/api/schools/*/my-presence', (route) => route.fulfill({ json: { presence } }))
  await page.goto('/school/demo')
  const card = page.getByRole('region', { name: 'Maktab kartasi' })
  await expect(card.getByRole('status')).toHaveText('Maktabda emas')
  await expect(card).toContainText('4827 1935')
  const at = new Date(2026, 11, 27, 9, 5).toISOString()
  presence = { present: true, changedAt: at }
  await expect(card.getByRole('status')).toHaveText('Maktabda, soat 09:05 da keldi', { timeout: 8000 })
  presence = { present: false, changedAt: at }
  await expect(card.getByRole('status')).toHaveText('Maktabda emas, soat 09:05 da ketdi', { timeout: 8000 })
})

test('kartadagi QR kod o‘qiladi va ID ni beradi', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/school/demo')
  test.skip(!(await page.evaluate(() => 'BarcodeDetector' in window)), 'Brauzerda QR o‘qigich yo‘q')
  const image = await page.getByRole('img', { name: 'Turniket uchun QR kod' }).screenshot()
  const codes = await page.evaluate(async (base64) => {
    const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob()
    const found = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(await createImageBitmap(blob))
    return found.map(({ rawValue }) => rawValue)
  }, image.toString('base64'))
  expect(codes).toEqual([USER.publicId])
})

test('turniket: raqam, xato karta va kamera', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Kamera va o‘qigich o‘rniga sinov nusxasi: `window.shown` — kameraga ko‘rsatilgan kod.
  await page.addInitScript(() => {
    window.shown = null
    window.BarcodeDetector = class {
      detect = async () => (window.shown ? [{ rawValue: window.shown }] : [])
    }
    navigator.mediaDevices.getUserMedia = async () => {
      if (window.blocked) throw new DOMException('', 'NotAllowedError')
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      setInterval(() => context.fillRect(0, 0, 9, 9), 50)
      return canvas.captureStream()
    }
  })
  await enterAs(page, 'SCHOOL_ADMIN')
  const sent = []
  await page.route('**/api/schools/*/gate-passages', (route) => {
    const { code } = route.request().postDataJSON()
    sent.push(code)
    if (code !== USER.publicId) {
      return route.fulfill({ status: 404, json: { code: 'PERSON_NOT_FOUND', message: 'Bunday ID topilmadi.' } })
    }
    const direction = sent.filter((item) => item === code).length % 2 ? 'IN' : 'OUT'
    return route.fulfill({
      json: { person: MEMBER, direction, occurredAt: new Date(2026, 11, 27, 9, sent.length).toISOString() },
    })
  })
  await page.goto('/school/demo/gate')
  const main = page.getByRole('main')
  const input = main.getByLabel('Karta raqami yoki ID')
  await expect(input).toBeFocused()
  // Karta o‘qigich kabi: raqam va Enter, maydon keyingisiga tayyor qoladi.
  await page.keyboard.type('48271935')
  await page.keyboard.press('Enter')
  await expect(main.getByRole('status')).toContainText('Keldi 09:01')
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  await page.keyboard.type('123')
  await page.keyboard.press('Enter')
  await expect(main.getByText('8 ta raqam kiriting.')).toBeVisible()
  await page.keyboard.type('99999999')
  await page.keyboard.press('Enter')
  await expect(main.getByText('Bunday ID topilmadi.')).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])

  await main.getByRole('button', { name: 'Kamera bilan o‘qish' }).click()
  await page.evaluate(() => {
    window.shown = '48271935'
  })
  await expect(main.getByRole('status')).toContainText('Ketdi 09:03')
  // Telefon kamera oldida turgani bilan qayta sanalmaydi.
  await page.waitForTimeout(1000)
  expect(sent).toHaveLength(3)
  await expect(main.getByRole('listitem')).toHaveCount(2)

  await main.getByRole('button', { name: 'Kamerani o‘chirish' }).click()
  await page.evaluate(() => {
    window.blocked = true
  })
  await main.getByRole('button', { name: 'Kamera bilan o‘qish' }).click()
  await expect(main.getByText('Kamera ochilmadi.')).toBeVisible()
})
