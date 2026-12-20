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
    const intro = page.locator('.network-intro')
    if (width === 320) {
      assert.equal(await intro.count(), 0)
    } else {
      await intro.waitFor({ state: 'visible', timeout: 2000 })
      if (width === 1440 || width === 390) {
        await page.waitForTimeout(2410)
        await page.screenshot({
          path: '.test-output/terminal' + width + '.png',
        })
        await page.waitForTimeout(1780)
        await page.screenshot({ path: '.test-output/network' + width + '.png' })
      }
      await intro.waitFor({ state: 'detached', timeout: 7500 })
    }
    await page.waitForFunction(
      () => document.querySelector('.buttons').getAnimations().length === 0,
    )
    await page.screenshot({ path: '.test-output/hero' + width + '.png' })
    assert.equal(await page.locator('.brand').innerText(), '')
    assert.equal(
      await page.locator('.brand').getAttribute('aria-label'),
      'Home',
    )
    const route = page.locator('.section-route')
    assert.equal(await route.locator('a').count(), 6)
    const activeStop = route.locator('[aria-current]')
    assert.equal(await activeStop.getAttribute('href'), '#home')
    const progress = () =>
      route.evaluate((el) =>
        Number(el.style.getPropertyValue('--route-progress')),
      )
    assert.equal(await progress(), 0)
    // The panel travels faster than the hero, unless reduced motion is enabled.
    await page.evaluate(() => {
      const about = document.querySelector('#about')
      window.scrollBy({
        top: about.getBoundingClientRect().top - innerHeight * 0.55,
        behavior: 'instant',
      })
    })
    await page.waitForTimeout(100)
    const between = await progress()
    assert(between > 0 && between < 1)
    const overlap = await page.evaluate(() => {
      const hero = document.querySelector('.hero-scene').getBoundingClientRect()
      const about = document.querySelector('#about').getBoundingClientRect()
      return hero.bottom - about.top
    })
    assert(width === 320 ? Math.abs(overlap) < 1 : overlap > 40)
    await page.screenshot({ path: '.test-output/about' + width + '.png' })
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForFunction(() => window.scrollY === 0)
    for (const lang of ['en', 'nl']) {
      await page.click('.language')
      await page.click('.options [lang=' + lang + ']')
      await page.waitForSelector('html[lang=' + lang + ']')
      const schoolCopy = await page.locator('.study-timeline').innerText()
      assert.match(
        schoolCopy,
        lang === 'en' ? /Propaedeutic certificate/ : /Propedeuse behaald/,
      )
      assert.match(
        schoolCopy,
        lang === 'en'
          ? /VMBO-T.*HAVO diploma.*Nature & Technology.*electives/
          : /vmbo-t.*havodiploma.*Natuur en Techniek.*keuzevakken/,
      )
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth === innerWidth,
        ),
      )
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.click('.intro [download]'),
      ])
      assert.equal(download.suggestedFilename(), 'Imran-El-Ouafi-CV.pdf')
      assert.equal(await download.failure(), null)
    }
    await page.click('.play')
    await page.click('.play')
    await page
      .locator('#about')
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    const topics = page.locator('.topics button')
    assert.equal(await topics.count(), 3)
    for (let i = 0; i < 3; i++) {
      await topics.nth(i).click()
      assert.equal(await topics.nth(i).getAttribute('aria-pressed'), 'true')
      assert.equal(
        await page.locator('.plate').nth(i).getAttribute('data-active'),
        'true',
      )
    }
    await page.mouse.move(0, 0)
    await page.waitForTimeout(500)
    await page
      .locator('#about')
      .screenshot({ path: '.test-output/profile' + width + '.png' })
    // Inspect the career panorama with the user's normal motion settings.
    await page
      .locator('#experience')
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    const jobs = page.locator('.career li')
    assert.equal(await jobs.count(), 2)
    assert.match(await jobs.first().innerText(), /Action/)
    assert.match(await jobs.last().innerText(), /KLM/)
    await page.waitForTimeout(1550)
    await page
      .locator('#experience')
      .screenshot({ path: '.test-output/jobs' + width + '.png' })
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth === innerWidth,
      ),
    )
    if (width === 1440 || width === 320) {
      const train = page.locator('.commuter-train')
      const before = await train.boundingBox()
      await page.waitForTimeout(650)
      const after = await train.boundingBox()
      assert(
        width === 320
          ? Math.abs(after.x - before.x) < 1
          : after.x > before.x + 30,
        'Train should run without scrolling and stay still with reduced motion',
      )
    }
    if (width < 940) await page.click('.hamburger')
    await page.click('#navigation [href="#projects"]')
    await page.waitForTimeout(1250)
    assert.equal(
      await page.getAttribute('#navigation [aria-current]', 'href'),
      '#projects',
    )
    assert.equal(await activeStop.getAttribute('href'), '#projects')
    const currentProject = page.locator('.project-slide[data-active="true"]')
    const controls = page.locator('.slide-controls button')
    assert.equal(
      await currentProject.locator('a').getAttribute('href'),
      'https://github.com/def-imran/pf-test-demo-BL-friday',
    )
    await page
      .locator('#projects')
      .screenshot({ path: '.test-output/load' + width + '.png' })
    await controls.last().click()
    await page.waitForTimeout(800)
    assert.equal(
      await currentProject.locator('a').getAttribute('href'),
      'https://github.com/def-imran/DevSecOps-PFProject',
    )
    assert.equal(
      await currentProject.locator('h3').innerText(),
      'End-to-end DevSecOps',
    )
    assert.match(await currentProject.locator('p').innerText(), /met AI/)
    assert.equal(await currentProject.locator('.infra-diagram text').count(), 4)
    assert.equal(await currentProject.locator('img').count(), 0)
    await page
      .locator('#projects')
      .screenshot({ path: '.test-output/infra' + width + '.png' })
    await page.keyboard.press('ArrowLeft')
    assert.equal(
      await currentProject.locator('h3').innerText(),
      'Performancetests op GCP',
    )
    assert.equal(
      await currentProject.locator('.load-count').textContent(),
      '10.000',
    )
    if (width === 1440) {
      await controls.nth(1).click()
      await page.waitForSelector(
        '.project-slide[data-active="true"] .infra-diagram',
        {
          timeout: 11000,
        },
      )
      await controls.nth(1).click()
    }
    await controls.first().click()
    await page.locator('.slide-picker button').first().click()
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth === innerWidth,
      ),
    )
    const education = page.locator('#education')
    await education.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    const steps = education.locator('.study-timeline button')
    assert.equal(await steps.count(), 2)
    assert.match(await steps.first().innerText(), /Propedeuse behaald/)
    assert.match(await steps.last().innerText(), /Natuur en Techniek/)
    assert.match(await steps.last().innerText(), /Middelbare school/)
    assert.match(await steps.last().innerText(), /Augustus 2020 .* juli 2025/)
    await page.waitForTimeout(300)
    assert.equal(await steps.last().getAttribute('aria-pressed'), 'true')
    await education.screenshot({ path: '.test-output/atom' + width + '.png' })
    const initialOrbit = await education.locator('#orbit-0').getAttribute('d')
    const activeStep = education.locator('button[aria-pressed=true]')
    if (width === 320) {
      await page.waitForTimeout(7200)
      assert.match(await activeStep.innerText(), /HAVO/)
      await steps.first().click()
    } else {
      await education
        .locator('li:first-child [aria-pressed=true]')
        .waitFor({ timeout: 7800 })
    }
    await page.waitForTimeout(950)
    assert.notEqual(
      await education.locator('#orbit-0').getAttribute('d'),
      initialOrbit,
    )
    assert.match(await activeStep.innerText(), /HBO-ICT/)
    await education.screenshot({ path: '.test-output/cpu' + width + '.png' })
    if (width === 320) await steps.last().click()
    await education
      .locator('li:last-child [aria-pressed=true]')
      .waitFor({ timeout: 7000 })

    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth === innerWidth,
      ),
    )
    const contact = page.locator('#contact')
    await route.locator('a[href="#contact"]').click()
    await route.locator('[aria-current][href="#contact"]').waitFor()
    assert.equal(await progress(), 5)
    assert.equal(await route.locator('[data-passed="true"]').count(), 5)
    await page.mouse.move(width - 1, 0)
    assert.equal(await contact.locator('a[href^="mailto:"]').count(), 1)
    assert.equal(await contact.locator('a[href^="tel:"]').count(), 1)
    const [cv] = await Promise.all([
      page.waitForEvent('download'),
      contact.locator('a[download]').click(),
    ])
    assert.equal(cv.suggestedFilename(), 'Imran-El-Ouafi-CV.pdf')
    assert.equal(await cv.failure(), null)
    await contact.screenshot({ path: '.test-output/contact' + width + '.png' })
    await page.click('footer a')
    await page.waitForTimeout(1250)
    assert.equal(
      await page.evaluate(() => document.querySelector('#home').scrollLeft),
      0,
    )
    assert.equal(
      await page.getAttribute('#navigation [aria-current]', 'href'),
      '#home',
    )
    assert.equal(await progress(), 0)
    if (width === 1440)
      await page.screenshot({ path: '.test-output/page.png', fullPage: true })
    // A second pass should show the content without replaying its entrance.
    if (width === 1440 || width === 390) {
      await page.evaluate(() => {
        const about = document.querySelector('#about')
        window.scrollBy({
          top: about.getBoundingClientRect().top - innerHeight * 0.55,
          behavior: 'instant',
        })
      })
      await page.waitForTimeout(100)
      assert.equal(
        await page
          .locator('#home')
          .evaluate((el) => el.style.getPropertyValue('--hero-offset')),
        '',
      )
      for (const selector of [
        '.rail-stage',
        '.showcase',
        '.study-visual',
        '.signal-art',
      ]) {
        const layer = page.locator(selector)
        await layer.evaluate((el) =>
          el.scrollIntoView({ behavior: 'instant', block: 'center' }),
        )
        await page.waitForTimeout(100)
        assert(
          await layer.evaluate((el) => el.classList.contains('has-entered')),
        )
        const replay = await layer.evaluate((el) =>
          el
            .getAnimations({ subtree: true })
            .filter(
              (a) =>
                a.playState !== 'finished' &&
                [
                  'skyline-sweep',
                  'project-unpack',
                  'load-ring',
                  'orbit-spread',
                  'unfold-wing',
                ].includes(a.animationName),
            )
            .map((a) => a.animationName),
        )
        assert.deepEqual(replay, [])
      }
    }
    await page.click('.language')
    await page.click('.options [lang=en]')
    console.log(width, 'passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
