import { test, expect, type Locator, type Page } from '@playwright/test';

const TARGET_SCHOOL_NAME = 'ADMIRALTY PRIMARY SCHOOL';
const TARGET_SCHOOL_LABEL = 'Admiralty Primary School';

async function seedSession(page: Page, role: 'admin' | 'parent' | 'parent2') {
  const token =
    role === 'admin'
      ? 'playwright-admin-token'
      : role === 'parent'
        ? 'playwright-parent-token'
        : 'playwright-parent2-token';

  const email =
    role === 'admin'
      ? 'admin@test.com'
      : role === 'parent'
        ? 'parent@test.com'
        : 'parent2@test.com';

  await page.context().addCookies([
    {
      name: 'idToken',
      value: token,
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
    {
      name: 'accessToken',
      value: token,
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
    {
      name: 'mock_auth_email',
      value: email,
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
}

async function loginAs(page: Page, role: 'admin' | 'parent' | 'parent2') {
  await seedSession(page, role);
  await page.goto(role === 'admin' ? '/admin/survey-toolkit/survey-creation' : '/parent/surveys');
}

async function logout(page: Page) {
  const topbar = page.locator('header');
  await topbar.getByRole('button').last().click();

  await page.getByRole('menuitem', { name: /^log out$/i }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/are you sure you want to log out\?/i)).toBeVisible();

  await dialog.getByRole('button', { name: /^log out$/i }).click();
  await page.waitForURL(/\/login/);
}

async function clickBottomNext(page: Page) {
  await page.getByRole('button', { name: /^next$/i }).click();
}

async function firstVisible(locators: Locator[]): Promise<Locator> {
  for (const locator of locators) {
    if (
      await locator
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      return locator.first();
    }
  }
  throw new Error('No expected locator was visible.');
}

test('admin creates directed survey, matching parent sees it, non-matching parent does not', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  const surveyTitle = `E2E Directed Survey ${Date.now()}`;
  const surveyDescription = 'Directed survey for recipient school test';

  // Admin creates survey
  await loginAs(page, 'admin');
  await expect(page.getByLabel(/^survey title$/i)).toBeVisible();

  await page.getByLabel(/^survey title$/i).fill(surveyTitle);
  await page
    .getByLabel(/description/i)
    .first()
    .fill(surveyDescription);

  const directedToggle = await firstVisible([
    page.getByRole('checkbox', { name: /open survey|directed survey/i }),
    page.locator('input[type="checkbox"]').first(),
  ]);
  await directedToggle.check();
  await expect(directedToggle).toBeChecked();

  const recipientField = await firstVisible([
    page.getByRole('combobox', { name: /recipients/i }),
    page.getByLabel(/recipients/i),
  ]);
  await recipientField.click();
  await recipientField.fill(TARGET_SCHOOL_NAME);
  await page.getByRole('option', { name: new RegExp(TARGET_SCHOOL_LABEL, 'i') }).click();

  await clickBottomNext(page);

  await page.getByRole('button', { name: /add a new question/i }).click();
  await page.getByRole('textbox', { name: /^question 1$/i }).fill('Tell us something');

  await clickBottomNext(page);

  await expect(page.getByText(/live preview/i)).toBeVisible();
  await clickBottomNext(page);

  await expect(page.getByText(/survey summary/i)).toBeVisible();
  await page.getByRole('button', { name: /^publish$/i }).click();

  await expect(page.getByText(/survey is now open/i)).toBeVisible();
  await page.getByRole('button', { name: /^done$/i }).click();

  await page.waitForURL(/\/admin\/survey-toolkit\/surveys/);
  await expect(page.getByText(surveyTitle, { exact: true })).toBeVisible();

  // Matching parent sees survey
  await logout(page);
  await context.clearCookies();

  await loginAs(page, 'parent');
  await page
    .getByText(/loading surveys/i)
    .waitFor({ state: 'detached' })
    .catch(() => {});
  await expect(page.getByText(surveyTitle, { exact: true })).toBeVisible();

  // Non-matching parent does not see survey
  await logout(page);
  await context.clearCookies();

  await loginAs(page, 'parent2');
  await page
    .getByText(/loading surveys/i)
    .waitFor({ state: 'detached' })
    .catch(() => {});
  await expect(page.getByText(surveyTitle, { exact: true })).toHaveCount(0);

  await context.close();
});
