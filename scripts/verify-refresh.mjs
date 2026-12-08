import { createRequire } from 'node:module';
const require = createRequire(`${process.env.QA_MODULES || 'C:/Users/Yzn/AppData/Local/hermes/cache/scratch/depprojects-frontend-qa'}/package.json`);
const { chromium } = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out = '.refresh-qa';
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4313';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const rows = [];
const fixture = { gold_gram_usd: 100, silver_gram_usd: 1, gold_oz_usd: 3110, silver_oz_usd: 31, source: 'QA fixture — not market prices', updated: '2026-01-01T12:00:00Z' };
try {
  for (const width of [1440, 768, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', acceptDownloads: true });
    const page = await context.newPage();
    const errors = []; const dialogs = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', async d => { dialogs.push(d.message()); await d.accept(); });
    let failPrices = false;
    await page.route(`${base}/api/prices`, route => route.fulfill({ status: failPrices ? 503 : 200, json: failPrices ? { error: 'QA unavailable' } : fixture }));
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'تطبيق الأسعار على الحاسبة' }).waitFor();
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    async function check(state) {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow ${width} ${state}`);
      const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const issues = audit.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }));
      rows.push({ width, state, issues, errors: [...errors] });
      assert.deepEqual(issues, [], `Accessibility ${width} ${state}`);
    }
    await check('wealth-empty');
    await page.screenshot({ path: `${out}/zaka-calculator-${width}.png`, fullPage: true });
    const selectTab = name => page.getByRole('tab', { name, exact: true }).click();
    await page.getByRole('button', { name: 'تطبيق الأسعار على الحاسبة' }).click();
    assert.equal(await page.getByRole('spinbutton', { name: /سعر الذهب/ }).inputValue(), (100 * 0.709).toFixed(2));
    await page.getByRole('spinbutton', { name: 'النقد والمدخرات', exact: true }).fill('10000');
    await page.getByRole('button', { name: 'احسب الزكاة', exact: true }).click();
    assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('zakat_history'))[0].zakat), 10000 * 0.025);
    await check('wealth-result');
    await page.getByRole('tab', { name: 'زكاة المال', exact: true }).focus();
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.getByRole('tab', { name: 'عروض التجارة', exact: true }).getAttribute('aria-selected'), 'true');
    await page.getByRole('spinbutton', { name: 'قيمة البضائع بسعر البيع الحالي', exact: true }).fill('10000');
    await page.getByRole('button', { name: 'احسب الزكاة', exact: true }).click();
    await check('business-result');
    await selectTab('الزروع والثمار');
    await page.getByRole('spinbutton', { name: 'كمية المحصول (كيلوجرام)', exact: true }).fill('1000');
    await page.getByRole('button', { name: 'احسب الزكاة', exact: true }).click();
    assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('zakat_history'))[0].zakat), 1000 * 0.1);
    await check('harvest-result');
    await selectTab('زكاة الفطر');
    await page.getByRole('spinbutton', { name: 'عدد أفراد الأسرة (من تعولهم)', exact: true }).fill('4');
    await page.getByRole('spinbutton', { name: 'قيمة الفطرة للفرد الواحد', exact: true }).fill('5');
    await page.getByRole('button', { name: 'احسب الزكاة', exact: true }).click();
    assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('zakat_history'))[0].zakat), 4 * 5);
    await check('fitr-result');
    await selectTab('السجل');
    await page.getByText('سجل الحسابات (هذه الجلسة)', { exact: true }).waitFor();
    assert.equal(await page.locator('.history-item').count(), 4);
    await check('history');
    await page.screenshot({ path: `${out}/zaka-history-${width}.png`, fullPage: true });
    if (width === 1440) {
      const pending = page.waitForEvent('download', { timeout: 30000 });
      await page.getByRole('button', { name: /تصدير تقرير PDF/ }).click();
      const download = await pending;
      await download.saveAs(`${out}/zaka-export.pdf`);
      assert.equal(fs.readFileSync(`${out}/zaka-export.pdf`).subarray(0, 4).toString(), '%PDF');
    }
    await page.getByRole('button', { name: 'مسح السجل', exact: true }).click();
    await page.getByText('لا يوجد سجل حسابات بعد', { exact: true }).waitFor();
    await selectTab('زكاة المال');
    failPrices = true;
    await page.getByRole('button', { name: 'تحديث الأسعار', exact: true }).click();
    await page.locator('.prices-error').waitFor();
    await check('prices-error');
    failPrices = false;
    await page.getByRole('button', { name: 'إعادة المحاولة', exact: true }).click();
    await page.getByRole('button', { name: 'تطبيق الأسعار على الحاسبة' }).waitFor();
    assert.deepEqual(errors, [], `Browser exceptions ${width}`);
    assert.deepEqual(dialogs, [], `Unexpected dialogs ${width}`);
    await context.close();
  }
} finally { await browser.close(); fs.writeFileSync(`${out}/zaka-qa.json`, JSON.stringify(rows, null, 2)); }
console.log(JSON.stringify({ checkedStates: rows.length, widths: [...new Set(rows.map(r => r.width))], axeViolations: rows.flatMap(r => r.issues).length, browserErrors: rows.flatMap(r => r.errors).length, pdf: 'downloaded and verified PDF header', priceSource: 'synthetic fixture; not live market verification' }, null, 2));
