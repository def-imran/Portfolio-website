import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const server = await preview({
  preview: { host: '127.0.0.1', port: 4198, strictPort: true },
})
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [768, 1024],
    [320, 670],
  ]) {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    })
    await page.goto('http://127.0.0.1:4198/')
    await page.waitForSelector('h1', { timeout: 5000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(900)
    await page.screenshot({ path: '.test-output/hero' + width + '.png' })
    for (const lang of ['en', 'nl']) {
      await page.click('.language')
      await page.click('.options [lang=' + lang + ']')
      await page.waitForSelector('html[lang=' + lang + ']')
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth === innerWidth,
        ),
      )
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.click('.intro [download]'),
      ])
      assert(download.suggestedFilename().endsWith(lang + '.pdf'))
      assert.equal(await download.failure(), null)
    }
    await page.click('.play')
    if (width < 940) await page.click('.hamburger')
    await page.click('nav [href="#projects"]')
    await page.waitForTimeout(1250)
    assert.equal(
      await page.getAttribute('nav [aria-current]', 'href'),
      '#projects',
    )
    await page.click('footer a')
    await page.waitForTimeout(1250)
    assert.equal(
      await page.evaluate(() => document.querySelector('#home').scrollLeft),
      0,
    )
    assert.equal(await page.getAttribute('nav [aria-current]', 'href'), '#home')
    if (width === 1440)
      await page.screenshot({ path: '.test-output/page.png', fullPage: true })
    await page.click('.language')
    await page.click('.options [lang=en]')
    console.log(width, 'passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
