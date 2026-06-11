'use client';
// /app/onboardingform/page.tsx
import OnboardingForm from '@/src/components/features/onboardingform';
import '@/src/styles/globals.css';
import { Container, Box, Typography } from '@mui/material';
import { FadeIn } from '@/src/components/layouts/FadeIn';

const OnboardingFormPage = () => {
  return (
    <Container>
      <FadeIn delay={0}>
        <Box sx={{ padding: '16px 0' }}>
          <Typography variant="h4" gutterBottom>
            Let&apos;s get Started
          </Typography>
          <Typography gutterBottom sx={{ color: 'var(--dark-2)' }}>
            Please provide the details of your child&apos;s school and its location. This
            information will help us accurately assess your emissions.
          </Typography>
        </Box>
      </FadeIn>

      <FadeIn delay={120}>
        <Box>
          <OnboardingForm></OnboardingForm>
        </Box>
      </FadeIn>
    </Container>
  );
};

export default OnboardingFormPage;
