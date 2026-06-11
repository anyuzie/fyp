'use client';

import { SurveyInsights } from '@/src/components/features/Dashboard/surveyInsights';
import { Box } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { FadeIn } from '@/src/components/layouts/FadeIn';

export default function VisualisationDashboardPage() {
  const searchParams = useSearchParams();
  const surveyId = searchParams.get('id');

  return (
    <Box
      sx={{
        backgroundColor: '#f9fafb',
      }}
    >
      <FadeIn delay={0}>
        <Box sx={{ display: 'flex' }}>
          <SurveyInsights preselectedSurveyId={surveyId ? Number(surveyId) : null} />
        </Box>
      </FadeIn>
    </Box>
  );
}
