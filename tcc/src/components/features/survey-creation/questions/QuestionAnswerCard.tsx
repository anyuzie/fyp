'use client';

import * as React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

import { BRAND } from '@/src/styles/brand';
import type { JsonValue } from '@/src/lib/api/types';
import type { QuestionKind } from '@/src/types/question';
import type { SurveyDesignSettings } from '@/src/types/design';
import type { SurveyElement } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import { QuestionTypeRenderer } from './QuestionTypeRenderer';
import { mapDesignToCardStyle, spacingToCardPadding } from '@/src/utils/designStyleMapper';

type Props = {
  element: SurveyElement;
  value?: JsonValue;
  onChangeAnswer?: (value: JsonValue) => void;
  error?: string;
  showError?: boolean;
  design?: SurveyDesignSettings;
};

function getQuestionKind(element: SurveyElement): QuestionKind {
  return (element.kind ?? 'short_text') as QuestionKind;
}

function getPrompt(element: SurveyElement): string {
  if (typeof element.title === 'string' && element.title.trim()) return element.title;
  if (typeof element.name === 'string' && element.name.trim()) return element.name;
  return '';
}

function getDescription(element: SurveyElement): string {
  if (typeof element.description === 'string' && element.description.trim()) {
    return element.description;
  }
  if (typeof element.content === 'string' && element.content.trim()) {
    return element.content;
  }
  return '';
}

function getImageUrl(element: SurveyElement): string | undefined {
  const raw = element.imageUrl;
  return typeof raw === 'string' && raw.trim() ? raw : undefined;
}

function isRequired(element: SurveyElement): boolean {
  return element.kind !== 'card' && element.isRequired === true;
}

function QuestionImage({ imageUrl }: { imageUrl?: string }) {
  if (!imageUrl) return null;

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: 2,
        overflow: 'hidden',
        border: `1px solid ${BRAND.border}`,
      }}
    >
      <Box
        component="img"
        src={imageUrl}
        alt="Question visual"
        sx={{
          width: '100%',
          display: 'block',
          maxHeight: 400,
          objectFit: 'contain',
          bgcolor: '#fafafa',
        }}
      />
    </Box>
  );
}

export function QuestionAnswerCard({
  element,
  value,
  onChangeAnswer,
  error,
  showError,
  design,
}: Props) {
  const kind = getQuestionKind(element);
  const prompt = getPrompt(element);
  const description = getDescription(element);
  const imageUrl = getImageUrl(element);
  const required = isRequired(element);

  const cardStyle = design
    ? mapDesignToCardStyle(design)
    : { border: `1px solid ${BRAND.border}`, borderRadius: 3 };

  const cardPadding = design ? spacingToCardPadding(design.spacing) : 2.5;

  if (kind === 'card') {
    return (
      <Card elevation={0} sx={cardStyle}>
        <CardContent sx={{ p: cardPadding }}>
          {prompt ? (
            <Typography
              sx={{
                fontWeight: 800,
                color: design?.primaryColor || BRAND.text,
                fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                fontSize: design ? `${design.questionFontSize}px` : 'inherit',
              }}
            >
              {prompt}
            </Typography>
          ) : null}

          {description ? (
            <Typography
              sx={{
                mt: 1,
                color: BRAND.text,
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
                fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                fontSize: design ? `${design.questionFontSize}px` : 14,
              }}
            >
              {description}
            </Typography>
          ) : null}

          <QuestionImage imageUrl={imageUrl} />

          <Box sx={{ mt: 1.5 }}>
            <QuestionTypeRenderer
              kind={kind}
              mode="answer"
              element={element}
              onPatch={() => {}}
              value={value}
              onChangeAnswer={onChangeAnswer}
              error={error}
              showError={showError}
              design={design}
            />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card elevation={0} sx={cardStyle}>
      <CardContent sx={{ p: cardPadding }}>
        {prompt ? (
          <Typography
            sx={{
              fontWeight: 800,
              color: design?.primaryColor || BRAND.text,
              fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
              fontSize: design ? `${design.questionFontSize}px` : 'inherit',
            }}
          >
            {prompt}
            {required ? (
              <Box component="span" sx={{ color: 'error.main' }}>
                {' '}
                *
              </Box>
            ) : null}
          </Typography>
        ) : null}

        {description ? (
          <Typography
            sx={{
              color: BRAND.muted,
              mt: 0.5,
              opacity: 0.8,
              fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
              fontSize: design ? `${design.questionFontSize}px` : 13,
            }}
          >
            {description}
          </Typography>
        ) : null}

        <QuestionImage imageUrl={imageUrl} />

        <Box sx={{ mt: 1.5 }}>
          <QuestionTypeRenderer
            kind={kind}
            mode="answer"
            element={element}
            onPatch={() => {}}
            value={value}
            onChangeAnswer={onChangeAnswer}
            error={error}
            showError={showError}
            design={design}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
