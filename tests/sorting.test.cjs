const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function openSorter(t) {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
  const input = page.getByRole('textbox');
  const results = page.locator('.sorted-element');
  async function add(text) {
    await input.fill(text);
    await input.press('Enter');
  }
  async function sort() {
    await page.getByRole('button', { name: 'Sort Now' }).click();
    return results.allTextContents();
  }
  return { page, input, results, add, sort };
}

test('mixed values sort consistently regardless of insertion order', async t => {
  const { page, add, sort } = await openSorter(t);
  const expected = ['-2.5', '2', '1e2', '1z', 'item2', 'item10'];
  for (const values of [expected, expected.toReversed(), ['1e2', '1z', '2', 'item10', 'item2', '-2.5']]) {
    await add(values.join(', '));
    await page.getByLabel('Ascending').check();
    assert.deepEqual(await sort(), expected);
    await page.getByLabel('Descending').check();
    assert.deepEqual(await sort(), expected.toReversed());
    await page.getByText('Clear All').click();
  }
});

test('changes invalidate results and removal keeps keyboard focus', async t => {
  const { page, input, results, add, sort } = await openSorter(t);
  await add('10, 2');
  assert.deepEqual(await sort(), ['2', '10']);
  await add('5');
  assert.equal(await results.count(), 0);
  assert.deepEqual(await sort(), ['2', '5', '10']);
  await page.getByLabel('Descending').check();
  assert.equal(await results.count(), 0);
  assert.deepEqual(await sort(), ['10', '5', '2']);

  await page.getByRole('button', { name: 'Remove 2' }).press('Enter');
  assert.equal(await results.count(), 0);
  for (const name of ['Remove 5', 'Remove 10']) {
    assert.equal(await page.locator(':focus').getAttribute('aria-label'), name);
    await page.keyboard.press('Enter');
  }
  assert.ok(await input.evaluate(el => el === document.activeElement));
  await sort();
  assert.ok(await page.getByRole('alert').isVisible());
});
