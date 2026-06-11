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
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useRouter } from 'next/navigation';
import { signUp, confirmSignUp } from '@/src/lib/api/auth';
import { StyledDialog } from '@/src/components/ui/StyledDialog';
import Image from 'next/image';

// types
type Step = 'details' | 'otp' | 'done';

type DetailsValues = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
};

type DetailsErrors = Partial<Record<keyof DetailsValues, string>>;

// validation
function validateDetails(v: DetailsValues): DetailsErrors {
  const errors: DetailsErrors = {};
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim());
  const phoneOk = /^\+\d{7,15}$/.test(v.phoneNumber.trim());

  if (!v.firstName.trim()) errors.firstName = 'First name is required';
  if (!v.lastName.trim()) errors.lastName = 'Last name is required';

  if (!v.email.trim()) errors.email = 'Email is required';
  else if (!emailOk) errors.email = 'Enter a valid email';

  if (!v.phoneNumber.trim()) errors.phoneNumber = 'Phone number is required';
  else if (!phoneOk) errors.phoneNumber = 'Enter a valid phone number (e.g. +6591234567)';

  if (!v.password) errors.password = 'Password is required';
  else if (v.password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/[!@#%^&*()_+\-=\[\]{}|']/.test(v.password))
    errors.password = 'Password must contain at least one symbol (e.g. !, @, #, %)';

  if (!v.confirmPassword) errors.confirmPassword = 'Please retype your password';
  else if (v.password !== v.confirmPassword) errors.confirmPassword = 'Passwords do not match';

  return errors;
}

const filledFieldSx = {
  '& .MuiFilledInput-root': {
    borderRadius: 2,
    bgcolor: 'rgba(0,0,0,0.04)',
  },
};

// 1: fill up details form
function DetailsStep({ onSuccess }: { onSuccess: (email: string) => void }) {
  const [values, setValues] = React.useState<DetailsValues>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = React.useState<DetailsErrors>({});
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [tosOpen, setTosOpen] = React.useState(false);

  const onChange = (key: keyof DetailsValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (serverError) setServerError(null);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateDetails(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setServerError(null);

    try {
      await signUp({
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: values.phoneNumber,
      });
      onSuccess(values.email);
    } catch (err) {
      const e = err as { message?: string };
      setServerError(e?.message ?? 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <Image
          src="/logo.png"
          alt="The Circular Classroom"
          width={100}
          height={100}
          loading="eager"
          style={{
            width: '100px',
            height: '100px',
            objectFit: 'contain',
            transform: 'scale(1.4)',
            transformOrigin: 'center',
            display: 'block',
            margin: '0 auto',
          }}
        />
        {/* <Typography variant="overline" sx={{ letterSpacing: 1.2, color: 'text.secondary' }}>
          GET STARTED 👋
        </Typography> */}
        <Typography variant="h4" fontWeight={600}>
          Create your account.
        </Typography>
      </Box>

      {serverError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {serverError}
        </Alert>
      )}

      {/* <Button
        fullWidth
        variant="contained"
        disableElevation
        startIcon={<GoogleIcon />}
        sx={{
          bgcolor: '#E9F5FF',
          color: 'text.primary',
          borderRadius: 999,
          py: 1.1,
          '&:hover': { bgcolor: '#DDF0FF' },
        }}
        onClick={() => setServerError('Google login is not implemented yet.')}
      >
        Sign up with Google
      </Button>

      <Box sx={{ my: 2 }}>
        <Divider>
          <Typography variant="caption" color="text.secondary">
            OR
          </Typography>
        </Divider>
      </Box> */}

      <Box component="form" onSubmit={onSubmit} noValidate>
        {/* Name row */}
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <TextField
            fullWidth
            label="First Name"
            margin="normal"
            value={values.firstName}
            onChange={onChange('firstName')}
            error={Boolean(errors.firstName)}
            helperText={errors.firstName}
            variant="filled"
            InputProps={{ disableUnderline: true }}
            sx={filledFieldSx}
          />
          <TextField
            fullWidth
            label="Last Name"
            margin="normal"
            value={values.lastName}
            onChange={onChange('lastName')}
            error={Boolean(errors.lastName)}
            helperText={errors.lastName}
            variant="filled"
            InputProps={{ disableUnderline: true }}
            sx={filledFieldSx}
          />
        </Box>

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
          sx={filledFieldSx}
        />

        <TextField
          fullWidth
          label="Phone Number"
          margin="normal"
          placeholder="+6591234567"
          value={values.phoneNumber}
          onChange={onChange('phoneNumber')}
          error={Boolean(errors.phoneNumber)}
          helperText={errors.phoneNumber ?? 'Include country code, e.g. +65'}
          variant="filled"
          InputProps={{ disableUnderline: true }}
          sx={filledFieldSx}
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
          sx={filledFieldSx}
        />

        <TextField
          fullWidth
          label="Confirm Password"
          margin="normal"
          type={showConfirmPassword ? 'text' : 'password'}
          value={values.confirmPassword}
          onChange={onChange('confirmPassword')}
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword}
          variant="filled"
          InputProps={{
            disableUnderline: true,
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowConfirmPassword((s) => !s)} edge="end">
                  {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={filledFieldSx}
        />
        <Button
          type="submit"
          fullWidth
          variant="contained"
          disableElevation
          disabled={submitting}
          sx={{
            mt: 2,
            borderRadius: 1.5,
            py: 1.2,
            bgcolor: '#3d9460',
            color: 'white',
            '&:hover': { bgcolor: '#2e7a4e' },
          }}
        >
          {submitting ? 'Creating account...' : 'CREATE ACCOUNT'}
        </Button>

        <Typography variant="body2" sx={{ mt: 1.5, textAlign: 'center' }}>
          Have an account already?{' '}
          <Link href="/login" style={{ color: 'inherit', textDecoration: 'none' }}>
            <Box component="span" sx={{ color: 'primary.main', cursor: 'pointer' }}>
              Log in
            </Box>
          </Link>
        </Typography>

        <Typography
          variant="body2"
          sx={{ mt: 2, textAlign: 'center', color: 'text.secondary', fontSize: 'smaller' }}
        >
          By continuing, you agree to The Circular Classroom&apos;s{' '}
          <Box
            component="span"
            onClick={() => setTosOpen(true)}
            sx={{ color: 'primary.main', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Terms of Service
          </Box>
          .
        </Typography>
      </Box>

      <StyledDialog
        open={tosOpen}
        onClose={() => setTosOpen(false)}
        title="Terms of Service"
        showCloseIcon
        maxWidthPx={640}
        actions={
          <button
            onClick={() => setTosOpen(false)}
            className="px-4 py-2 text-sm rounded-lg border border-[#DAE0DB] text-[#6C8270] hover:bg-white cursor-pointer"
          >
            Close
          </button>
        }
      >
        <Box
          sx={{
            fontSize: 13,
            color: 'text.secondary',
            lineHeight: 1.8,
            maxHeight: 480,
            overflowY: 'auto',
            pr: 0.5,
          }}
        >
          <Typography sx={{ fontSize: 11, color: 'text.disabled', mb: 2 }}>
            Last updated: 1 January 2025
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            1. Acceptance of Terms
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            By creating an account and using The Circular Classroom platform
            (&ldquo;Service&rdquo;), you agree to be bound by these Terms of Service. If you do not
            agree, please do not use the Service.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            2. Description of Service
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            The Circular Classroom provides a digital platform for schools to distribute and collect
            surveys from parents and guardians, and for administrators to visualise and act on the
            resulting data to support student well-being and sustainable transport initiatives.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            3. Eligibility
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            You must be at least 18 years old and a parent, guardian, or authorised school
            administrator to use this Service. By registering, you confirm that the information you
            provide is accurate and complete.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            4. Data Privacy & Personal Data Protection
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            We collect and process personal data (including name, email address, and phone number)
            in accordance with the Personal Data Protection Act 2012 (PDPA) of Singapore. Your data
            is used solely to operate the Service and will not be sold to third parties. Survey
            responses are anonymised where possible and stored securely. You may request access to
            or deletion of your personal data by contacting us.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            5. User Responsibilities
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            You agree to (a) keep your login credentials confidential; (b) provide truthful and
            accurate responses to surveys; (c) not impersonate another person or school; and (d) not
            use the Service for any unlawful or unauthorised purpose.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            6. Intellectual Property
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            All content, branding, and software within the Service are the property of The Circular
            Classroom or its licensors and are protected under applicable intellectual property
            laws. You may not reproduce or distribute any part of the Service without prior written
            consent.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            7. Limitation of Liability
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            The Service is provided &ldquo;as is&rdquo; without warranties of any kind. To the
            fullest extent permitted by law, The Circular Classroom shall not be liable for any
            indirect, incidental, or consequential damages arising from your use of or inability to
            use the Service.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            8. Changes to Terms
          </Typography>
          <Typography sx={{ fontSize: 13, mb: 2 }}>
            We reserve the right to update these Terms at any time. Continued use of the Service
            after changes are posted constitutes your acceptance of the revised Terms. We will
            notify registered users of material changes via email.
          </Typography>

          <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'text.primary', mb: 0.5 }}>
            9. Contact
          </Typography>
          <Typography sx={{ fontSize: 13 }}>
            If you have questions about these Terms, please contact us at{' '}
            <Box component="span" sx={{ color: 'primary.main' }}>
              support@thecircularclassroom.com
            </Box>
            .
          </Typography>
        </Box>
      </StyledDialog>
    </>
  );
}

// 2: verify OTP
function OtpStep({
  email,
  onSuccess,
  onBack,
}: {
  email: string;
  onSuccess: () => void;
  onBack: () => void;
}) {
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Please enter the verification code.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await confirmSignUp(email, code.trim());
      onSuccess();
    } catch (err) {
      const e = err as { message?: string };
      setError(e?.message ?? 'Verification failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <IconButton onClick={onBack} size="small" sx={{ mb: 1 }}>
          <ArrowBackIcon fontSize="small" />
        </IconButton>
        <Typography
          variant="overline"
          sx={{ letterSpacing: 1.2, color: 'text.secondary', display: 'block' }}
        >
          VERIFY EMAIL ✉️
        </Typography>
        <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
          Check your inbox.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          We sent a verification code to <strong>{email}</strong>. Enter it below to continue.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={onSubmit} noValidate>
        <TextField
          fullWidth
          label="Verification Code"
          margin="normal"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            if (error) setError(null);
          }}
          error={Boolean(error)}
          inputProps={{ maxLength: 10 }}
          variant="filled"
          InputProps={{ disableUnderline: true }}
          sx={filledFieldSx}
          autoFocus
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          disableElevation
          disabled={submitting}
          sx={{
            mt: 2,
            borderRadius: 1.5,
            py: 1.2,
            bgcolor: '#3d9460',
            color: 'white',
            '&:hover': { bgcolor: '#2e7a4e' },
          }}
        >
          {submitting ? 'Verifying...' : 'VERIFY EMAIL'}
        </Button>
      </Box>
    </>
  );
}

// 3: verification complete

function DoneStep({ onLogin }: { onLogin: () => void }) {
  return (
    <Box sx={{ textAlign: 'center', py: 2 }}>
      <Typography variant="h4" sx={{ mb: 1 }}>
        🎉
      </Typography>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
        You&apos;re all set!
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Your account has been verified. Log in to get started.
      </Typography>
      <Button
        fullWidth
        variant="contained"
        disableElevation
        onClick={onLogin}
        sx={{
          borderRadius: 1.5,
          py: 1.2,
          bgcolor: '#3d9460',
          color: 'common.white',
          '&:hover': { bgcolor: '#2e7a4e' },
        }}
      >
        GO TO LOGIN
      </Button>
    </Box>
  );
}

// main card

export default function SignUpCard() {
  const router = useRouter();
  const [step, setStep] = React.useState<Step>('details');
  const [email, setEmail] = React.useState('');

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        maxWidth: 520,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: '0 18px 50px rgba(0,0,0,0.10)',
        p: { xs: 3, sm: 4 },
      }}
    >
      {step === 'details' && (
        <DetailsStep
          onSuccess={(confirmedEmail) => {
            setEmail(confirmedEmail);
            setStep('otp');
          }}
        />
      )}

      {step === 'otp' && (
        <OtpStep
          email={email}
          onSuccess={() => setStep('done')}
          onBack={() => setStep('details')}
        />
      )}

      {step === 'done' && <DoneStep onLogin={() => router.push('/login')} />}
    </Paper>
  );
}
