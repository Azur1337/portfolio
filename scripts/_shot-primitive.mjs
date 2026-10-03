import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({
	viewport: { width: 1920, height: 1080 },
	deviceScaleFactor: 2
});
await page.goto('https://primitive.0x187.dev', { waitUntil: 'load', timeout: 60000 });
await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(4000);
await page.screenshot({ path: 'src/lib/assets/projects/primitive.png' });
await browser.close();
console.log('done');
