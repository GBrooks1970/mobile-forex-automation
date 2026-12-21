import { expect, test } from '@playwright/test';
import {
  expectAccessibleContrast,
  expectNoAxeViolations,
  expectTradingShellA11yInvariants,
} from '../../support/a11y.js';
import { login } from '../../support/login.js';

// R-1 / R-4 / Q-2(a): mobile WCAG 2.0/2.1/2.2 A & AA accessibility gate across
// login, open-position, and closed-history states on Pixel 7 (Chromium) and
// iPhone 14 (WebKit).

test('login, open-position, and closed-history states pass axe-core and contrast checks on mobile', async ({
  page,
}) => {
  await page.goto('/?seed=2026');
  await expect(page.getByTestId('login-form')).toBeVisible();
  await expectNoAxeViolations(page, 'mobile login');

  await login(page, { seed: 2026, interaction: 'tap' });
  await expectTradingShellA11yInvariants(page);

  await page.getByTestId('order-volume').fill('0.10');
  await page.getByTestId('order-buy').tap();

  const position = page.locator('[data-testid^="position-"][data-trade-id]').first();
  await expect(position).toBeVisible();
  const tradeId = (await position.getAttribute('data-trade-id')) ?? '';
  expect(tradeId).not.toBe('');

  const closeBtn = page.getByTestId(`position-close-${tradeId}`);
  await expectAccessibleContrast(closeBtn, 4.5);
  await expectNoAxeViolations(page, 'mobile open position');

  await closeBtn.tap();
  await expect(page.locator(`[data-testid^="history-"][data-trade-id="${tradeId}"]`)).toBeVisible();
  await expectNoAxeViolations(page, 'mobile closed history');
});
