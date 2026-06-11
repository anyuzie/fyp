// src/app/(authed)/layout.tsx
import * as React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/src/components/layouts/sidebar';
import { Topbar } from '@/src/components/layouts/Topbar';
import { PageTransition } from '@/src/components/layouts/PageTransition';

export default async function AuthedLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('idToken')?.value;

  if (!token) {
    redirect('/login');
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar />
        <main style={{ flex: 1, minWidth: 0 }}>
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
