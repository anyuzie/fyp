'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Button, CircularProgress } from '@mui/material';

import { BRAND } from '@/src/styles/brand';
import type { JsonObject } from '@/src/lib/api/types';
import { getSurveyById, type BackendSurvey, type Survey } from '@/src/lib/api/surveys';
import { createSurveyResponse } from '@/src/lib/api/responses';

import type {
  SurveyElement,
  SurveyPage,
  SurveyJson,
  SurveySectionData,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import type { SurveyDesignSettings } from '@/src/types/design';
import SurveyRunner from '@/src/components/features/survey-taking/SurveyRunner';
import { SurveyRunnerData } from '@/src/components/features/survey-taking/types';

type SurveySchema = SurveyJson & {
  elements?: SurveyElement[];
  questions?: SurveyElement[];
};

function getSurveyLogo(actualSurvey: BackendSurvey | Survey): string | null {
  if ('taker_school' in actualSurvey) {
    return actualSurvey.taker_school?.logo_url || actualSurvey.recipients?.[0]?.logo_url || null;
  }

  return actualSurvey.school_logo || null;
}

function mapBackendSurveyToRunnerData(
  survey: BackendSurvey | Survey | { survey: BackendSurvey } | { survey: Survey },
): SurveyRunnerData {
  const actualSurvey = 'survey' in survey ? survey.survey : survey;
  const schema = (actualSurvey.schema_json || {}) as SurveySchema;

  let pages: SurveyPage[] = Array.isArray(schema.pages) ? schema.pages : [];

  if (pages.length === 0 && (schema.elements || schema.questions)) {
    pages = [
      {
        name: 'page1',
        elements: (schema.elements || schema.questions || []) as SurveyElement[],
      } as SurveyPage,
    ];
  }

  const sections: SurveySectionData[] = pages.map((page, idx) => ({
    id: page.name || `page_${idx}`,
    title: page.title || `Section ${idx + 1}`,
    description: page.description,
    infoOnly: page.infoOnly === true,
    visibleIf: typeof page.visibleIf === 'string' ? page.visibleIf : undefined,
    elements: Array.isArray(page.elements) ? page.elements : [],
  }));

  const schoolLogo = getSurveyLogo(actualSurvey);

  return {
    formId: Number(actualSurvey.form_id),
    title: actualSurvey.title || 'Untitled Survey',
    description: actualSurvey.description || '',
    sections,
    logoUrl: schoolLogo || schema.design?.logoUrl || null,
    design: schema.design as SurveyDesignSettings | undefined,
  };
}

export default function SurveyTakingPage() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params?.surveyId as string;

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [surveyData, setSurveyData] = useState<SurveyRunnerData | null>(null);

  useEffect(() => {
    const fetchSurvey = async () => {
      if (!surveyId) {
        setError('No survey ID provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        let response: BackendSurvey;
        const numericId = Number(surveyId);

        if (!Number.isNaN(numericId)) {
          response = await getSurveyById(numericId);
        } else {
          const { getSurveyByToken } = await import('@/src/lib/api/surveys');
          response = await getSurveyByToken(surveyId);
        }

        const mapped = mapBackendSurveyToRunnerData(response);
        setSurveyData(mapped);

        if (mapped.sections.length === 0) {
          setError('This survey has no questions');
        }
      } catch (err) {
        console.error('Failed to fetch survey:', err);
        setError(`Failed to load survey: ${err instanceof Error ? err.message : 'Unknown error'}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSurvey();
  }, [surveyId]);

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: BRAND.surface,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div className="text-center">
          <CircularProgress sx={{ color: BRAND.green, mb: 2 }} />
          <p className="text-gray-600">Loading survey...</p>
        </div>
      </Box>
    );
  }

  if (error || !surveyData) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: BRAND.surface,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Failed to load survey.'}</p>
          <Button
            variant="contained"
            onClick={() => router.push('/parent/surveys')}
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              backgroundColor: BRAND.green,
            }}
          >
            Back to Dashboard
          </Button>
        </div>
      </Box>
    );
  }

  return (
    <SurveyRunner
      data={surveyData}
      startLabel="Start Survey"
      nextLabel="Next Section"
      submitLabel="Submit Survey"
      backgroundMode="surface"
      onSubmit={async ({ form_id, responses }) => {
        await createSurveyResponse({
          form_id,
          responses: responses as JsonObject,
        });
      }}
      onSubmitted={() => {
        router.push('/parent/surveys');
      }}
    />
  );
}
