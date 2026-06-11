'use client';

import * as React from 'react';
import { Box, Card, CardContent, Divider, Typography } from '@mui/material';
import { BRAND } from '@/src/styles/brand';
import type { JsonValue } from '@/src/lib/api/types';
import type { SurveyDesignSettings } from '@/src/types/design';
import type { SurveySectionData } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import {
  mapDesignToCardStyle,
  spacingToCardPadding,
  mapDesignToDividerStyle,
} from '@/src/utils/designStyleMapper';
import { QuestionAnswerCard } from '../questions/QuestionAnswerCard';

type Props = {
  section: SurveySectionData;
  answers: Record<string, JsonValue>;
  onChangeAnswer: (questionId: string, value: JsonValue) => void;
  errors?: Record<string, string>;
  showErrors?: boolean;
  design?: SurveyDesignSettings;
};

export function SurveySection({
  section,
  answers,
  onChangeAnswer,
  errors = {},
  showErrors = false,
  design,
}: Props) {
  const elements = Array.isArray(section.elements) ? section.elements : [];

  return (
    <Card
      elevation={0}
      sx={
        design
          ? mapDesignToCardStyle(design)
          : {
              border: `1px solid ${BRAND.border}`,
              borderRadius: 3,
              backgroundColor: BRAND.bg,
            }
      }
    >
      <CardContent sx={{ p: design ? spacingToCardPadding(design.spacing) : 3 }}>
        <Typography
          sx={{
            fontWeight: 800,
            color: design?.primaryColor || BRAND.text,
            fontFamily: design ? `'${design.sectionTitleFontFamily}', sans-serif` : 'inherit',
            fontSize: design
              ? {
                  xs: `${Math.max(16, Math.round(design.sectionTitleFontSize * 0.8))}px`,
                  md: `${design.sectionTitleFontSize}px`,
                }
              : { xs: 16, md: 22 },
          }}
        >
          {section.title}
        </Typography>

        {section.description && (
          <Typography
            sx={{
              mt: 0.75,
              color: BRAND.muted,
              lineHeight: 1.6,
              fontFamily: design ? `'${design.bodyFontFamily}', sans-serif` : 'inherit',
              fontSize: design
                ? {
                    xs: `${Math.max(12, Math.round(design.bodyFontSize * 0.8))}px`,
                    md: `${design.bodyFontSize}px`,
                  }
                : { xs: 12, md: 14 },
            }}
          >
            {section.description}
          </Typography>
        )}

        <Divider
          sx={design ? mapDesignToDividerStyle(design) : { my: 2.5, borderColor: BRAND.border }}
        />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {section.infoOnly === true && elements.length === 0 ? (
            <Typography sx={{ color: BRAND.muted, lineHeight: 1.6 }}>
              This section is for additional information only. No response is required here.
            </Typography>
          ) : (
            elements.map((element) => (
              <QuestionAnswerCard
                key={element.name}
                element={element}
                value={answers[element.name]}
                onChangeAnswer={(value) => onChangeAnswer(element.name, value)}
                error={errors[element.name]}
                showError={showErrors}
                design={design}
              />
            ))
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
