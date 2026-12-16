import { expect, test } from '@playwright/test';
import {
  expectAccessibleContrast,
  expectNoAxeViolations,
  expectTradingShellA11yInvariants,
} from '../support/a11y.js';
import { login } from '../support/login.js';

// R-1 / R-4 / Q-2(a): desktop WCAG 2.0/2.1/2.2 A & AA accessibility gate
// across login, open-position, and closed-history states.

test('login, open-position, and closed-history states pass axe-core and contrast checks on desktop', async ({
  page,
}) => {
  await page.goto('/?seed=2026');
  await expect(page.getByTestId('login-form')).toBeVisible();
  await expectNoAxeViolations(page, 'desktop login');

  await login(page, { seed: 2026 });
  await expectTradingShellA11yInvariants(page);

  await page.getByTestId('order-volume').fill('0.10');
  await page.getByTestId('order-buy').click();

  const position = page.locator('[data-testid^="position-"][data-trade-id]').first();
  await expect(position).toBeVisible();
  const tradeId = (await position.getAttribute('data-trade-id')) ?? '';
  expect(tradeId).not.toBe('');

  const closeBtn = page.getByTestId(`position-close-${tradeId}`);
  await expectAccessibleContrast(closeBtn, 4.5);
  await expectNoAxeViolations(page, 'desktop open position');

  await closeBtn.click();
  await expect(page.locator(`[data-testid^="history-"][data-trade-id="${tradeId}"]`)).toBeVisible();
  await expectNoAxeViolations(page, 'desktop closed history');
});
