const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')

async function main() {
  const browser = await chromium.launch({ headless: true })
  const errors = []
  try {
    for (const [width,height,colorScheme] of [[1440,900,'dark'],[390,844,'light']]) {
      const page = await browser.newPage({viewport:{width,height},colorScheme})
      page.setDefaultTimeout(6000)
      page.on('pageerror', e => errors.push(e.message))
      page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()) })
      await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
      await page.waitForFunction(() => document.querySelectorAll('.tile img').length === 9 &&
        [...document.querySelectorAll('.tile img')].every(img => img.naturalWidth > 0))
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
      if (process.env.SHOTS) {
        await page.waitForTimeout(500)
        await page.screenshot({path:path.join(process.env.SHOTS, 'span-'+width+'.jpg'),quality:90})
      }
      await page.keyboard.press('5')
      await page.reload()
      await page.waitForSelector('.tile')
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('span.v1')).edits.s0.rating), 5)
      for (const [key,view] of [['c','compare'],['v','all'],['v','single']]) {
        await page.keyboard.press(key)
        await page.waitForSelector('nav button[data-view="'+view+'"][aria-current="true"]',{state:'attached'})
      }
      if (width > 600) {
        for (const ext of ['csv','jpg']) {
          await page.click('#export')
          await page.selectOption('#range','all')
          await page.selectOption('#format',ext)
          const pending = page.waitForEvent('download')
          await page.click('#saveFile')
          const download = await pending
          const data = fs.readFileSync(await download.path())
          assert(download.suggestedFilename().endsWith('-9.'+ext))
          if (ext === 'csv') {
            const lines = data.toString().split('\r\n')
            assert.equal(lines.length, 10)
            assert(lines[1].includes('"雾过海峡","5"'))
          } else {
            assert.equal(data.readUInt16BE(),0xffd8)
            assert(data.length>10000)
          }
        }
        await page.setInputFiles('#picker', path.join(__dirname,'assets','mist.png'))
        await page.waitForFunction(() => document.querySelectorAll('.tile').length === 1)
        await page.reload()
        await page.waitForFunction(() => document.querySelectorAll('.tile').length === 1)
        assert((await page.innerText('#album')).includes('本地照片'))
      }
      console.log(width, 'ok')
      await page.close()
    }
    assert.deepEqual(errors, [])
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
