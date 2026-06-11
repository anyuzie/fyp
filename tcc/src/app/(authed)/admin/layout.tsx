import * as React from 'react';
import { Box } from '@mui/material';
import { redirect } from 'next/navigation';
import ClientSessionGuard from '@/src/components/ClientSessionGuard';
import { meServer } from '@/src/lib/api/auth.server';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await meServer();

  if (!user) redirect('/login');
  if (user.status === 'deactivated') redirect('/unauthorized');
  if (user.role !== 'admin') redirect('/unauthorized');
  return (
    <ClientSessionGuard>
      <Box sx={{ flex: 1, display: 'flex', backgroundColor: '#f9fafb' }}>
        <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </ClientSessionGuard>
  );
}
