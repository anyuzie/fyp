import { expect, test, type Page } from '@playwright/test';
import { mockJson } from './support/network';

async function seedParentSession(page: Page, email: string) {
  await page.context().addCookies([
    {
      name: 'idToken',
      value: 'playwright-parent-token',
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
    {
      name: 'accessToken',
      value: 'playwright-parent-token',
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

test.describe('signup flow', () => {
  test('signs up, verifies email, returns to login, and signs in as default parent', async ({
    page,
  }) => {
    const email = 'newparent@example.com';
    const password = 'StrongPass123!';
    const verificationCode = '123456';

    let loggedIn = false;

    const sessionBody = {
      authenticated: true,
      existingUser: true,
      onboardingRequired: false,
      user: {
        user_id: 99,
        sub: 'parent-sub',
        email,
        first_name: 'New',
        last_name: 'Parent',
        full_name: 'New Parent',
        role: 'parent',
        status: 'active',
        user_flags: { onboarding_completed: true },
        school_id: null,
        phone_number: '+6591234567',
        number_child: 0,
        child_details: [],
      },
    };

    await page.route('**/bff/auth/session', async (route) => {
      await route.fulfill({
        status: loggedIn ? 200 : 401,
        contentType: 'application/json',
        body: JSON.stringify(loggedIn ? sessionBody : { message: 'Unauthenticated' }),
      });
    });

    await page.route('**/bff/auth/me', async (route) => {
      await route.fulfill({
        status: loggedIn ? 200 : 401,
        contentType: 'application/json',
        body: JSON.stringify(
          loggedIn
            ? {
                user: {
                  sub: 'parent-sub',
                  email,
                  firstname: 'New',
                  lastname: 'Parent',
                  role: 'parent',
                  status: 'active',
                  school_id: null,
                },
              }
            : { message: 'Unauthenticated' },
        ),
      });
    });

    await page.route('**/api/auth/login', async (route) => {
      loggedIn = true;
      await seedParentSession(page, email);

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Login successful' }),
      });
    });

    await mockJson(page, '**/api/auth/signup', {
      status: 200,
      body: {
        message: 'Signup successful. Verification code sent.',
        email,
      },
    });

    await mockJson(page, '**/api/auth/confirm-signup', {
      status: 200,
      body: {
        message: 'Email verified successfully.',
      },
    });

    await page.goto('/login');

    await page.getByRole('link', { name: /sign up/i }).click();
    await page.waitForURL('**/signup');

    await page.getByLabel('First Name').fill('New');
    await page.getByLabel('Last Name').fill('Parent');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Phone Number').fill('+6591234567');
    await page.getByLabel('Password').first().fill(password);
    await page.getByLabel('Confirm Password').fill(password);

    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByText(/check your inbox/i)).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();

    await page.getByLabel('Verification Code').fill(verificationCode);
    await page.getByRole('button', { name: /verify email/i }).click();

    await expect(page.getByText(/you're all set!/i)).toBeVisible();
    await expect(
      page.getByText(/your account has been verified\. log in to get started\./i),
    ).toBeVisible();

    await page.getByRole('button', { name: /go to login/i }).click();
    await page.waitForURL('**/login');

    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: /sign in/i }).click();

    await page.waitForURL('**/parent/**');

    const topbar = page.locator('header');
    await topbar.getByRole('button').last().click();

    await expect(page.getByText(/^parent$/i)).toBeVisible();
  });
});
