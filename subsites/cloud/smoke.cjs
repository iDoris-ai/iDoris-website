const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const errors = []
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    page.setDefaultTimeout(4500)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text())
    })
    const base = process.argv[2] || 'http://localhost:18369/'
    const click = (a) =>
      page
        .locator('[data-action="' + a + '"]')
        .first()
        .click()
    const confirm = () => page.locator('#modal [type=submit]').click()
    const field = (i, n) => page.locator('dialog select').nth(i).selectOption(String(n))
    const widthCheck = async () =>
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    for (const [width, height, lang] of [
      [1440, 950, 'zh'],
      [390, 844, 'en'],
      [320, 700, 'zh'],
      [890, 800, 'en'],
      [1440, 950, 'th'],
      [320, 700, 'th'],
    ]) {
      await page.setViewportSize({ width, height })
      await page.goto(base + '?lang=' + lang, { waitUntil: 'networkidle' })
      assert.deepEqual(errors, [])
      await widthCheck()
      assert.deepEqual(
        await page.evaluate(() => [
          document.querySelectorAll('a[href^="https://t.me/iDoris_ServiceSale_bot"]').length,
          document.querySelectorAll('a[href^="mailto:"]').length,
        ]),
        [3, 0],
      )
      assert(
        await page.evaluate(
          () =>
            [...document.images].every((i) => i.naturalWidth > 0) &&
            [...document.querySelectorAll('a[href^="#"]')].every((a) => document.querySelector(a.hash)),
        ),
      )
      if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE + '/' + width + '.png' })
      const htmlLang = { en: 'en', zh: 'zh-CN', th: 'th' }
      for (const code of ['en', 'zh', 'th']) {
        await page.locator('#lang [data-lang="' + code + '"]').click()
        assert.equal(await page.locator('html').getAttribute('lang'), htmlLang[code])
        await widthCheck()
      }
      await page.locator('#lang [data-lang="' + lang + '"]').click()
      assert.equal(await page.locator('html').getAttribute('lang'), htmlLang[lang])
      await page.click('a[href="#console"]')
      if (process.env.CAPTURE)
        await page
          .locator('#console')
          .screenshot({ path: process.env.CAPTURE + '/console-' + width + '.png' })
      await click('go6')
      assert.equal(new URL(page.url()).hash, '#members')
      await page.reload({ waitUntil: 'networkidle' })
      await click('invite')
      await click('withdraw')
      await click('invite')
      await click('join')
      assert.match(await page.locator('#screen').innerText(), /3 \/ 10/)
      await click('allocate')
      await confirm()
      assert(await page.locator('[data-action=unassign]').isVisible())
      await click('unassign')
      assert.equal(await page.locator('[data-action=allocate]').count(), 0)
      await click('ack')
      await click('allocate')
      await field(0, 1)
      await confirm()
      await click('suspend')
      assert.equal(await page.locator('[data-action=invite]').count(), 0)
      await click('go1')
      assert.equal(await page.locator('[data-action=handover]').count(), 0)
      await click('go6')
      await click('ack')
      assert(await page.locator('[data-action=invite]').isVisible())
      assert.match(await page.locator('#screen').innerText(), /2 \/ 10/)
      assert(!(await page.locator('[data-action=unassign]').count()))
      await click('go0')
      await click('add')
      await confirm()
      await click('launch3')
      await confirm()
      await click('box4')
      await confirm()
      await click('bind')
      await field(0, 3)
      await confirm()
      assert(await page.locator('dialog [role=alert]').textContent())
      await field(0, 2)
      await field(1, 3)
      await confirm()
      assert(await page.locator('dialog [role=alert]').textContent())
      await click('close')
      await click('schedule')
      await click('revoke0')
      await click('go1')
      await click('handover')
      await confirm()
      await click('go2')
      assert(!(await page.locator('#screen').innerText()).includes('Mina'))
      await click('go3')
      await click('sync')
      await page.fill('#search', 'no-matching-result')
      assert(await page.locator('[data-action=jsonl]').isDisabled())
      await page.fill('#search', 'Lab')
      for (const format of ['md', 'jsonl']) {
        const download = page.waitForEvent('download')
        await click(format)
        const file = await download
        const text = await fs.readFile(await file.path(), 'utf8')
        assert(text.includes('Lab') && !text.includes('Studio'))
        if (format === 'jsonl') assert.equal(text.trim().split('\n').map(JSON.parse).length, 2)
      }
      await click('go4')
      await click('approve')
      await click('go5')
      await click('test')
      assert.equal(await page.locator('#screen .row').count(), 4)
      await click('go4')
      await click('undo')
      await click('go5')
      assert.equal(await page.locator('[data-action=test]').count(), 0)
      for (let i = 0; i < 7; i++) {
        await click('go' + i)
        await widthCheck()
      }
      await page.locator('#cards button').first().click()
      await page.locator('#boundaries button').last().click()
      await page.locator('#options input').nth(1).check()
      assert.equal(await page.locator('#totals h2').textContent(), '฿144,000')
      await page.locator('#options input').first().uncheck()
      await page.locator('#options input').last().check()
      assert.equal(await page.locator('#totals h2').textContent(), '฿78,000')
      await page.locator('#seats').press('ArrowRight')
      assert.equal(await page.locator('#totals h2').textContent(), '฿81,600')
      const prices = await page.evaluate(() => {
        const range = document.getElementById('seats')
        const [kb, rsi, care] = document.querySelectorAll('#options input')
        const results = []
        for (const seats of [1, 10, 11, 50]) {
          range.value = String(seats)
          range.dispatchEvent(new Event('input'))
          for (const level of [0, 1, 2])
            for (const maintenance of [false, true]) {
              if (kb.checked !== level > 0) kb.click()
              if (rsi.checked !== (level === 2)) rsi.click()
              if (care.checked !== maintenance) care.click()
              const read = (selector) =>
                Number(document.querySelector(selector).innerText.replace(/[^0-9]/g, ''))
              results.push([
                seats,
                level,
                maintenance,
                read('#totals h2'),
                read('#totals .row:last-of-type .side'),
              ])
            }
        }
        return results
      })
      for (const [seats, level, care, year1, renewal] of prices) {
        const extra = Math.max(0, seats - 10) * 3600 + (care ? 24000 : 0)
        assert.equal(year1, [54000, 96000, 144000][level] + extra)
        assert.equal(renewal, [36000, 60000, 96000][level] + extra)
      }
      await page.locator('summary').first().click()
      await page.click('#lang')
      assert(
        await page
          .locator('details')
          .first()
          .evaluate((item) => item.open),
      )
      assert.equal(await page.locator('#totals h2').textContent(), '฿312,000')
      await widthCheck()
      assert.deepEqual(errors, [])
      console.log(width, lang, 'PASS')
    }
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
