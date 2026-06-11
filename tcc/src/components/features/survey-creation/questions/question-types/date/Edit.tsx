'use client';

import * as React from 'react';
import { Box, TextField } from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';

export function DateEdit({ element, onPatch }: QuestionTypeProps) {
  // Ensure the survey element is configured as a date input
  React.useEffect(() => {
    if (element.type !== 'text' || element.inputType !== 'date') {
      onPatch({ type: 'text', inputType: 'date' });
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box sx={{ display: 'flex', gap: 1.25 }}>
      <TextField
        fullWidth
        label="Min date (optional)"
        type="date"
        value={(element.min as string) ?? ''}
        onChange={(e) => onPatch({ min: e.target.value || undefined })}
        InputLabelProps={{ shrink: true }}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
      />

      <TextField
        fullWidth
        label="Max date (optional)"
        type="date"
        value={(element.max as string) ?? ''}
        onChange={(e) => onPatch({ max: e.target.value || undefined })}
        InputLabelProps={{ shrink: true }}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
      />
    </Box>
  );
}
