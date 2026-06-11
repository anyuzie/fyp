'use client';

import * as React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { BRAND } from '@/src/styles/brand';

export type SurveySourceTemplate = {
  template_id: number;
  title: string;
};

type Props = {
  sourceTemplate?: SurveySourceTemplate;
  onDetach?: () => void; // optional
};

export function SurveyCreationContextBar({ sourceTemplate, onDetach }: Props) {
  const isFromTemplate = Boolean(sourceTemplate);

  return (
    <Box
      sx={{
        mb: 2,
        px: 2.5,
        py: 1.5,
        borderRadius: 2,
        border: `1px solid ${BRAND.border}`,
        bgcolor: BRAND.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 14, color: BRAND.text }}>
          {isFromTemplate
            ? `New Survey · Based on template: ${sourceTemplate?.title ?? ''}`
            : 'New Custom Survey'}
        </Typography>

        <Typography sx={{ fontSize: 12, color: BRAND.muted, mt: 0.25 }}>
          {isFromTemplate
            ? 'This survey is pre-filled from a template. You can edit everything before publishing.'
            : 'Build a survey from scratch.'}
        </Typography>
      </Box>

      {isFromTemplate && onDetach && (
        <Button
          onClick={onDetach}
          size="small"
          variant="text"
          sx={{
            textTransform: 'none',
            borderRadius: 999,
            color: BRAND.text,
            '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' },
            flexShrink: 0,
          }}
        >
          Detach
        </Button>
      )}
    </Box>
  );
}
