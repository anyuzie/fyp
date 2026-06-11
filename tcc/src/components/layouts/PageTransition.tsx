'use client';

import { usePathname } from 'next/navigation';

/** Re-mounts children on every route change so FadeIn blocks re-animate. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div key={pathname}>{children}</div>;
}
