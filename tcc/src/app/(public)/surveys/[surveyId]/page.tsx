'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, CircularProgress, Typography } from '@mui/material';

import { SurveyMessage } from '@/src/types/survey-embed';
import { createPublicSurveyResponse } from '@/src/lib/api/responses';
import { getPublicSurveyById, type BackendSurvey, type Survey } from '@/src/lib/api/surveys';

import type { SurveyDesignSettings } from '@/src/types/design';
import type {
  SurveyElement,
  SurveyPage,
  SurveyJson,
  SurveySectionData,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

import SurveyRunner from '@/src/components/features/survey-taking/SurveyRunner';
import {
  SurveyRunnerData,
  SurveyRunnerSubmitPayload,
} from '@/src/components/features/survey-taking/types';

function postToParent(message: SurveyMessage) {
  if (typeof window === 'undefined') return;
  window.parent.postMessage(message, '*');
}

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

function getSurveyLogo(
  actualSurvey: BackendSurvey | Survey,
  design?: SurveyDesignSettings,
): string | null {
  if ('taker_school' in actualSurvey) {
    return (
      actualSurvey.taker_school?.logo_url ||
      actualSurvey.recipients?.[0]?.logo_url ||
      actualSurvey.school_logo ||
      design?.logoUrl ||
      null
    );
  }

  return actualSurvey.school_logo || design?.logoUrl || null;
}

function mapPublicSurveyToRunnerData(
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

  const design = schema.design as SurveyDesignSettings | undefined;

  return {
    formId: Number(actualSurvey.form_id),
    title: actualSurvey.title || 'Untitled Survey',
    description: actualSurvey.description || '',
    sections,
    logoUrl: getSurveyLogo(actualSurvey, design),
    design,
  };
}

export default function SurveyEmbedPage() {
  const params = useParams();
  const surveyId = params?.surveyId as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [surveyData, setSurveyData] = useState<SurveyRunnerData | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const fetchSurvey = async () => {
      if (!surveyId) {
        setError('No survey ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const numericId = Number(surveyId);
        if (!Number.isInteger(numericId)) {
          throw new Error('Survey not found');
        }

        const survey = await getPublicSurveyById(numericId);
        const mapped = mapPublicSurveyToRunnerData(survey);

        setSurveyData(mapped);
        postToParent({ type: 'SURVEY_READY', surveyToken: surveyId });

        if (mapped.sections.length === 0) {
          setError('This survey has no questions');
        }
      } catch (e) {
        console.error('Failed to fetch survey', e);
        setError(e instanceof Error ? e.message : 'Failed to load survey');
      } finally {
        setLoading(false);
      }
    };

    fetchSurvey();
  }, [surveyId]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        postToParent({
          type: 'SURVEY_HEIGHT',
          surveyToken: surveyId,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(document.body);

    return () => observer.disconnect();
  }, [surveyId, surveyData, isSubmitted]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !surveyData) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
        }}
      >
        <Typography color="error">{error || 'Error loading survey.'}</Typography>
      </Box>
    );
  }

  if (isSubmitted) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Thank you!
        </Typography>
        <Typography color="text.secondary">Your response has been recorded.</Typography>
      </Box>
    );
  }

  return (
    <SurveyRunner
      data={surveyData}
      startLabel="Start"
      nextLabel="Next"
      submitLabel="Submit Survey"
      backgroundMode="transparent"
      onSubmit={async ({ form_id, responses }: SurveyRunnerSubmitPayload) => {
        const result = await createPublicSurveyResponse({
          form_id,
          responses,
        });

        postToParent({
          type: 'SURVEY_COMPLETED',
          surveyToken: surveyId,
          responseId: String(result.response_id),
          completedAt: result.created_at,
        });
      }}
      onSubmitted={() => {
        setIsSubmitted(true);
      }}
      successView={
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            Thank you!
          </Typography>
          <Typography color="text.secondary">Your response has been recorded.</Typography>
        </Box>
      }
    />
  );
}
