import { NextRequest, NextResponse } from 'next/server';

const backendUrl = () =>
  process.env.AWS_BACKEND_URL || process.env.BACKEND_URL || 'http://localhost:5001';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const authHeader = req.headers.get('authorization');
    const cookieHeader = req.headers.get('cookie');
    const res = await fetch(`${backendUrl()}/api/ai/suggestions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {}),
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    console.error('[/api/ai/suggestions proxy error]', err);
    return NextResponse.json({ error: 'Failed to reach backend' }, { status: 502 });
  }
}
