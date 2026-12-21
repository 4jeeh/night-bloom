import { test, expect } from '@playwright/test'

const errors = []
test.beforeEach(({ page }) => {
  errors.length = 0
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
})
test.afterEach(() => expect(errors).toEqual([]))

test('waktu, jeda, lanjut, putar ulang dan bersihkan layar', async ({ page }) => {
  await page.clock.install()
  await page.goto('/?to=Penerima&msg=Selamat+pagi&from=Pengirim')
  const root = page.locator('#garden')
  await expect(page.locator('h1')).toHaveText('Untuk Penerima')
  await expect(page.locator('#note')).toBeHidden()
  await page.locator('#start').click()
  await page.clock.fastForward(5300)
  await page.locator('#pause').click()
  await page.clock.fastForward(16000)
  await expect(root).toHaveAttribute('data-phase', 'playing')
  await page.locator('#pause').click()
  await page.clock.fastForward(7200)
  await expect(root).toHaveAttribute('data-phase', 'message')
  await page.clock.fastForward(3300)
  await expect(root).toHaveAttribute('data-phase', 'end')
  await expect(page.locator('#message')).toHaveText('Selamat pagi')
  await expect(page.locator('#expand')).toBeHidden()
  await page.locator('#hide').click()
  await expect(page.locator('#interface')).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(page.locator('#note')).toBeVisible()
  await page.evaluate(() => {
    for (let i = 0; i < 30; i++) {
      document.querySelector('#replay').click()
      document.querySelector('#skip').click()
    }
  })
  await expect(page.locator('canvas')).toHaveCount(2)
  await page.locator('#replay').click()
  await expect(page.locator('#note')).toBeHidden()
  await page.locator('#skip').click()
  await page.locator('.wordmark').click()
  await expect(root).toHaveAttribute('data-phase', 'welcome')
})

test('tautan lama langsung berjalan, rotasi menjaga posisi animasi', async ({ page }) => {
  await page.goto('/flower.html?name=Tamu&message=Hai')
  await page.waitForURL('**/index.html?name=Tamu&message=Hai#bloom')
  for (const [width, height] of [[390, 844], [844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('#plants')).toHaveCSS('width', width + 'px')
    await expect(page.locator('#skip')).toBeVisible()
  }
  await page.locator('#skip').click()
  await expect(page.locator('#message')).toHaveText('Hai')
})

test('gerak terbatas, keyboard, pemulihan preferensi', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#pause')).toBeHidden()
  await page.locator('#start').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#garden')).toHaveAttribute('data-phase', 'end')
  await page.locator('#replay').click()
  await expect(page.locator('h1')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('#start').click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('#garden')).toHaveAttribute('data-phase', 'end')
})

test('pratinjau, salin, bagikan dan buka sebagai penerima', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: async data => { window.shared = data.url } })
  })
  await page.goto('/?name=Anonim')
  await page.locator('#compose').click()
  await expect(page.locator('#to')).toHaveValue('')
  await page.locator('#to').fill('Tamu & 🍂')
  await page.locator('#from').fill('A+B')
  await page.locator('#msg').fill('Met malam!\n<svg onload=alert()>')
  await page.locator('#preview').click()
  await expect(page.locator('#recipient')).toHaveText('Tamu & 🍂')
  await page.locator('#start').click()
  await page.locator('#skip').click()
  await expect(page.locator('#message')).toContainText('<svg onload=alert()>')
  await expect(page.locator('#message svg')).toHaveCount(0)
  await page.locator('#compose').click()
  await page.locator('#copy').click()
  await expect(page.locator('#status')).toContainText('sudah disalin')
  const url = await page.evaluate(() => navigator.clipboard.readText())
  await page.locator('#share').click()
  expect(await page.evaluate(() => window.shared)).toBe(url)
  await page.goto(url)
  await expect(page.locator('#recipient')).toHaveText('Tamu & 🍂')
  await expect(page.locator('#sender')).toHaveText('Dari A+B')
  await expect(page.locator('#note')).toBeHidden()
})

test('editor membatasi panjang dan menyediakan salin manual', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.goto('/?name=%FF&msg=')
  await expect(page.locator('#recipient')).toHaveText('untukmu')
  await page.locator('#compose').click()
  await page.locator('#to').fill('A'.repeat(41))
  await page.locator('#copy').click()
  await expect(page.locator('#status')).toContainText('40 karakter')
  await page.locator('#to').fill('Contoh')
  await page.locator('#copy').click()
  await expect(page.locator('#manual')).toHaveValue(/\?to=Contoh$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('#compose')).toBeFocused()
})

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
  test('tata letak dan teks panjang ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/?to=' + 'W'.repeat(80) + '&from=' + 'R'.repeat(70) + '&msg=' + '✨'.repeat(230))
    await expect(page.locator('#recipient')).toHaveText('W'.repeat(40))
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('#start')).toBeInViewport({ ratio: .99 })
    await page.locator('#start').click()
    await page.locator('#skip').click()
    await expect(page.locator('#message')).toHaveText('✨'.repeat(180))
    await expect(page.locator('#expand')).toBeVisible()
    await page.locator('#expand').click()
    await expect(page.locator('#full-message')).toHaveText('✨'.repeat(180))
    await page.keyboard.press('Escape')
    for (const selector of ['body', '#note', '#garden']) {
      expect(await page.locator(selector).evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    }
    await page.locator('#compose').click()
    await expect(page.locator('#copy')).toBeInViewport()
  })
}
