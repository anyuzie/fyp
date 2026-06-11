'use client';

import * as React from 'react';
import { Box, TextField, InputAdornment } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { BRAND } from '@/src/styles/brand';
import { FieldError, getPlaceholder } from '../answerHelpers';

function getUnit(element: QuestionTypeProps['element']): string {
  return typeof element.unit === 'string' ? element.unit.trim() : '';
}

export function NumberAnswer({
  element,
  value,
  onChangeAnswer,
  error,
  showError,
  design,
}: QuestionTypeProps) {
  const hasError = Boolean(showError && error);
  const unit = getUnit(element);

  const displayValue =
    typeof value === 'number' && Number.isFinite(value) ? String(value) : value == null ? '' : '';

  return (
    <Box sx={{ mt: 1 }}>
      <TextField
        type="number"
        fullWidth
        placeholder={getPlaceholder(element, '0')}
        value={displayValue}
        onChange={(e) => {
          const raw = e.target.value;

          if (raw === '') {
            onChangeAnswer?.(null);
            return;
          }

          const num = Number(raw);
          onChangeAnswer?.(Number.isNaN(num) ? null : num);
        }}
        error={hasError}
        helperText={undefined}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2.5,
            bgcolor: 'rgba(0,0,0,0.02)',
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: design?.primaryColor || BRAND.green,
            },
            '& input': {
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
        inputProps={{
          min: typeof element.min === 'number' ? element.min : undefined,
          max: typeof element.max === 'number' ? element.max : undefined,
        }}
        InputProps={{
          endAdornment: unit ? (
            <InputAdornment
              position="end"
              sx={{
                '& .MuiTypography-root, & .MuiInputAdornment-root': {
                  fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                  fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                },
                color: 'text.secondary',
              }}
            >
              {unit}
            </InputAdornment>
          ) : undefined,
        }}
      />
      <FieldError msg={hasError ? error : undefined} design={design} />
    </Box>
  );
}
