'use client';

import * as React from 'react';
import { me, type AuthUser } from '@/src/lib/api/auth';

export function useCurrentUser(): {
  user: AuthUser | null;
  loading: boolean;
  error: unknown | null;
} {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<unknown | null>(null);

  React.useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const u = await me();
        if (alive) setUser(u);
      } catch (e) {
        if (alive) {
          setUser(null);
          setError(e);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return { user, loading, error };
}
