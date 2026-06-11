'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Button, CircularProgress, Typography, CardContent } from '@mui/material';

import { BRAND } from '@/src/styles/brand';

import { getSurveyByToken, type BackendSurvey, type Survey } from '@/src/lib/api/surveys';
import { createSurveyResponse, createPublicSurveyResponse } from '@/src/lib/api/responses';
import type { CreateSurveyResponsePayload } from '@/src/lib/api/types';

import { useCurrentUser } from '@/src/hooks/useCurrentUser';
import type { SurveyDesignSettings } from '@/src/types/design';
import { mapDesignToContainerStyle } from '@/src/utils/designStyleMapper';

import type {
  SurveyElement,
  SurveyPage,
  SurveyJson,
  SurveySectionData,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import {
  SurveyRunnerData,
  SurveyRunnerSubmitPayload,
} from '@/src/components/features/survey-taking/types';

import SurveyRunner from '@/src/components/features/survey-taking/SurveyRunner';

type SurveySchema = SurveyJson & {
  elements?: SurveyElement[];
  questions?: SurveyElement[];
  pages?: SurveyPage[];
};

function isSurveyElement(value: unknown): value is SurveyElement {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.name === 'string' ||
    typeof candidate.type === 'string' ||
    typeof candidate.kind === 'string' ||
    typeof candidate.title === 'string' ||
    typeof candidate.question === 'string' ||
    typeof candidate.prompt === 'string'
  );
}

function toSurveyElements(value: unknown): SurveyElement[] {
  return Array.isArray(value) ? value.filter(isSurveyElement) : [];
}

function getSurveyLogo(actualSurvey: BackendSurvey | Survey): string | null {
  if ('taker_school' in actualSurvey) {
    return actualSurvey.taker_school?.logo_url || actualSurvey.recipients?.[0]?.logo_url || null;
  }

  return actualSurvey.school_logo || null;
}

function mapSurveyToRunnerData(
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

  const sections: SurveySectionData[] = pages.map((page, idx) => {
    const pageElements = toSurveyElements(page.elements);
    const pageQuestions = toSurveyElements(
      (page as SurveyPage & { questions?: unknown }).questions,
    );

    return {
      id: page.name || `page_${idx}`,
      title: page.title || `Section ${idx + 1}`,
      description: page.description,
      infoOnly: page.infoOnly === true,
      visibleIf: typeof page.visibleIf === 'string' ? page.visibleIf : undefined,
      elements: pageElements.length > 0 ? pageElements : pageQuestions,
    };
  });

  return {
    formId: Number(actualSurvey.form_id),
    title: actualSurvey.title || 'Untitled Survey',
    description: actualSurvey.description || '',
    sections,
    logoUrl: getSurveyLogo(actualSurvey) || schema.design?.logoUrl || null,
    design: schema.design as SurveyDesignSettings | undefined,
  };
}

function postToParent(message: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(message, '*');
  }
}

function ThankYouScreen({ design }: { design?: SurveyDesignSettings }) {
  return (
    <Box sx={{ ...(design ? mapDesignToContainerStyle(design) : {}) }}>
      <CardContent sx={{ p: 1 }}>
        <Box
          sx={{
            minHeight: '100vh',
            backgroundColor: BRAND.surface,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: 8,
          }}
        >
          <Box sx={{ textAlign: 'center', maxWidth: 640, mx: 'auto', px: 3 }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                bgcolor: 'rgba(11,187,7,0.1)',
                border: `2px solid ${BRAND.green}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke={BRAND.green}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </Box>
            <Typography sx={{ fontSize: 26, fontWeight: 700, color: '#111827', mb: 1.5 }}>
              Thank you for taking the survey!
            </Typography>
            <Typography sx={{ fontSize: 15, color: '#6C8270', lineHeight: 1.6 }}>
              Your response has been recorded. We appreciate you sharing your thoughts with us.
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Box>
  );
}

export default function SurveyRespondPage() {
  const params = useParams();
  const router = useRouter();
  const token = params?.token as string;

  const [survey, setSurvey] = useState<BackendSurvey | Survey | null>(null);
  const [surveyData, setSurveyData] = useState<SurveyRunnerData | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { user, loading: userLoading } = useCurrentUser();

  useEffect(() => {
    if (!userLoading && user?.role === 'parent' && token) {
      router.replace(`/parent/surveytaking/${token}`);
    }
  }, [user, userLoading, token, router]);

  useEffect(() => {
    const fetchSurvey = async () => {
      if (!token) {
        setError('No survey token provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await getSurveyByToken(token);
        setSurvey(response);

        const mapped = mapSurveyToRunnerData(response);
        setSurveyData(mapped);

        if (mapped.sections.length === 0) {
          setError('This survey has no questions');
          return;
        }

        postToParent({ type: 'SURVEY_READY', surveyToken: token });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        const lower = message.toLowerCase();

        if (
          lower.includes('403') ||
          lower.includes('401') ||
          lower.includes('access denied') ||
          lower.includes('unauthorized')
        ) {
          router.replace('/unauthorized');
          return;
        }

        if (lower.includes('404') || lower.includes('not found')) {
          setError('Survey not found');
        } else {
          setError(`Failed to load survey: ${message}`);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchSurvey();
  }, [token, router]);

  if (isCompleted) {
    return <ThankYouScreen design={surveyData?.design} />;
  }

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

  if (error || !surveyData || !survey) {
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
            onClick={() => router.push('/surveys/portal')}
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              backgroundColor: BRAND.green,
            }}
          >
            Back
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
      onSubmit={async ({ form_id, responses }: SurveyRunnerSubmitPayload) => {
        const payload: CreateSurveyResponsePayload = {
          form_id,
          responses,
        };

        if (survey.survey_type === 'PUBLIC') {
          return await createPublicSurveyResponse(payload);
        }

        return await createSurveyResponse(payload);
      }}
      onSubmitted={(responses) => {
        postToParent({
          type: 'SURVEY_COMPLETED',
          surveyToken: token,
          answers: responses,
        });

        window.dispatchEvent(new CustomEvent('simulator:survey_answered', { detail: responses }));

        if (survey.survey_type === 'PUBLIC') {
          setIsCompleted(true);
          return;
        }

        try {
          const key = 'parent_completed_surveys';
          const existing = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, number>;
          existing[String(survey.form_id)] = 1;
          localStorage.setItem(key, JSON.stringify(existing));
        } catch {
          // non-fatal
        }

        router.push('/parent/surveys');
      }}
      successView={<ThankYouScreen design={surveyData.design} />}
    />
  );
}
