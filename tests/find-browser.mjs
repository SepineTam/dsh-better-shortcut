/** Run with Playwright available; set CHROME_BIN for a system Chromium. */
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const bundle = await build({
  entryPoints: ['tests/find-fixture.tsx'],
  bundle: true,
  write: false,
  jsx: 'automatic',
  platform: 'browser',
})
const html =
  '<!doctype html><meta charset="utf-8"><div id="header"></div><aside>Sidebar</aside><div data-conversation-content data-conversation-variant="main"><div data-conversation-scroll style="height:360px;width:800px;overflow:auto"><div data-chat-flow></div><div data-composer-seat><div contenteditable="true" data-composer-input>平行趋势</div></div></div></div><script src="/fixture.js"></script>'
const server = createServer((req, res) => {
  if (req.url === '/fixture.js') {
    res.setHeader('Content-Type', 'text/javascript')
    res.end(bundle.outputFiles[0].text)
  } else {
    res.setHeader('Content-Type', 'text/html')
    res.end(html)
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    args: ['--no-sandbox'],
  })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('http://127.0.0.1:' + server.address().port)
  const composer = page.locator('[data-composer-input]')
  const transcript = page.locator('[data-chat-flow]')
  await transcript.click()
  await page.keyboard.type('hello')
  assert.equal(await composer.textContent(), 'hello平行趋势')
  await page.locator('aside').click()
  await page.keyboard.press('x')
  await transcript.click()
  await page.keyboard.press('ArrowDown')
  assert.equal(await composer.evaluate((el) => el === document.activeElement), false)
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div role="dialog">Modal</div>'))
  await page.keyboard.press('x')
  await page.getByRole('dialog').evaluate((el) => el.remove())
  await composer.click()
  await page.keyboard.press('End')
  await page.keyboard.press('Shift+ArrowLeft')
  await transcript.click()
  await page.keyboard.press('x')
  assert.equal(await composer.textContent(), 'hello平行趋势', 'protect the retained draft selection')
  await composer.click()
  await transcript.click()
  await transcript.evaluate((el) => window.getSelection().selectAllChildren(el))
  await page.keyboard.press('x')
  assert.equal(await composer.textContent(), 'hello平行趋势')
  await composer.click()
  const find = page.getByRole('searchbox').or(page.getByRole('textbox', { name: 'Find in conversation' }))
  await page.keyboard.press('Control+f')
  await find.waitFor()
  await page.waitForFunction(
    () => document.activeElement?.getAttribute('aria-label') === 'Find in conversation',
  )
  await page.keyboard.type('test')
  assert.equal(await find.inputValue(), 'test')
  assert.equal(await composer.textContent(), 'hello平行趋势')
  await find.fill('平行趋势')
  await page.getByText('1 / 3', { exact: true }).waitFor()
  assert.deepEqual(
    await page.evaluate(() => [
      CSS.highlights.get('better-shortcut-find-all').size,
      CSS.highlights.get('better-shortcut-find-current').size,
    ]),
    [2, 1],
  )
  await find.press('Enter')
  await page.getByText('2 / 3', { exact: true }).waitFor()
  await find.press('Shift+Enter')
  await page.getByText('1 / 3', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Previous match' }).click()
  await page.getByText('3 / 3', { exact: true }).waitFor()
  await page.evaluate(() => window.testAppend())
  await page.getByText('3 / 4', { exact: true }).waitFor()
  assert.deepEqual(await page.evaluate(() => window.testRanges()), [1, 0])
  await find.fill('nonexistent')
  await page.getByText('0 / 0', { exact: true }).waitFor()
  await find.press('Escape')
  await page.getByRole('search').waitFor({ state: 'hidden' })
  assert.equal(await composer.evaluate((input) => document.activeElement === input), true)
  assert.equal(await page.evaluate(() => CSS.highlights.has('better-shortcut-find-current')), false)
  await page.keyboard.press('Control+f')
  await find.fill('平行趋势')
  await page.getByText('1 / 4', { exact: true }).waitFor()
  await transcript.click()
  await page.evaluate(() => window.testSwitch())
  await page.getByRole('search').waitFor({ state: 'hidden' })
  await page.keyboard.press('x')
  assert.equal(await composer.textContent(), 'hello平行趋势', 'ignore stale clicks after a session switch')
  assert.equal(await page.evaluate(() => CSS.highlights.has('better-shortcut-find-all')), false)
  await page.keyboard.press('Control+f')
  await find.fill('平行趋势')
  await page.getByText('0 / 0', { exact: true }).waitFor()
  await page.evaluate(() => window.testPanel())
  await page.getByRole('search').waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
  console.log(
    'PASS: type-to-focus, sidebar, dialog, selection, find focus, native history paging, inline matches, scope, count, wrap, streaming, zero results, Escape, session/panel cleanup',
  )
} finally {
  await browser?.close()
  server.close()
}
