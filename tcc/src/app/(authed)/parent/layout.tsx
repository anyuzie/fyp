import * as React from 'react';
import { redirect } from 'next/navigation';
import ClientSessionGuard from '@/src/components/ClientSessionGuard';
import { meServer } from '@/src/lib/api/auth.server';

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  const user = await meServer();

  if (!user) redirect('/login');
  if (user.status === 'deactivated') redirect('/unauthorized');
  if (user.role !== 'parent') redirect('/unauthorized');

  return <ClientSessionGuard>{children}</ClientSessionGuard>;
}
