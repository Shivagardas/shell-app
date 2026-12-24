import { expect, test } from '@playwright/test';

for (const width of [320, 390, 768, 1024, 1440]) {
  test('portfolio walkthrough at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.goto('/portfolio/index.html');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Shiva Gardas');
    await expect(page.getByRole('link', { name: 'Launch Nexus' })).toHaveAttribute('href', '../');
    await expect(page.locator('figure img')).toHaveJSProperty('complete', true);
    expect(await page.locator('figure img').evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);

    for (const [step, file] of [
      ['Load the remote', 'remote-module-loader.service.ts'],
      ['Render the table', 'mfe-widget.component.ts'],
      ['Define the widget', 'widgets.config.ts'],
    ]) {
      const button = page.getByRole('button', { name: new RegExp(step) });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('article')).toHaveCount(1);
      await expect(page.getByRole('article').getByRole('link')).toHaveAttribute('href', new RegExp(file + '$'));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

test('the complete code walkthrough is readable without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4200' });
  await page.goto('/portfolio/index.html');
  await expect(page.getByRole('article')).toHaveCount(3);
  await expect(page.getByRole('button')).toHaveCount(0);
  await page.close();
});
