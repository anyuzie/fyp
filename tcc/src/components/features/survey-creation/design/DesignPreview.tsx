'use client';

// src/components/features/survey-creation/design/DesignPreview.tsx
import * as React from 'react';
import { Box, Divider, LinearProgress, Typography } from '@mui/material';
import { SurveyDesignSettings } from '@/src/types/design';
import type {
  SurveyJson,
  SurveyElement,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import {
  mapDesignToContainerStyle,
  mapDesignToCardStyle,
  mapDesignToButtonStyle,
  mapDesignToDividerStyle,
} from '@/src/utils/designStyleMapper';
import { QuestionTypeRenderer } from '@/src/components/features/survey-creation/questions/QuestionTypeRenderer';
import type { QuestionKind } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/questionPalette';

const FALLBACK_QUESTIONS = [
  {
    title: 'How do you usually commute to school?',
    description: '',
    imageUrl: '',
    kind: 'single_choice' as const,
    element: {
      name: 'fallback1',
      type: 'radiogroup',
      choices: ['Bus', 'Car', 'Bike', 'Walk'],
    } as SurveyElement,
  },
  {
    title: 'How many times per week do you use public transport?',
    description: '',
    imageUrl: '',
    kind: 'number' as const,
    element: { name: 'fallback2', type: 'text', inputType: 'number' } as SurveyElement,
  },
];

type Props = {
  settings: SurveyDesignSettings;
  surveyJson?: SurveyJson;
  interactive?: boolean;
  schoolLogo?: string | null;
};

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => window.clearTimeout(timeoutId);
  }, [value, delayMs]);

  return debouncedValue;
}

export function DesignPreview({ settings, surveyJson, interactive, schoolLogo }: Props) {
  const [currentPageIndex, setCurrentPageIndex] = React.useState(0);
  const debouncedSettings = useDebouncedValue(settings, 180);

  const containerSx = mapDesignToContainerStyle(debouncedSettings);
  const cardSx = mapDesignToCardStyle(debouncedSettings);
  const btnSx = mapDesignToButtonStyle(debouncedSettings);
  const dividerSx = mapDesignToDividerStyle(debouncedSettings);
  const pad = 1.5; // Very tight padding for preview cards
  const fontHeader = {
    fontFamily: `'${debouncedSettings.headerFontFamily}', sans-serif`,
    fontSize: `${debouncedSettings.headerFontSize}px`,
  };
  const fontQuestion = {
    fontFamily: `'${debouncedSettings.questionFontFamily}', sans-serif`,
    fontSize: `${debouncedSettings.questionFontSize}px`,
  };
  const fontBody = {
    fontFamily: `'${debouncedSettings.bodyFontFamily}', sans-serif`,
    fontSize: `${debouncedSettings.bodyFontSize}px`,
  };
  const fontSectionTitle = {
    fontFamily: `'${debouncedSettings.sectionTitleFontFamily}', sans-serif`,
    fontSize: `${debouncedSettings.sectionTitleFontSize}px`,
  };

  const logoToDisplay = debouncedSettings.logoUrl || schoolLogo;

  const pages = React.useMemo(() => surveyJson?.pages ?? [], [surveyJson]);
  const pageCount = pages.length;

  // Reset page index if it goes out of bounds (e.g. page deleted)
  React.useEffect(() => {
    if (currentPageIndex >= pageCount && pageCount > 0) {
      setCurrentPageIndex(pageCount - 1);
    } else if (pageCount === 0) {
      setCurrentPageIndex(0);
    }
  }, [pageCount, currentPageIndex]);

  const currentPage = pages[currentPageIndex];
  const sectionTitle =
    (currentPage?.title as string | undefined)?.trim() || `Section ${currentPageIndex + 1}`;
  const sectionDescription = (currentPage?.description as string | undefined)?.trim();

  const currentQuestions = React.useMemo(() => {
    if (!currentPage) return FALLBACK_QUESTIONS;

    const elements = currentPage.elements ?? [];
    if (elements.length === 0) return [];

    return elements.map((el) => {
      const rawKind = (el.kind || el.type || 'short_text') as string;
      let kind = rawKind;
      if (kind === 'radiogroup') kind = 'single_choice';
      if (kind === 'checkbox') kind = 'multi_select';
      if (kind === 'text' && el.inputType === 'number') kind = 'number';
      if (kind === 'comment') kind = 'long_text';
      if (kind === 'text' && !el.inputType) kind = 'short_text';

      return {
        title: (el.title as string | undefined)?.trim() || 'Untitled question',
        description: (el.description as string | undefined)?.trim() ?? '',
        imageUrl: (el.imageUrl as string | undefined) ?? '',
        kind: kind as QuestionKind,
        element: el,
      };
    });
  }, [currentPage]);

  const handleNext = () => {
    if (currentPageIndex < pageCount - 1) {
      setCurrentPageIndex((prev) => prev + 1);
    } else {
      // Loop back or reset for preview purposes
      setCurrentPageIndex(0);
    }
  };

  const isLastPage = currentPageIndex === pageCount - 1 || pageCount === 0;

  return (
    <Box
      sx={{
        borderRadius: 3,
        border: '1px solid #ebebf0',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 560,
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        color: '#1a1a1a',
        boxSizing: 'border-box',
      }}
    >
      {/* Survey body — fills all remaining height */}
      <Box sx={{ overflowY: 'auto', flex: 1, ...containerSx, color: '#1a1a1a' }}>
        {/* Progress bar */}
        {debouncedSettings.showProgressBar && pageCount > 0 && (
          <LinearProgress
            variant="determinate"
            value={Math.round(((currentPageIndex + 1) / pageCount) * 100)}
            sx={{
              mb: 2,
              borderRadius: 999,
              height: 6,
              bgcolor: `${debouncedSettings.primaryColor}22`,
              '& .MuiLinearProgress-bar': {
                bgcolor: debouncedSettings.primaryColor,
                borderRadius: 999,
              },
            }}
          />
        )}

        {/* Banner */}
        {debouncedSettings.bannerImageUrl ? (
          <Box sx={{ mb: 2, borderRadius: 2, overflow: 'hidden' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={debouncedSettings.bannerImageUrl}
              alt="Banner"
              style={{
                width: '100%',
                height: debouncedSettings.bannerHeight,
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </Box>
        ) : null}

        {/* Survey header */}
        <Box sx={{ ...cardSx, p: pad, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            {logoToDisplay && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoToDisplay}
                alt="Logo"
                style={{
                  width: debouncedSettings.logoSize,
                  height: debouncedSettings.logoSize,
                  objectFit: 'contain',
                  borderRadius: 4,
                }}
              />
            )}
            <Typography
              sx={{ fontWeight: 800, color: debouncedSettings.primaryColor, ...fontHeader }}
            >
              {String(surveyJson?.title || 'Greener Routes Survey')}
            </Typography>
          </Box>
          <Box sx={{ mt: 2 }}>
            <Typography sx={{ color: '#1a1a1a', mt: 0.5, ...fontBody, opacity: 0.8 }}>
              {String(
                surveyJson?.description ||
                  'Help us understand your travel habits to build a greener future.',
              )}
            </Typography>
          </Box>
        </Box>

        {/* Section header */}
        <Box sx={{ ...cardSx, p: pad, mb: 1.5 }}>
          <Typography
            sx={{
              fontWeight: 700,
              color: debouncedSettings.accentColor,
              letterSpacing: 0.5,
              mb: 0.5,
              ...fontSectionTitle,
            }}
          >
            {sectionTitle}
          </Typography>
          {sectionDescription && (
            <Typography
              sx={{
                color: '#666',
                ...fontBody,
                fontSize: Math.max(11, debouncedSettings.bodyFontSize - 2),
                lineHeight: 1.4,
              }}
            >
              {sectionDescription}
            </Typography>
          )}
        </Box>

        <Divider sx={dividerSx} />

        {/* Question cards */}
        {currentQuestions.map((q, i) => (
          <Box key={i} sx={{ ...cardSx, p: pad, mb: 1.5 }}>
            {q.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={q.imageUrl}
                alt="Question visual"
                style={{
                  width: '100%',
                  maxHeight: 140,
                  objectFit: 'cover',
                  borderRadius: 8,
                  marginBottom: 10,
                  display: 'block',
                }}
              />
            )}
            <Typography sx={{ fontWeight: 600, mb: 1, color: '#1a1a1a', ...fontQuestion }}>
              {debouncedSettings.showQuestionNumbers ? `${i + 1}. ` : ''}
              {q.title}
            </Typography>

            {q.description && (
              <Typography sx={{ color: '#666', mb: 2, ...fontBody, opacity: 0.9 }}>
                {q.description}
              </Typography>
            )}

            {interactive && q.kind && q.element ? (
              <Box sx={{ mt: 2 }}>
                <QuestionTypeRenderer
                  kind={q.kind as QuestionKind}
                  mode="preview"
                  element={q.element}
                  onPatch={() => {}}
                  design={debouncedSettings}
                />
              </Box>
            ) : (
              <Box
                sx={{
                  height: 32,
                  borderRadius: 1.5,
                  border: '1px solid #e0e0e0',
                  bgcolor: '#fafafa',
                  display: 'flex',
                  alignItems: 'center',
                  px: 1.5,
                }}
              >
                <Typography sx={{ color: '#888', ...fontBody }}>Your answer…</Typography>
              </Box>
            )}
          </Box>
        ))}

        {currentQuestions.length === 0 && pageCount > 0 && (
          <Box sx={{ ...cardSx, p: pad, mb: 1.5, textAlign: 'center' }}>
            <Typography sx={{ color: '#999', ...fontBody }}>
              No questions in this section yet.
            </Typography>
          </Box>
        )}

        {/* Action button */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
          <Box
            onClick={handleNext}
            sx={{
              ...btnSx,
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: 13,
              cursor: 'pointer',
              userSelect: 'none',
              '&:hover': { opacity: 0.9 },
            }}
          >
            {!isLastPage ? 'Next →' : 'Submit'}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
