// src/app/api/auth/login/route.ts
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL;

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = (body.email ?? '').trim().toLowerCase();
    const password = body.password ?? '';

    if (!email || !password) {
      return NextResponse.json(
        { code: 'InvalidParameterException', message: 'Email and password are required.' },
        { status: 400 },
      );
    }

    // -------------- DEVELOPMENT --------------
    if (process.env.USE_LOCAL_AUTH === 'true') {
      const { devStoreGet } = await import('@/src/lib/devUserStore');
      const { makeSession, makeMockTokens } = await import('@/src/lib/mockAuth');

      const user = devStoreGet(email);

      if (!user || user.password !== password) {
        return NextResponse.json(
          { code: 'NotAuthorizedException', message: 'Incorrect username or password.' },
          { status: 401 },
        );
      }

      if (user.status === 'unconfirmed') {
        return NextResponse.json(
          { code: 'UserNotConfirmedException', message: 'User is not confirmed.' },
          { status: 403 },
        );
      }

      const session = makeSession({
        sub: user.sub,
        email: user.email,
        firstname: user.firstname,
        lastname: user.lastname,
        role: user.role,
        status: 'active',
      });
      const { accessToken, idToken, refreshToken, expiresIn } = makeMockTokens(session);
      const maxAge = expiresIn || 3600;

      const cookieStore = await cookies();
      const devCookieOptions = {
        httpOnly: true,
        secure: false,
        sameSite: 'lax' as const,
        path: '/',
      };
      cookieStore.set('accessToken', accessToken, { ...devCookieOptions, maxAge });
      cookieStore.set('idToken', idToken, { ...devCookieOptions, maxAge });
      cookieStore.set('refreshToken', refreshToken, {
        ...devCookieOptions,
        maxAge: 30 * 24 * 60 * 60,
      });

      console.log('[DEV AUTH] login success for', email);
      return NextResponse.json({ success: true }, { status: 200 });
    }
    // -------------- DEVELOPMENT --------------

    // call the lambda
    const lambdaRes = await fetch(`${API_GATEWAY_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: email, password }),
    });

    const data = await lambdaRes.json();

    if (!lambdaRes.ok || !data.success) {
      return NextResponse.json(data, { status: lambdaRes.status });
    }

    // extract tokens
    const { accessToken, idToken, refreshToken, expiresIn } = data.tokens;
    const maxAge = expiresIn || 3600;

    // set secure cookies
    const cookieStore = await cookies();
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };

    cookieStore.set('accessToken', accessToken, { ...cookieOptions, maxAge });
    cookieStore.set('idToken', idToken, { ...cookieOptions, maxAge });

    if (refreshToken) {
      cookieStore.set('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 30 * 24 * 60 * 60,
      });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Login Proxy Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

//   // Don't leak which part is wrong
//   if (!user || user.password !== password) {
//     return NextResponse.json(
//       { code: 'NotAuthorizedException', message: 'Incorrect username or password.' },
//       { status: 401 },
//     );
//   }

//   if (user.status === 'deactivated') {
//     return NextResponse.json(
//       { code: 'UserNotConfirmedException', message: 'Your account has been deactivated.' },
//       { status: 403 },
//     );
//   }

//   const session = makeSession(user);
//   const tokens = makeMockTokens(session);

//   const res = NextResponse.json(
//     {
//       ...tokens,
//       user: {
//         sub: session.sub,
//         email: session.email,
//         role: session.role,
//         status: session.status,
//       },
//     },
//     { status: 200 },
//   );

//   // Store session in cookie (mock)
//   res.cookies.set(SESSION_COOKIE_NAME, encodeSession(session), {
//     httpOnly: true,
//     sameSite: 'lax',
//     secure: process.env.NODE_ENV === 'production',
//     path: '/',
//   });

//   return res;
// }
