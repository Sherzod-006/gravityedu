import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { mockCabinet, USER } from './support/mocks.js'

const WIDTHS = [320, 375, 768, 1024, 1440, 1920]
const PAGES = ['/', '/schools', '/me', '/me?tab=security', '/me?tab=activity', '/me?tab=appearance', '/help', '/help/services', '/help/services/parent', '/help/services/child', '/help/services/handover', '/children', '/children/l1', '/guardians', '/platform', '/school/demo', '/school/demo/parents', '/school/demo/staff', '/school/demo/students', '/school/demo/class-groups', '/school/demo/class-groups/c1', '/school/demo/people/48271935', '/school/demo/gate', '/school/demo/roles', '/school/demo/finance', '/design', '/yoq']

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
  if (/class-groups$/.test(path)) await expect(page.locator('main h3')).toHaveCount(3)
  if (/class-groups\/c1/.test(path)) await expect(page.locator('main tbody tr')).toHaveCount(2)
  if (/roles$/.test(path)) await expect(page.locator('main h3')).toHaveCount(9)
  if (/staff|students/.test(path)) await expect(page.locator('main tbody tr')).toHaveCount(1)
}

// Sahifalar bo‘laklarga bo‘lingan, bo‘laklar parallel ishlaydi. Har sahifa bir marta ochiladi,
// kenglik va mavzu shu yerning o‘zida almashadi: qayta yuklash testning eng sekin qismi.
const PARTS = 10
const PAGE_PARTS = Array.from({ length: PARTS }, (_, part) => PAGES.filter((_, i) => i % PARTS === part))

for (const [part, pages] of PAGE_PARTS.entries()) {
  test(`gorizontal aylanish yo‘q ${part + 1}: 320–1920px va 200% matn`, async ({ page }) => {
    for (const path of pages) {
      await page.setViewportSize({ width: WIDTHS[0], height: 800 })
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      await settled(page, path)
      const menu = page.getByRole('button', { name: 'Menyu', exact: true })
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 })
        await expect.poll(() => overflow(page), `${path} ${width}px`).toBeLessThanOrEqual(0)
        if (await menu.isVisible()) {
          await menu.click()
          await expect(menu).toHaveAttribute('aria-expanded', 'true')
          expect(await overflow(page), `${path} ${width}px menyu`).toBeLessThanOrEqual(0)
          await menu.click()
          await expect(menu).toHaveAttribute('aria-expanded', 'false')
        }
      }
      await page.setViewportSize({ width: 640, height: 800 })
      await page.addStyleTag({ content: 'html { font-size: 200% }' })
      await expect.poll(() => overflow(page), `${path} 200%`).toBeLessThanOrEqual(0)
    }
  })

  test(`axe ${part + 1}: yorug‘ va qorong‘i, 320 va 1280px`, async ({ page }) => {
    for (const path of pages) {
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
      await page.setViewportSize({ width: 320, height: 800 })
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
      for (const [colorScheme, width] of [['light', 320], ['light', 1280], ['dark', 1280], ['dark', 320]]) {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
        await page.setViewportSize({ width, height: 800 })
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze()
        expect(
          violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target)}`),
          `${path} ${colorScheme} ${width}px`,
        ).toEqual([])
      }
    }
  })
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
  // Birinchi yarmi kirish oynasini ham tekshiradi.
  for (const half of [0, 1]) test(`til: ${code} ${half + 1}`, async ({ page }) => {
    // Oyna ochilayotganda yarim shaffof bo‘ladi, kontrast animatsiyasiz o‘lchanadi.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto('/')
    await page.getByLabel('Til', { exact: true }).selectOption(code)
    await expect(page.locator('h1')).toContainText(texts.h1)
    if (half === 0) {
      await page.getByRole('button', { name: texts.button }).click()
      await page.getByRole('dialog').getByRole('button', { name: texts.submit }).click()
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(({ id }) => id)).toEqual([])
    }

    // Tanlov yangilangandan keyin va boshqa hududlarda ham saqlanadi.
    for (const path of PAGES.filter((_, i) => i % 2 === half)) {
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
        const same = ['GravityEdu', USER.fullName, USER.email, 'Email', 'email', 'English', 'O‘zbekcha', 'Aziza Karimova', 'Botir Karimov', 'Bu odamni tanimayman', 'Psixolog']
        const rest = same.reduce((text, word) => text.replaceAll(word, ''), main)
        expect(rest, path).not.toMatch(/[a-z]{3}/i)
      }
    }
  })
}
