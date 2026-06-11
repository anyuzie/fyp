// src/app/api/auth/signup/route.ts

import { NextResponse } from 'next/server';

const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password, confirmPassword, firstName, lastName, phoneNumber } = body;

    if (!email || !password || !confirmPassword || !firstName || !lastName || !phoneNumber) {
      return NextResponse.json({ message: 'All fields are required.' }, { status: 400 });
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`;

    // -------------- DEVELOPMENT --------------
    if (process.env.USE_LOCAL_AUTH === 'true') {
      const { devStoreHas, devStoreCreate } = await import('@/src/lib/devUserStore');
      const normalizedEmail = email.trim().toLowerCase();

      if (devStoreHas(normalizedEmail)) {
        return NextResponse.json(
          {
            code: 'UsernameExistsException',
            message: 'An account with this email already exists.',
          },
          { status: 409 },
        );
      }

      if (password !== confirmPassword) {
        return NextResponse.json(
          { code: 'InvalidPasswordException', message: 'Passwords do not match.' },
          { status: 400 },
        );
      }

      devStoreCreate({
        email: normalizedEmail,
        password,
        firstname: firstName.trim(),
        lastname: lastName.trim(),
        role: 'parent',
        phoneNumber: phoneNumber.trim(),
      });

      console.log('[DEV AUTH] signup success for', normalizedEmail);
      return NextResponse.json(
        { success: true, message: 'Account created. Enter any confirmation code.' },
        { status: 200 },
      );
    }
    // -------------- DEVELOPMENT --------------

    const lambdaRes = await fetch(`${API_GATEWAY_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emailAddress: email.trim().toLowerCase(),
        password,
        confirmPassword,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        fullName,
        phoneNumber: phoneNumber.trim(),
      }),
    });

    const data = await lambdaRes.json();

    if (!lambdaRes.ok || !data.success) {
      return NextResponse.json(data, { status: lambdaRes.status });
    }

    return NextResponse.json({ success: true, message: data.message }, { status: 200 });
  } catch (error) {
    console.error('Signup Proxy Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
