'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { BRAND } from '@/src/styles/brand';
import { FieldError } from '../answerHelpers';

export function ScaleAnswer({
  element,
  value,
  onChangeAnswer,
  error,
  showError,
  design,
}: QuestionTypeProps) {
  const hasError = Boolean(showError && error);

  const min = typeof element.rateMin === 'number' ? element.rateMin : 1;
  const max = typeof element.rateMax === 'number' ? element.rateMax : 5;

  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const range = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
        {range.map((num) => {
          const isSelected = value === num;

          return (
            <Box
              key={num}
              component="button"
              type="button"
              onClick={() => onChangeAnswer?.(num)}
              sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                border: `1px solid ${isSelected ? design?.primaryColor || BRAND.green : BRAND.border}`,
                bgcolor: isSelected ? design?.primaryColor || BRAND.green : 'transparent',
                color: isSelected ? 'white' : BRAND.text,
                fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                fontSize: design ? `${design.questionFontSize}px` : 16,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  bgcolor: isSelected ? design?.primaryColor || BRAND.green : 'rgba(0,0,0,0.04)',
                  borderColor: isSelected ? design?.primaryColor || BRAND.green : BRAND.muted,
                },
              }}
            >
              {num}
            </Box>
          );
        })}
      </Box>

      <FieldError msg={hasError ? error : undefined} design={design} />
    </Box>
  );
}
