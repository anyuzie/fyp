'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import OnboardingForm from '@/src/components/features/onboardingform';
import { Box, Typography, Alert } from '@mui/material';
import { getSession } from '@/src/lib/api/auth';
import { BRAND } from '@/src/styles/brand';
import type { ChildDetailForm, OnboardingInitialData } from '@/src/lib/api/types';

function toErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  if (
    err &&
    typeof err === 'object' &&
    'message' in err &&
    typeof (err as { message: unknown }).message === 'string'
  ) {
    return (err as { message: string }).message;
  }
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

export default function OnboardingFormPage() {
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

        if (session.existingUser && !session.onboardingRequired) {
          if (session.user.role === 'admin') {
            router.replace('/admin/dashboard');
          } else {
            router.replace('/parent/surveys');
          }
          return;
        }

        if (!session.existingUser) {
          setInitialData({
            firstName: session.identity.firstName ?? '',
            lastName: session.identity.lastName ?? '',
            email: session.identity.email ?? '',
            phoneNumber: session.identity.phoneNumber ?? '',
            role: session.role,
            childDetails: [createEmptyChild()],
          });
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
        console.error('[onboarding] load failed:', err);
        setError(toErrorMessage(err));
      }
    };

    void load();
  }, [router]);

  const firstName = initialData?.firstName;

  return (
    <Box
      sx={{ minHeight: '100vh', bgcolor: BRAND.surface, display: 'flex', flexDirection: 'column' }}
    >
      {/* Top bar */}
      <Box
        sx={{
          px: { xs: 2, sm: 4 },
          py: 1.5,
          bgcolor: BRAND.bg,
          borderBottom: `1px solid ${BRAND.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Image
          src="/logo.png"
          alt="The Circular Classroom"
          width={36}
          height={36}
          style={{ objectFit: 'contain' }}
        />
        <Typography sx={{ fontWeight: 700, fontSize: 15, color: BRAND.text }}>
          The Circular Classroom
        </Typography>
      </Box>

      {/* Main content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          px: { xs: 2, sm: 4 },
          py: { xs: 4, sm: 6 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 640 }}>
          <Typography variant="h4" fontWeight={700} sx={{ color: BRAND.text, mb: 0.5 }}>
            {firstName ? `Welcome, ${firstName}!` : "Let's get you set up"}
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.muted, mb: 4 }}>
            {initialData?.role === 'admin'
              ? 'Set up your administrator profile to start using the features.'
              : 'Tell us a little about yourself so we can personalise your experience.'}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <OnboardingForm initialData={initialData ?? undefined} />
        </Box>
      </Box>
    </Box>
  );
}
