'use client';

import * as React from 'react';
import { Box, TextField, InputAdornment, Typography } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import type { SurveyElement } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

function toPlaceholder(v: SurveyElement['numberPlaceholder']): string | undefined {
  return typeof v === 'string' ? v : undefined;
}

export function NumberPreview({ element, design }: QuestionTypeProps) {
  const unit = typeof element.unit === 'string' ? element.unit : '';
  const placeholder = toPlaceholder(element.numberPlaceholder) ?? '0';

  const fontQuestion = design
    ? {
        fontFamily: `'${design.questionFontFamily}', sans-serif`,
        fontSize: `${design.questionFontSize}px`,
      }
    : {};

  return (
    <Box sx={{ mt: 1 }}>
      <TextField
        type="number"
        placeholder={placeholder}
        fullWidth
        InputProps={{
          endAdornment: unit ? (
            <InputAdornment position="end">
              <Typography sx={{ ...fontQuestion, color: 'text.secondary' }}>{unit}</Typography>
            </InputAdornment>
          ) : undefined,
        }}
        sx={{
          '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
          '& .MuiInputBase-input': fontQuestion,
          '& .MuiInputBase-input::placeholder': { ...fontQuestion, opacity: 0.6 },
        }}
      />
    </Box>
  );
}
