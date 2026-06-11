'use client';

import * as React from 'react';
import { Box, TextField } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { BRAND } from '@/src/styles/brand';
import { FieldError, clampDateToMinMax } from '../answerHelpers';

export function DateAnswer({
  element,
  value,
  onChangeAnswer,
  error,
  showError,
  design,
}: QuestionTypeProps) {
  const hasError = Boolean(showError && error);

  const min = typeof element.min === 'string' ? element.min : undefined;
  const max = typeof element.max === 'string' ? element.max : undefined;
  const current = typeof value === 'string' ? value : '';

  return (
    <Box>
      <TextField
        type="date"
        fullWidth
        value={current}
        onChange={(e) => {
          const raw = e.target.value;
          onChangeAnswer?.(clampDateToMinMax(raw, min, max));
        }}
        inputProps={{ min, max }}
        error={hasError}
        helperText={undefined}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2.5,
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: design?.primaryColor || BRAND.green,
            },
            '& input': {
              fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
              fontSize: design ? `${design.questionFontSize}px` : 'inherit',
            },
          },
        }}
      />
      <FieldError msg={hasError ? error : undefined} design={design} />
    </Box>
  );
}
