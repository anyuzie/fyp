'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import OnboardingForm from '@/src/components/features/onboardingform';
import { Box, Typography, Alert } from '@mui/material';
import { getSession } from '@/src/lib/api/auth';
import { BRAND } from '@/src/styles/brand';
import type { ChildDetailForm, OnboardingInitialData } from '@/src/lib/api/types';

function toErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'Unable to load your profile.';
}

function createEmptyChild(): ChildDetailForm {
  return {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `child_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    school: '',
    year: '',
  };
}

export default function ProfilePage() {
  const router = useRouter();

  const [initialData, setInitialData] = React.useState<OnboardingInitialData | null>(null);
  const [error, setError] = React.useState<string>('');

  React.useEffect(() => {
    const load = async () => {
      try {
        setError('');
        const session = await getSession();

        if (!session) {
          router.replace('/login');
          return;
        }

        if (!session.existingUser) {
          router.replace('/onboarding');
          return;
        }

        const mappedChildren: ChildDetailForm[] =
          session.user.child_details?.map((c, index) => ({
            id:
              typeof c.id === 'string' && c.id
                ? c.id
                : `child_${index}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            school: c.school != null ? String(c.school) : '',
            year: c.year != null ? String(c.year) : '',
          })) ?? [];

        setInitialData({
          firstName: session.user.first_name ?? '',
          lastName: session.user.last_name ?? '',
          email: session.user.email ?? '',
          phoneNumber: session.user.phone_number ?? '',
          role: session.user.role,
          childDetails: mappedChildren.length ? mappedChildren : [createEmptyChild()],
        });
      } catch (err: unknown) {
        console.error('[profile] load failed:', err);
        setError(toErrorMessage(err));
      }
    };

    void load();
  }, [router]);

  return (
    <Box sx={{ px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 4 }, maxWidth: 700, mx: 'auto' }}>
      <Typography variant="h5" fontWeight={700} sx={{ color: BRAND.text, mb: 0.5 }}>
        Edit Profile
      </Typography>
      <Typography variant="body2" sx={{ color: BRAND.muted, mb: 3 }}>
        Update your personal details below.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <OnboardingForm initialData={initialData ?? undefined} onSuccess={() => {}} />
    </Box>
  );
}
