// src/app/bff/[...path]/route.ts
import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';

async function handleProxy(req: NextRequest, props: { params: Promise<{ path: string[] }> }) {
  console.log('Proxy hit!');
  const params = await props.params;

  // 1. Reconstruct the destination URL for Express backend
  const path = params.path.join('/');
  const backendUrl = new URL(
    `api/${path}`,
    process.env.AWS_BACKEND_URL || process.env.BACKEND_URL || 'http://localhost:5001',
  );

  // Keep any query strings
  backendUrl.search = req.nextUrl.search;

  // 2. Safely extract the token from the HttpOnly cookie
  const cookieStore = await cookies();
  const token = cookieStore.get('idToken')?.value;

  // 3. Prepare the headers
  const headers = new Headers(req.headers);
  headers.delete('host'); // Prevent backend host mismatch errors

  // Inject the Bearer token
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // 4. Forward the body (for POST, PUT, PATCH requests)
  let body = null;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = await req.arrayBuffer();
  }

  try {
    // 5. Fire the request to the Express backend
    const response = await fetch(backendUrl.toString(), {
      method: req.method,
      headers,
      body,
      // Pass the response back exactly as is
      redirect: 'manual',
    });

    // 6. Return the Express response directly to the React frontend
    const responseBody = await response.arrayBuffer();
    const responseHeaders = new Headers(response.headers);

    responseHeaders.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    responseHeaders.set('Pragma', 'no-cache');
    responseHeaders.set('Expires', '0');

    return new Response(responseBody, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error('Proxy Error:', error);
    return new Response(JSON.stringify({ error: 'Internal Server Proxy Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// Export the handler for all standard HTTP methods
export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
