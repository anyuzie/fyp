'use client';

import * as React from 'react';
import { Box, TextField } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { BRAND } from '@/src/styles/brand';
import { FieldError, getPlaceholder } from '../answerHelpers';

export function TextAnswer({
  kind,
  element,
  value,
  onChangeAnswer,
  error,
  showError,
  design,
}: QuestionTypeProps) {
  const hasError = Boolean(showError && error);
  const isLong = kind === 'long_text';

  return (
    <Box>
      <TextField
        fullWidth
        multiline={isLong}
        minRows={isLong ? (typeof element.rows === 'number' ? element.rows : 4) : undefined}
        placeholder={getPlaceholder(element)}
        value={typeof value === 'string' ? value : ''}
        onChange={(e) => onChangeAnswer?.(e.target.value)}
        error={hasError}
        helperText={undefined}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2.5,
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: design?.primaryColor || BRAND.green,
            },
            '& textarea, & input': {
              fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
              fontSize: design ? `${design.questionFontSize}px` : 'inherit',
            },
          },
          '& .MuiInputBase-input::placeholder': {
            fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
            fontSize: design ? `${design.questionFontSize}px` : 'inherit',
            opacity: 0.6,
          },
        }}
      />
      <FieldError msg={hasError ? error : undefined} design={design} />
    </Box>
  );
}
