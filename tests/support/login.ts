import { expect, type Page } from '@playwright/test';

export interface LoginOptions {
  seed?: number;
  email?: string;
  password?: string;
  interaction?: 'click' | 'tap';
}

/** Sign in to a fresh demo profile using click (desktop) or tap (mobile). */
export async function login(page: Page, options: LoginOptions = {}): Promise<void> {
  const {
    seed,
    email = 'ada@example.com',
    password = 'pw',
    interaction = 'click',
  } = options;
  const url = seed === undefined ? '/' : `/?seed=${seed}`;
  await page.goto(url);
  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill(password);
  const submit = page.getByTestId('login-submit');
  if (interaction === 'tap') {
    await submit.tap();
  } else {
    await submit.click();
  }
  await expect(page.getByTestId('trading-shell')).toBeVisible();
}
