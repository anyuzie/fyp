// src/components/onboardingform.tsx
'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  TextField,
  Box,
  Grid,
  Typography,
  Snackbar,
  Alert,
  Paper,
  Button,
  Stack,
  Divider,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ChildDetail from './ChildDetails';
import PhoneNumber from '../shared/PhoneNumber';
import { getSchools } from '@/src/lib/api/schools';
import type { School, OnboardingInitialData, ChildDetailForm } from '@/src/lib/api/types';
import { completeOnboarding, OnboardingPayload } from '@/src/lib/api/onboarding';
import { getSession } from '@/src/lib/api/auth';
import { BRAND } from '@/src/styles/brand';

type OnboardingFormProps = {
  initialData?: OnboardingInitialData;
  onSuccess?: () => void;
};

const validatePhoneNumber = (value: string) => {
  const valueWithoutSpaces = value.replace(/\s/g, '');
  return /^\+?[0-9]{6,15}$/.test(valueWithoutSpaces);
};

function toErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Unable to save. Please try again.';
}

function createChildDetail(): ChildDetailForm {
  return {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `child_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    school: '',
    year: '',
  };
}

const filledFieldSx = {
  '& .MuiFilledInput-root': {
    borderRadius: 2,
    bgcolor: 'rgba(0,0,0,0.04)',
  },
};

const changedFieldSx = {
  '& .MuiFilledInput-root': {
    borderRadius: 2,
    bgcolor: 'rgba(61, 148, 96, 0.06)',
    outline: `2px solid ${BRAND.green}`,
    outlineOffset: '-1px',
  },
};

export default function OnboardingForm({ initialData, onSuccess }: OnboardingFormProps) {
  const router = useRouter();

  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phoneNumber, setPhoneNumber] = React.useState('');
  const [role, setRole] = React.useState<'admin' | 'parent'>('parent');
  const [childDetails, setChildDetails] = React.useState<ChildDetailForm[]>([createChildDetail()]);
  const [phoneError, setPhoneError] = React.useState('');
  const [submitError, setSubmitError] = React.useState('');
  const [successMessage, setSuccessMessage] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [schools, setSchools] = React.useState<School[]>([]);

  type FieldSnapshot = {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    children: Array<{ school: string; year: string }>;
  };
  const snapshotRef = React.useRef<FieldSnapshot | null>(null);

  const snapChildren = (children: ChildDetailForm[]) =>
    children.map((c) => ({ school: String(c.school ?? ''), year: String(c.year ?? '') }));

  useEffect(() => {
    if (!initialData) return;

    const mappedChildren = initialData.childDetails?.length
      ? initialData.childDetails.map((child) => ({
          id: child.id || createChildDetail().id,
          school: child.school ?? '',
          year: child.year ?? '',
        }))
      : undefined;

    setFirstName(initialData.firstName || '');
    setLastName(initialData.lastName || '');
    setEmail(initialData.email || '');
    setPhoneNumber(initialData.phoneNumber || '');
    setRole(initialData.role || 'parent');
    if (mappedChildren) setChildDetails(mappedChildren);

    snapshotRef.current = {
      firstName: initialData.firstName || '',
      lastName: initialData.lastName || '',
      phoneNumber: initialData.phoneNumber || '',
      children: snapChildren(mappedChildren ?? []),
    };
  }, [initialData]);

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const data = await getSchools();
        setSchools(data);
      } catch (err) {
        console.error('Failed to load schools:', err);
        setSubmitError('Failed to load schools.');
      }
    };

    fetchSchools();
  }, []);

  const isProfileMode = Boolean(onSuccess);
  const snap = snapshotRef.current;

  const firstNameChanged = isProfileMode && snap !== null && firstName !== snap.firstName;
  const lastNameChanged = isProfileMode && snap !== null && lastName !== snap.lastName;
  const phoneChanged = isProfileMode && snap !== null && phoneNumber !== snap.phoneNumber;
  const childrenChanged =
    isProfileMode &&
    snap !== null &&
    JSON.stringify(snapChildren(childDetails)) !== JSON.stringify(snap.children);

  const hasChanges = firstNameChanged || lastNameChanged || phoneChanged || childrenChanged;

  const firstNameMissing = isProfileMode && !firstName.trim();
  const lastNameMissing = isProfileMode && !lastName.trim();

  const updateChildDetail = (index: number, detail: ChildDetailForm) => {
    setChildDetails((prev) => {
      const updated = [...prev];
      updated[index] = detail;
      return updated;
    });
  };

  const handleAddChild = () => {
    setChildDetails((prev) => [...prev, createChildDetail()]);
  };

  const handleDeleteChild = (index: number) => {
    setChildDetails((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setPhoneError('');
    setIsSubmitting(true);

    try {
      if (!firstName.trim() || !lastName.trim()) {
        throw new Error('Please fill in required fields.');
      }

      if (phoneNumber && !validatePhoneNumber(phoneNumber)) {
        setPhoneError('Enter a valid phone number');
        setIsSubmitting(false);
        return;
      }

      if (role === 'parent') {
        const missingSchools = childDetails
          .map((c, idx) => (!c.school ? `Child ${idx + 1}` : null))
          .filter((x): x is string => x !== null);

        if (missingSchools.length) {
          throw new Error(`Please select a school for: ${missingSchools.join(', ')}`);
        }
      }

      const payload: OnboardingPayload = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        full_name: `${firstName} ${lastName}`.trim(),
        phone_number: phoneNumber.trim() || undefined,
        ...(role === 'parent'
          ? {
              number_child: childDetails.length,
              child_details: childDetails.map((c) => ({
                id: c.id,
                school: Number(c.school),
                ...(c.year !== '' && c.year !== undefined && c.year !== null
                  ? { year: String(c.year).trim() }
                  : {}),
              })),
            }
          : {
              number_child: 0,
              child_details: [],
            }),
      };

      await completeOnboarding(payload);

      setSuccessMessage('Profile updated successfully!');

      if (onSuccess) {
        snapshotRef.current = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phoneNumber: phoneNumber.trim(),
          children: snapChildren(childDetails),
        };
        onSuccess();
        return;
      }

      const session = await getSession();

      if (session.existingUser && !session.onboardingRequired) {
        if (session.user.role === 'admin') {
          router.replace('/admin/dashboard');
        } else {
          router.replace('/parent/surveys');
        }
        return;
      }

      throw new Error('Onboarding completed but session state was not updated.');
    } catch (err: unknown) {
      console.error(err);
      setSubmitError(toErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
    >
      {/* Personal Information */}
      <Paper
        elevation={0}
        sx={{
          border: `1px solid ${BRAND.border}`,
          borderRadius: 3,
          p: { xs: 2.5, sm: 3 },
        }}
      >
        <Typography variant="subtitle1" fontWeight={700} sx={{ color: BRAND.text, mb: 2.5 }}>
          Personal Information
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              variant="filled"
              InputProps={{ disableUnderline: true }}
              error={firstNameMissing}
              helperText={firstNameMissing ? 'First name is required' : undefined}
              sx={firstNameChanged ? changedFieldSx : filledFieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              variant="filled"
              InputProps={{ disableUnderline: true }}
              error={lastNameMissing}
              helperText={lastNameMissing ? 'Last name is required' : undefined}
              sx={lastNameChanged ? changedFieldSx : filledFieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label="Email"
              value={email}
              disabled
              type="email"
              variant="filled"
              InputProps={{ disableUnderline: true }}
              sx={filledFieldSx}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <PhoneNumber
              value={phoneNumber}
              onChange={(newValue) => {
                setPhoneNumber(newValue);
                if (newValue && !validatePhoneNumber(newValue)) setPhoneError('Invalid format');
                else setPhoneError('');
              }}
              error={!!phoneError}
              helperText={phoneError}
              label="Phone Number"
              sx={
                phoneChanged
                  ? {
                      '& .MuiOutlinedInput-root': {
                        bgcolor: 'rgba(61, 148, 96, 0.06)',
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: BRAND.green,
                        borderWidth: 2,
                      },
                    }
                  : undefined
              }
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Children Section */}
      {role === 'parent' && (
        <Paper
          elevation={0}
          sx={{
            border: childrenChanged ? `2px solid ${BRAND.green}` : `1px solid ${BRAND.border}`,
            bgcolor: childrenChanged ? 'rgba(61, 148, 96, 0.03)' : undefined,
            borderRadius: 3,
            p: { xs: 2.5, sm: 3 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 2.5,
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="subtitle1" fontWeight={700} sx={{ color: BRAND.text }}>
                Children
              </Typography>
              <Typography variant="body2" sx={{ color: BRAND.muted }}>
                Add each child attending school.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<AddRoundedIcon />}
              onClick={handleAddChild}
              sx={{
                flexShrink: 0,
                borderRadius: 1.5,
                borderColor: BRAND.border,
                color: BRAND.text,
                fontSize: 13,
                textTransform: 'none',
                '&:hover': { borderColor: BRAND.green, color: BRAND.green, bgcolor: 'transparent' },
              }}
            >
              Add Child
            </Button>
          </Box>

          <Stack spacing={0}>
            {childDetails.map((detail, index) => (
              <React.Fragment key={detail.id}>
                {index > 0 && <Divider sx={{ borderColor: BRAND.border, my: 2 }} />}
                <ChildDetail
                  index={index}
                  childDetail={detail}
                  onUpdate={updateChildDetail}
                  onDelete={handleDeleteChild}
                  schools={schools}
                />
              </React.Fragment>
            ))}
          </Stack>
        </Paper>
      )}

      {submitError && <Alert severity="error">{submitError}</Alert>}

      <Button
        type="submit"
        fullWidth
        variant="contained"
        disableElevation
        disabled={
          isSubmitting || (isProfileMode && (!hasChanges || firstNameMissing || lastNameMissing))
        }
        sx={{
          py: 1.25,
          borderRadius: 1.5,
          bgcolor: '#3d9460',
          color: 'white',
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: 0.3,
          textTransform: 'none',
          '&:hover': { bgcolor: '#2e7a4e' },
        }}
      >
        {isSubmitting ? 'Saving…' : onSuccess ? 'Save Changes' : 'Save & Continue'}
      </Button>

      <Snackbar
        open={!!successMessage}
        autoHideDuration={3000}
        onClose={() => setSuccessMessage('')}
      >
        <Alert severity="success">{successMessage}</Alert>
      </Snackbar>
    </Box>
  );
}
