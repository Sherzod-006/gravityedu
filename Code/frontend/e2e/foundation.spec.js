import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { mockCabinet, USER } from './support/mocks.js'

const WIDTHS = [320, 375, 768, 1024, 1440, 1920]
const PAGES = ['/', '/schools', '/me', '/me?tab=security', '/me?tab=activity', '/me?tab=appearance', '/help', '/help/services', '/help/services/parent', '/help/services/child', '/help/services/handover', '/children', '/children/l1', '/guardians', '/platform', '/school/demo', '/school/demo/parents', '/school/demo/staff', '/school/demo/students', '/school/demo/people/48271935', '/school/demo/gate', '/school/demo/finance', '/design', '/yoq']

const LANGUAGES = {
  ru: { h1: 'Найдите школу', button: 'Войти', language: 'Язык', submit: 'Войти в аккаунт' },
  en: { h1: 'Find a school', button: 'Sign in', language: 'Language', submit: 'Sign in to account' },
}

// Bu testlar backendsiz ishlaydi.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ json: { status: 'ok' } }))
  await mockCabinet(page)
})

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Ma’lumotli sahifada o‘lchov yuklanib bo‘lgach qilinadi. */
const settled = async (page, path) => {
  if (path === '/school/demo') await expect(page.locator('main h3')).toHaveCount(6)
  if (path === '/school/demo') await expect(page.getByText('96')).toBeVisible()
  if (/activity|people/.test(path)) await expect(page.getByRole('main').getByRole('list').last().getByRole('listitem')).toHaveCount(3)
  if (/^\/(children|guardians)/.test(path)) await expect(page.getByText(path === '/children' ? 'ID 3333 4444' : 'Botir Karimov')).toBeVisible()
  if (/parents/.test(path)) await expect(page.locator('main tbody tr')).toHaveCount(3)
  if (/staff|students/.test(path)) await expect(page.locator('main tbody tr')).toHaveCount(1)
}

for (const width of WIDTHS) {
  test(`${width}px: gorizontal aylanish yo‘q`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const path of PAGES) {
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      await settled(page, path)
      expect(await overflow(page), path).toBeLessThanOrEqual(0)
      const menu = page.getByRole('button', { name: 'Menyu' })
      if (await menu.isVisible()) {
        await menu.click()
        expect(await overflow(page), `${path} menyu`).toBeLessThanOrEqual(0)
      }
    }
  })
}

test('matn 200% kattalashganda sahifa sig‘adi', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 800 })
  for (const path of PAGES) {
    await page.goto(path)
    await settled(page, path)
    await page.addStyleTag({ content: 'html { font-size: 200% }' })
    await expect(page.locator('h1')).toBeVisible()
    expect(await overflow(page), path).toBeLessThanOrEqual(0)
  }
})

// Axe sekin: hamma sahifa bitta testga sig‘maydi, qismlar parallel ishlaydi.
const AXE_PARTS = [0, 1, 2].map((part) => PAGES.filter((_, i) => i % 3 === part))

for (const [part, pages] of AXE_PARTS.entries()) {
  for (const [colorScheme, width] of [['light', 320], ['light', 1280], ['dark', 320], ['dark', 1280]]) {
    test(`axe ${part + 1}: ${colorScheme}, ${width}px`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.setViewportSize({ width, height: 800 })
      for (const path of pages) {
        await page.goto(path)
        await expect(page.locator('h1')).toBeVisible()
        await settled(page, path)
        if (path === '/design') {
          await page.getByRole('button', { name: 'Saqlash' }).click()
          await expect(page.getByText('Maktab nomini kiriting.')).toBeVisible()
          for (const name of ['Diqqat', 'Xato']) {
            await page.getByRole('button', { name, exact: true }).click()
          }
        }
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze()
        expect(
          violations.map(({ id, nodes }) => [id, nodes.map((node) => [node.html, node.any[0]?.data])]),
          path,
        ).toEqual([])
      }
    })
  }
}

test('dialog fokusni ushlaydi va qaytaradi', async ({ page }) => {
  await page.goto('/design')
  const trigger = page.getByRole('button', { name: 'Arizani qaytarib olish' })
  const dialog = page.getByRole('dialog', { name: 'Ariza qaytarib olinsinmi?' })
  // Ikki marta: Esc dan keyin yana ochilishi kerak.
  for (let i = 0; i < 2; i += 1) {
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator(':focus')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  }
  await trigger.click()
  await dialog.getByRole('button', { name: 'Qaytarib olish' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Ariza qaytarib olindi.')).toBeVisible()
})

test('forma xatosida fokus maydonga o‘tadi, qiymat saqlanadi', async ({ page }) => {
  await page.goto('/design')
  await page.getByLabel('Izoh').fill('Matn')
  await page.getByRole('button', { name: 'Saqlash' }).click()
  const name = page.getByLabel('Maktab nomi')
  await expect(name).toBeFocused()
  await expect(page.getByLabel('Izoh')).toHaveValue('Matn')
  await name.fill('Namuna')
  await page.getByLabel('Hudud').selectOption('Buxoro')
  await page.getByRole('button', { name: 'Saqlash' }).click()
  await expect(page.getByText('Namuna saqlandi.')).toBeVisible()
})

test('mobil menyu klaviatura bilan ishlaydi', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/school/demo')
  const menu = page.getByRole('button', { name: 'Menyu' })
  const link = page.getByRole('navigation').getByRole('link', { name: 'Davomat' })
  await expect(link).toBeHidden()
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(link).toBeVisible()
  await link.focus()
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
  await expect(menu).toBeFocused()

  await page.keyboard.press('Enter')
  await link.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'Davomat' })).toBeVisible()
  await expect(link).toBeHidden()
  await expect(page.locator('main')).toBeFocused()
  await expect(page).toHaveTitle('Davomat | GravityEdu')
})

test('birinchi Tab mazmunga o‘tish havolasini ko‘rsatadi', async ({ page }) => {
  await page.goto('/platform')
  await expect(page.locator('h1')).toBeVisible()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Asosiy mazmunga o‘tish' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
})

test('bosh sahifa navbarida faqat logotip va kirish tugmasi bor', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.getByRole('banner').getByRole('link')).toHaveText(['GravityEdu'])
    await expect(page.getByRole('banner').getByRole('button')).toHaveText(['Kirish'])
  }
})

for (const [code, texts] of Object.entries(LANGUAGES)) {
  test(`til: ${code}`, async ({ page }) => {
    // Oyna ochilayotganda yarim shaffof bo‘ladi, kontrast animatsiyasiz o‘lchanadi.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto('/')
    await page.getByLabel('Til', { exact: true }).selectOption(code)
    await expect(page.locator('h1')).toContainText(texts.h1)
    await page.getByRole('button', { name: texts.button }).click()
    await page.getByRole('dialog').getByRole('button', { name: texts.submit }).click()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(({ id }) => id)).toEqual([])

    // Tanlov yangilangandan keyin va boshqa hududlarda ham saqlanadi.
    for (const path of PAGES) {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', code)
      await expect(page.getByLabel(texts.language, { exact: true })).toHaveValue(code)
      await expect(page.locator('h1')).toBeVisible()
      await settled(page, path)
      expect(await overflow(page), path).toBeLessThanOrEqual(0)
      // `/design` faqat ishlab chiqishda ochiladi va tarjima qilinmaydi.
      if (code === 'ru' && path !== '/design') {
        const main = await page.locator('main').innerText()
        // Nomlar va uchala tilda bir xil yoziladigan so‘zlar.
        const same = ['GravityEdu', USER.fullName, USER.email, 'Email', 'email', 'English', 'O‘zbekcha', 'Aziza Karimova', 'Botir Karimov', 'Bu odamni tanimayman']
        const rest = same.reduce((text, word) => text.replaceAll(word, ''), main)
        expect(rest, path).not.toMatch(/[a-z]{3}/i)
      }
    }
  })
}
