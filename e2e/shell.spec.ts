import { expect, Page, test } from '@playwright/test';

async function openShell(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Workspace overview' })).toBeVisible();
}

async function openComponentLab(page: Page, child: string): Promise<void> {
  await openShell(page);
  await selectComponentLabPage(page, child);
}

async function selectComponentLabPage(page: Page, child: string): Promise<void> {
  const componentLab = page.getByRole('button', { name: 'Component lab' });
  if ((await componentLab.getAttribute('aria-expanded')) !== 'true') {
    await componentLab.click();
  }
  await page.getByRole('button', { name: child }).click();
}

async function openAdmin(page: Page): Promise<void> {
  await openShell(page);
  await page.getByRole('button', { name: 'MFE admin' }).click();
  await expect(page.getByRole('heading', { name: 'Application registry' }))
    .toBeVisible();
}

async function expectInsideWidget(page: Page, selector: string): Promise<void> {
  const remote = page.locator(selector).first();
  const widget = remote.locator('xpath=ancestor::app-mfe-widget');
  await expect(remote).toBeVisible();
  await expect(widget).toBeVisible();
  const remoteBox = await remote.boundingBox();
  const widgetBox = await widget.boundingBox();
  expect(remoteBox).not.toBeNull();
  expect(widgetBox).not.toBeNull();
  expect(Math.abs(remoteBox!.y - widgetBox!.y)).toBeLessThan(2);
  expect(remoteBox!.height).toBeGreaterThan(100);
}

test.describe('shell navigation and runtime renderers', () => {
  test('renders the overview dashboard', async ({ page }) => {
    await openShell(page);
    await expect(page.getByText('12,480')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'One home page, many dynamically rendered applications' }))
      .toBeVisible();
    await expect(page.getByText('Webpack MFE', { exact: true })).toBeVisible();
    await expect(page.getByText('partner-portal', { exact: true })).toBeVisible();
    await expect(page.getByText('executive-kpis', { exact: true })).toBeVisible();
    await expect(page.getByText('Release 8.14 deployed')).toBeVisible();
  });

  test('renders all Enterprise UI remote exports visibly', async ({ page }) => {
    await openComponentLab(page, 'Enterprise UI');
    await expect(page.getByRole('heading', { name: 'Customer and account search' })).toBeVisible();
    await expect(page.getByText('Northstar Logistics')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Claims processed by month' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Infrastructure statement' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Featured properties' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Release control' })).toBeVisible();
    await expectInsideWidget(page, 'enterprise-filter-form');
    await expectInsideWidget(page, 'enterprise-dynamic-table');
    await expectInsideWidget(page, 'enterprise-insight-chart');
    await expectInsideWidget(page, 'enterprise-billing-summary');
    await expectInsideWidget(page, 'enterprise-content-catalog');
  });

  test('composes every runtime contract in the mother shell', async ({ page }) => {
    await openComponentLab(page, 'Runtime gallery');
    await expect(page.getByRole('heading', { name: 'Enterprise runtime gallery' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Strategic accounts' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Operations command center' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Platform release status' })).toBeVisible();
    await expect(page.frameLocator('iframe').getByText('Claims partner portal')).toBeVisible();
    await expect(page.getByText('Power BI renderer is ready')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Runtime composition policy' })).toBeVisible();
  });

  test('renders healthcare and banking table data', async ({ page }) => {
    await openComponentLab(page, 'Healthcare');
    await expect(page.getByText('Maya Thompson')).toBeVisible();
    await expect(page.getByText('Cardiology review')).toBeVisible();
    await expectInsideWidget(page, 'enterprise-dynamic-table');

    await selectComponentLabPage(page, 'Banking');
    await expect(page.getByText('ACH-830194')).toBeVisible();
    await expect(page.getByText('$84,220.00')).toBeVisible();
    await expectInsideWidget(page, 'enterprise-dynamic-table');
  });

  test('renders hospitality and media native experiences', async ({ page }) => {
    await openComponentLab(page, 'Hotels');
    await expect(page.getByRole('heading', { name: 'Harbor Grand' })).toBeVisible();
    await expect(page.getByText('$289')).toBeVisible();

    await selectComponentLabPage(page, 'OTT & media');
    await expect(page.getByRole('heading', { name: 'After the Signal' })).toBeVisible();
    await expect(page.getByText('Signal Lost')).toBeVisible();
  });

  test('renders iframe content and the safe Power BI setup state', async ({ page }) => {
    await openComponentLab(page, 'Embed lab');
    const frame = page.frameLocator('iframe');
    await expect(frame.getByText('Claims partner portal')).toBeVisible();
    await expect(frame.getByText('CLM-820194')).toBeVisible();
    await expect(page.getByText('Power BI renderer is ready')).toBeVisible();
  });
});

test.describe('admin configuration console', () => {
  test('uses assistant commands to explain and prepare configuration', async ({ page }) => {
    await openShell(page);
    await page.getByRole('button', { name: 'Shell assistant' }).click();
    await page.getByRole('button', { name: 'Explain the shell' }).click();
    await expect(page.getByText('One page can mix Angular Webpack MFEs')).toBeVisible();

    await page.getByLabel('Assistant command').fill('edit menu Component lab');
    await page.getByRole('button', { name: 'Run command' }).click();
    await expect(page).toHaveURL(/\/menu\/admin\?mode=menu&editMenu=component-lab/);
    await expect(page.getByRole('tab', { name: 'Menus' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByLabel('Menu ID Required')).toHaveValue('component-lab');
    await expect(page.getByLabel('Navigation label Required')).toHaveValue('Component lab');
  });

  test('opens Add application with the current menu selected', async ({ page }) => {
    await openComponentLab(page, 'Enterprise UI');
    await page.getByRole('button', { name: 'Add application' }).click();

    await expect(page).toHaveURL(/\/menu\/admin\?mode=application&target=ui-patterns/);
    await expect(page.getByRole('heading', { name: 'Application registry' })).toBeVisible();
    await expect(page.getByLabel('Parent menu')).toHaveValue('ui-patterns');
  });

  test('previews each externally configured renderer', async ({ page }) => {
    await openAdmin(page);

    await page.getByRole('button', { name: 'Iframe' }).click();
    await page.getByRole('button', { name: 'Validate & preview' }).click();
    await expect(page.getByText('The selected renderer is shown in the preview.')).toBeVisible();

    await page.getByRole('button', { name: 'Web Component' }).click();
    await page.getByRole('button', { name: 'Validate & preview' }).click();
    await expect(page.getByRole('heading', { name: 'Release control' })).toBeVisible();

    await page.getByRole('button', { name: 'React mount' }).click();
    await page.getByRole('button', { name: 'Validate & preview' }).click();
    await expect(page.getByRole('heading', { name: 'Operations command center' })).toBeVisible();

    await page.getByRole('button', { name: 'Power BI' }).click();
    await page.getByRole('button', { name: 'Validate & preview' }).click();
    await expect(page.getByText('Power BI renderer is ready')).toBeVisible();

    await page.getByRole('button', { name: 'HTML', exact: true }).click();
    await page.getByRole('button', { name: 'Validate & preview' }).click();
    await expect(page.getByRole('heading', { name: 'API content' })).toBeVisible();
  });

  test('creates, edits, attaches, and deletes an HTML widget', async ({ page }) => {
    await openAdmin(page);
    await page.getByRole('button', { name: 'HTML', exact: true }).click();
    await page.getByLabel('Application ID Required').fill('e2e-html-widget');
    await page.getByLabel('Display title Required').fill('E2E notice');
    await page.getByLabel('Parent menu').selectOption('ui-patterns');
    await page.getByLabel('Trusted HTML Sanitized').fill(
      '<h2>E2E release notice</h2><p>Created through the admin console.</p>',
    );
    await page.getByRole('button', { name: 'Validate & preview' }).click();
    await expect(page.getByText('"renderer": "html"')).toBeVisible();
    await page.getByRole('button', { name: 'Publish application' }).click();

    const createdRow = page.locator('.record-row').filter({ hasText: 'e2e-html-widget' });
    await expect(createdRow).toBeVisible();
    await createdRow.getByRole('button', { name: 'Edit application' }).click();
    await page.getByLabel('Display title Required').fill('E2E notice updated');
    await page.getByRole('button', { name: 'Validate & preview' }).click();
    await page.getByRole('button', { name: 'Publish changes' }).click();
    await expect(page.locator('.record-row').filter({ hasText: 'E2E notice updated' })).toBeVisible();

    const updatedRow = page.locator('.record-row').filter({ hasText: 'e2e-html-widget' });
    await updatedRow.getByRole('button', { name: 'Disable application' }).click();
    await expect(updatedRow.getByText('disabled', { exact: true })).toBeVisible();
    await updatedRow.getByRole('button', { name: 'Enable application' }).click();
    await expect(updatedRow.getByText('published', { exact: true })).toBeVisible();
    await updatedRow.getByRole('button', { name: 'Delete application' }).click();
    await expect(page.locator('.record-row').filter({ hasText: 'e2e-html-widget' })).toHaveCount(0);
  });

  test('filters the application catalog by renderer and owner', async ({ page }) => {
    await openAdmin(page);
    await page.getByRole('button', { name: 'Webpack', exact: true }).click();
    await expect(page.locator('.record-row').filter({ hasText: 'runtime-angular-mfe' })).toBeVisible();
    await expect(page.locator('.record-row').filter({ hasText: 'runtime-react-mount' })).toHaveCount(0);

    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.getByLabel('Search applications').fill('operations');
    await expect(page.locator('.record-row').filter({ hasText: 'runtime-react-mount' })).toBeVisible();
  });

  test('creates, edits, and deletes a child menu and layout', async ({ page }) => {
    await openAdmin(page);
    await page.getByRole('tab', { name: 'Menus' }).click();
    await page.getByLabel('Menu ID Required').fill('e2e-page');
    await page.getByLabel('Navigation label Required').fill('E2E page');
    await page.getByLabel('Parent menu').selectOption('component-lab');
    await page.getByLabel('Layout columns').selectOption({ label: 'Two' });
    await page.getByLabel('Page title Required').fill('E2E composed page');
    await page.getByRole('button', { name: 'Add menu' }).click();

    const createdRow = page.locator('.record-row').filter({ hasText: '/menu/component-lab/e2e-page' });
    await expect(createdRow).toBeVisible();
    const componentLab = page.getByRole('button', { name: 'Component lab' });
    if ((await componentLab.getAttribute('aria-expanded')) !== 'true') {
      await componentLab.click();
    }
    await expect(page.getByRole('button', { name: 'E2E page' })).toBeVisible();
    await createdRow.getByRole('button', { name: 'Edit menu' }).click();
    await page.getByLabel('Navigation label Required').fill('E2E page updated');
    await page.getByRole('button', { name: 'Save changes' }).click();
    if ((await componentLab.getAttribute('aria-expanded')) !== 'true') {
      await componentLab.click();
    }
    await expect(page.getByRole('button', { name: 'E2E page updated' })).toBeVisible();

    const updatedRow = page.locator('.record-row').filter({ hasText: '/menu/component-lab/e2e-page' });
    await updatedRow.getByRole('button', { name: 'Delete menu' }).click();
    await expect(page.locator('.record-row').filter({ hasText: '/menu/component-lab/e2e-page' }))
      .toHaveCount(0);
    await expect(page.getByRole('button', { name: 'E2E page updated' })).toHaveCount(0);
  });
});

test('workspace search filters nested pages, dismisses and navigates by keyboard', async ({ page }) => {
  await openShell(page);
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Workspace pages' });
  const field = dialog.getByRole('searchbox');
  await expect(field).toBeFocused();
  await field.fill('missing page');
  await expect(dialog.getByRole('status')).toContainText('No matching pages');
  await field.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Search workspace' }).click();
  await expect(field).toHaveValue('');
  await field.fill('gallery');
  await expect(dialog.getByRole('button', { name: 'Runtime gallery' })).toBeVisible();
  await field.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/menu\/component-lab\/runtime-gallery$/);
});
