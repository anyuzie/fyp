'use client';

import { Box, TextField } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';

export function DatePreview({ element, design }: QuestionTypeProps) {
  const fontQuestion = design
    ? {
        fontFamily: `'${design.questionFontFamily}', sans-serif`,
        fontSize: `${design.questionFontSize}px`,
      }
    : {};

  return (
    <Box sx={{ mt: 1 }}>
      <TextField
        type="date"
        fullWidth
        value=""
        inputProps={{
          min: (element.min as string) ?? undefined,
          max: (element.max as string) ?? undefined,
        }}
        sx={{
          '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
          '& .MuiInputBase-input': fontQuestion,
        }}
      />
    </Box>
  );
}
