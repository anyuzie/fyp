'use client';

import * as React from 'react';
import {
  Alert,
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Link,
} from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { login, getSession } from '@/src/lib/api/auth';

type LoginValues = { email: string; password: string };
type LoginErrors = Partial<Record<keyof LoginValues, string>>;

function validate(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());

  if (!values.email.trim()) errors.email = 'Email is required';
  else if (!emailOk) errors.email = 'Enter a valid email';

  if (!values.password) errors.password = 'Password is required';

  return errors;
}

export default function LoginCard() {
  const router = useRouter();

  const [values, setValues] = React.useState<LoginValues>({ email: '', password: '' });
  const [errors, setErrors] = React.useState<LoginErrors>({});
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [checkingSession, setCheckingSession] = React.useState(true);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const routeFromSession = React.useCallback(async () => {
    const session = await getSession();

    if (!session.existingUser || session.onboardingRequired) {
      router.replace('/onboarding');
      return;
    }

    switch (session.user.role) {
      case 'admin':
        router.replace('/admin/dashboard');
        return;
      case 'parent':
        router.replace('/parent/surveys');
        return;
      default:
        router.replace('/');
    }
  }, [router]);

  React.useEffect(() => {
    async function checkExistingSession() {
      try {
        await routeFromSession();
      } catch {
        // not logged in
      } finally {
        setCheckingSession(false);
      }
    }

    checkExistingSession();
  }, [routeFromSession]);

  const onChange = (key: keyof LoginValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (serverError) setServerError(null);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setServerError(null);

    try {
      await login(values.email, values.password);
      await routeFromSession();
    } catch (err: unknown) {
      console.error('Login Error:', err);
      const message = err instanceof Error ? err.message : 'Invalid email or password.';
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return null;
  }

  return (
    <Paper
      elevation={0}
      className="animate-scale-in"
      sx={{
        width: '100%',
        maxWidth: 520,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 18px 50px rgba(0,0,0,0.10)',
        overflow: 'hidden',
        p: 0,
      }}
    >
      {/* Animated gradient accent bar */}
      <Box className="gradient-accent" />

      <Box sx={{ p: { xs: 3, sm: 4 } }}>
        <Box
          sx={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Typography variant="overline" sx={{ letterSpacing: 1.2, color: 'text.secondary' }}>
            WELCOME TO
          </Typography>
          <Box
            sx={{
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'scale(1.05) rotate(-1deg)' },
            }}
          >
            <Image
              src="/logo.png"
              alt="The Circular Classroom"
              width={150}
              height={150}
              style={{ width: '150px', height: '150px', objectFit: 'contain' }}
            />
          </Box>
        </Box>

        {serverError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {serverError}
          </Alert>
        )}
        <Box component="form" onSubmit={onSubmit} noValidate>
          <TextField
            fullWidth
            label="Email"
            margin="normal"
            value={values.email}
            onChange={onChange('email')}
            error={Boolean(errors.email)}
            helperText={errors.email}
            variant="filled"
            InputProps={{ disableUnderline: true }}
            sx={{
              '& .MuiFilledInput-root': {
                borderRadius: 2,
                bgcolor: 'rgba(0,0,0,0.04)',
              },
            }}
          />

          <TextField
            fullWidth
            label="Password"
            margin="normal"
            type={showPassword ? 'text' : 'password'}
            value={values.password}
            onChange={onChange('password')}
            error={Boolean(errors.password)}
            helperText={errors.password}
            variant="filled"
            InputProps={{
              disableUnderline: true,
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword((s) => !s)} edge="end">
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiFilledInput-root': {
                borderRadius: 2,
                bgcolor: 'rgba(0,0,0,0.04)',
              },
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={submitting}
            sx={{ mt: 2.5, py: 1.35, borderRadius: 2.5, fontSize: 15, gap: 1 }}
          >
            {submitting && <CircularProgress size={16} color="inherit" />}
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>

          <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
            Need an Account?{' '}
            <Link href="/signup" style={{ color: 'inherit', textDecoration: 'none' }}>
              <Box component="span" sx={{ color: 'primary.main', cursor: 'pointer' }}>
                Sign Up
              </Box>
            </Link>
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
