'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function ClientSessionGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await fetch('/bff/auth/me');
        if (!res.ok) {
          // If the session is dead (e.g., after logout), bounce to login
          router.replace('/login');
        }
      } catch {
        router.replace('/login');
      }
    };

    // Verify on every client-side navigation change
    verify();

    // Also verify if the user switches back to this tab
    window.addEventListener('focus', verify);
    return () => window.removeEventListener('focus', verify);
  }, [pathname, router]);

  return <>{children}</>;
}
