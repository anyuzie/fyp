// src/app/api/auth/confirm-signup/route.ts

import { NextResponse } from 'next/server';

const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, code } = body;

    if (!email || !code) {
      return NextResponse.json(
        { message: 'Email and confirmation code are required.' },
        { status: 400 },
      );
    }

    // -------------- DEVELOPMENT --------------
    if (process.env.USE_LOCAL_AUTH === 'true') {
      const { devStoreGet, devStoreConfirm } = await import('@/src/lib/devUserStore');
      const normalizedEmail = email.trim().toLowerCase();
      const user = devStoreGet(normalizedEmail);

      if (!user) {
        return NextResponse.json(
          { code: 'UserNotFoundException', message: 'User not found.' },
          { status: 404 },
        );
      }

      if (!code.trim()) {
        return NextResponse.json(
          { code: 'CodeMismatchException', message: 'Invalid confirmation code.' },
          { status: 400 },
        );
      }

      devStoreConfirm(normalizedEmail);
      console.log('[DEV AUTH] confirm-signup success for', normalizedEmail);
      return NextResponse.json(
        { success: true, message: 'Account confirmed. You can now log in.' },
        { status: 200 },
      );
    }
    // -------------- DEVELOPMENT --------------

    const lambdaRes = await fetch(`${API_GATEWAY_URL}/api/auth/confirm-signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: email.trim().toLowerCase(),
        code: code.trim(),
      }),
    });

    const data = await lambdaRes.json();

    if (!lambdaRes.ok || !data.success) {
      return NextResponse.json(data, { status: lambdaRes.status });
    }

    return NextResponse.json({ success: true, message: data.message }, { status: 200 });
  } catch (error) {
    console.error('Confirm Signup Proxy Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
