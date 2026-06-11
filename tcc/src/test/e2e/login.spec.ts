import { test } from '@playwright/test';
import { mockJson, mockSessionSequence } from './support/network';

test.describe('login page', () => {
  test('routes admins to the dashboard after a successful sign-in', async ({ page }) => {
    await mockSessionSequence(page, [
      { status: 401, body: { message: 'Unauthenticated' } },
      {
        status: 200,
        body: {
          authenticated: true,
          existingUser: true,
          onboardingRequired: false,
          user: {
            user_id: 42,
            sub: 'admin-sub',
            email: 'admin@example.com',
            first_name: 'Admin',
            last_name: 'User',
            full_name: 'Admin User',
            role: 'admin',
            status: 'active',
            user_flags: { onboarding_completed: true },
            school_id: 1,
            phone_number: null,
            number_child: null,
            child_details: null,
          },
        },
      },
    ]);

    await mockJson(page, '**/api/auth/login', { status: 200, body: {} });

    await page.goto('/login');

    await page.getByLabel('Email').fill('admin@example.com');
    await page.getByLabel('Password').fill('super-secret');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.waitForURL('**/admin/dashboard');
  });
});
