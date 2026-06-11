'use client';

import * as React from 'react';
import { Box, TextField, Typography } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import type { SurveyElement } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

function enforceIfDifferent(
  element: SurveyElement,
  desired: Partial<SurveyElement>,
): Partial<SurveyElement> {
  const patch: Partial<SurveyElement> = {};

  for (const key of Object.keys(desired) as Array<keyof SurveyElement>) {
    if (element[key] !== desired[key]) {
      patch[key] = desired[key];
    }
  }

  return patch;
}

function getUnit(element: SurveyElement): string {
  return typeof element.unit === 'string' ? element.unit : '';
}

export function NumberEdit({ element, onPatch }: QuestionTypeProps) {
  const unit = getUnit(element);

  React.useEffect(() => {
    const patch = enforceIfDifferent(element, {
      type: 'text',
      inputType: 'number',
    });

    if (Object.keys(patch).length > 0) {
      onPatch(patch);
    }
  }, [element, onPatch]);

  return (
    <Box sx={{ mt: 1, display: 'grid', gap: 1.5 }}>
      <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary' }}>
        Unit (optional)
      </Typography>

      <TextField
        value={unit}
        onChange={(e) => onPatch({ unit: e.target.value })}
        placeholder="e.g. kg, $, hrs"
        sx={{ width: 200, '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
      />
    </Box>
  );
}
