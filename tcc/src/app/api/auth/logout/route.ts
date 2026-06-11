// src/app/api/auth/logout/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL;

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;

    if (refreshToken) {
      fetch(`${API_GATEWAY_URL}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      }).catch((err) => console.error('Failed to revoke token on backend:', err));
    }

    cookieStore.delete('accessToken');
    cookieStore.delete('idToken');
    cookieStore.delete('refreshToken');

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error('Logout Proxy Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
