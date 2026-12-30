import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { halls, layoutFor } from '../src/hall/layout.js'

test('every article has one wall position and every wing has a return route', () => {
  for (const name of Object.keys(halls)) {
    const stories = Array.from({ length: 42 }, (_, id) => ({ id }))
    const ids = []
    const { wings } = layoutFor(name, stories, 0)
    for (let i = 0; i < wings; i++) {
      const { bays } = layoutFor(name, stories, i)
      assert.equal(bays.filter((b) => b.exit).length, 1)
      assert.deepEqual(
        bays.filter((b) => b.direction).map((b) => b.direction),
        [1, -1],
      )
      for (const bay of bays) {
        if (bay.story) {
          assert.ok(!bay.direction && !bay.exit)
          ids.push(bay.story.id)
        }
      }
    }
    assert.deepEqual(
      ids.sort((a, b) => a - b),
      stories.map((s) => s.id),
    )
  }
})

// All writes go to a fresh local test database. Never point at the live API.
test('public, contributor and editorial workflows', { timeout: 210000 }, async (t) => {
  const folder = mkdtempSync(resolve('data-test-'))
  const key = randomBytes(32).toString('hex')
  const port = 4173
  const server = spawn(process.execPath, ['server/main.js'], {
    env: { ...process.env, PORT: port, P5_DATA: folder, P5_EDITOR_KEY: key },
  })
  t.after(async () => {
    if (server.exitCode === null) {
      server.kill()
      await once(server, 'exit')
    }
    rmSync(folder, { recursive: true, force: true })
  })
  await once(server.stdout, 'data')
  const baseURL = 'http://127.0.0.1:' + port
  const send = (path, body) =>
    fetch(
      baseURL + '/api/' + path,
      body
        ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }
        : {},
    )
  assert.equal((await send('editor')).status, 401)
  assert.equal((await send('save', { status: 'published' })).status, 401)
  assert.equal((await send('inquire', { answer: '3' })).status, 400)
  assert.equal((await send('submit', { categories: ['opinions'] })).status, 400)
  assert.equal((await send('subscribe', { email: 'invalid' })).status, 400)
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  })
  t.after(() => browser.close())
  const page = await browser.newPage({
    baseURL,
    reducedMotion: 'reduce',
    viewport: { width: 1400, height: 880 },
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(23000)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const fill = (name, value) => page.locator('[name=' + name + ']').fill(value)
  const publication = async () => await (await send('publication')).json()
  await page.goto('/')
  await page.waitForSelector('.feed .story-card')
  assert.deepEqual(
    await page
      .locator('.feed section')
      .evaluateAll((arr) => arr.map((s) => s.querySelectorAll('.story-card').length)),
    [3, 5, 3, 3],
  )
  await button('Next article').click()
  assert.match(await page.locator('.tick-story').innerText(), /Veto/)
  await page.locator('header .subscribe').click()
  await fill('email', 'reader@example.org')
  await page.locator('dialog .solid').click()
  await page.getByText('You’re on the list').waitFor()
  await button('Done').click()
  await page.locator('.monument.opinions').click()
  await page.waitForURL('**/opinions')
  await page.waitForSelector('.gallery.opinions.ready')
  assert.equal(await page.locator('.broadsheet').count(), 3)
  assert.equal(await page.locator('.gallery.basic-3d').count(), 0)
  const pose = () => page.locator('.walk-view').getAttribute('data-pose')
  const first = await pose()
  await page.mouse.move(1170, 440)
  await page.mouse.down()
  await page.mouse.move(860, 435, { steps: 3 })
  await page.mouse.up()
  assert.notEqual(await pose(), first)
  await button('Reset view').click()
  assert.equal(await pose(), first)
  await page.mouse.click(700, 695)
  const walked = await pose()
  assert.notEqual(walked, first)
  await page.locator('[data-bay="0"] .broadsheet').click()
  await page.locator('.scroll-leaf aside').waitFor()
  const headline = await page.locator('.scroll-leaf h2').textContent()
  assert.match(page.url(), /opinions\?read=\d+$/)
  await button('Next article').click()
  assert.notEqual(await page.locator('.scroll-leaf h2').textContent(), headline)
  await button('Close article').click()
  await page.waitForURL('**/opinions')
  await page.locator('.scroll-leaf').waitFor({ state: 'detached' })
  assert.equal(await pose(), walked)
  await button('Next frame').click()
  assert.notEqual(await pose(), walked)
  await button('Article index').click()
  await page.getByPlaceholder('Search articles').fill('veto')
  assert.equal(await page.locator('.index-entry').count(), 1)
  await page.locator('.index-entry').click()
  await page
    .locator('.scroll-leaf')
    .getByText('The views expressed are those', { exact: false })
    .waitFor()
  await page.keyboard.press('Escape')
  await page.waitForURL('**/opinions')
  // Exit into the actual piazza, cross the square, then use a route behind
  // the temples. Return outside the building after reading a story.
  await page.goto('/')
  await page.getByRole('link', { name: 'Explore Rome' }).click()
  await page.waitForSelector('.district.ready')
  const start = await pose()
  await page.mouse.click(410, 660)
  await page.waitForFunction(
    (before) => document.querySelector('.walk-view').dataset.pose !== before,
    start,
  )
  await button('Map of Rome').click()
  await button('Triumphal Arch').click()
  await page.getByRole('heading', { name: 'Via Triumphalis' }).waitFor()
  await button('Map of Rome').click()
  await button('Youths').click()
  await page.waitForSelector('.gallery.youth.ready')
  await page.locator('[data-bay="0"] .broadsheet').click()
  await page.locator('.scroll-leaf').waitFor()
  await button('Close article').click()
  await page.waitForURL('**/youth')
  await page.getByRole('link', { name: 'Back to the Forum' }).click()
  await page.waitForSelector('.district.ready')
  assert.match(await pose(), /^29.000,4.980,/)
  await page.getByRole('link', { name: 'Back to the desk' }).click()
  await page.waitForURL(baseURL + '/')
  await page.goto('/contact')
  await fill('name', 'Test writer')
  await fill('email', 'visitor@example.org')
  await fill('message', 'Please check the dates')
  const q = await page.getByText(/Spam check/).innerText()
  await fill('answer', String(q.match(/\d+/g).reduce((a, b) => a + Number(b), 0)))
  await button('Send inquiry').click()
  await page.getByText('Inquiry received').waitFor()
  await page.goto('/submit')
  const title = 'A contribution for review'
  await fill('title', title)
  await page.getByLabel('Youth', { exact: true }).check()
  await fill('author', 'Test Author')
  await fill('content', 'An example opinion with sources at https://example.org/test.')
  await fill('email', 'confidential@example.org')
  await fill('country', 'Italy')
  await fill('bio', 'Private background')
  await fill('disclosures', 'Private interest')
  await button('Save draft').click()
  await page.reload()
  await page.waitForSelector('input[name=title]')
  assert.equal(await page.locator('input[name=title]').inputValue(), title)
  await page.locator('input[type=file]').setInputFiles('public/articles/2.webp')
  await page.waitForSelector('.upload img')
  await page.locator('[name=consent]').check()
  await button('Submit for review').click()
  await page.getByText('Submitted for review').waitFor()
  assert.equal((await publication()).articles.length, 11)
  await page.goto('/editor')
  await fill('key', key)
  await button('Sign in').click()
  await button('Inquiries').click()
  await page.getByText('Test writer', { exact: false }).waitFor()
  await button('Subscribers').click()
  await page.getByText('reader@example.org').waitFor()
  await button('Submissions (1)').click()
  await button('Review').click()
  const privateFeed = await page.request.get('/api/editor').then((r) => r.json())
  const pending = privateFeed.articles.find((a) => a.status === 'pending')
  assert.equal((await send('media/' + pending.id)).status, 404)
  await page.getByText('Private interest').waitFor()
  page.on('dialog', (d) => d.accept())
  await button('Publish article').click()
  await page.getByText('Article published', { exact: true }).waitFor()
  const publicData = await publication()
  assert.equal(publicData.articles[0].title, title)
  assert.deepEqual(publicData.articles[0].categories, ['opinions', 'youth'])
  const media = await fetch(baseURL + publicData.articles[0].image)
  assert.equal(media.headers.get('content-type'), 'image/webp')
  assert.ok((await media.arrayBuffer()).byteLength > 100)
  assert.doesNotMatch(
    JSON.stringify(publicData),
    /confidential@example.org|Private interest|Private background|visitor@example/,
  )
  await button('Archive all sample articles').click()
  await page.getByText('Sample articles archived').waitFor()
  assert.equal((await publication()).articles.length, 1)
  await button('Publication').click()
  await fill('about', 'An independent publication')
  await button('Save publication').click()
  await page.getByText('Publication updated').waitFor()
  assert.equal((await publication()).settings.about, 'An independent publication')
  await button('Sign out').click()
  await button('Sign in').waitFor()
  assert.equal((await page.request.get('/api/editor')).status(), 401)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await button('Next building').click()
  await page.locator('.monument.youth').click()
  await page.waitForURL('**/youth')
  await page.waitForSelector('.gallery.youth.ready')
  await page.getByText(title, { exact: true }).click()
  await page.locator('.scroll-leaf aside').waitFor()
  assert.equal(await page.locator('.scroll-leaf h2').textContent(), title)
  await button('Close article').click()
  await page.getByRole('link', { name: 'Back to the Forum' }).click()
  await button('Menu').click()
  await page.locator('.mobile-menu a[href="/team"]').click()
  await page.getByText('Leo Liu').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.locator('canvas[style]').waitFor()
  await page.locator('.monument.un-reform').click()
  await page.waitForURL('**/un-reform')
  await page.waitForSelector('.gallery.un-reform.ready .no-exhibits')
  assert.deepEqual(errors, [])
})
