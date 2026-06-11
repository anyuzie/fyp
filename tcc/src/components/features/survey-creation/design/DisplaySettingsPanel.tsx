'use client';

// src/components/features/survey-creation/design/DisplaySettingsPanel.tsx
import * as React from 'react';
import { Box, FormControlLabel, Switch, Typography } from '@mui/material';
import { SurveyDesignSettings, SectionDividerStyle } from '@/src/types/design';
import { BRAND } from '@/src/styles/brand';

type Props = {
  settings: SurveyDesignSettings;
  onChange: (patch: Partial<SurveyDesignSettings>) => void;
};

const DIVIDER_OPTIONS: { value: SectionDividerStyle; label: string; preview: React.ReactNode }[] = [
  {
    value: 'none',
    label: 'None',
    preview: <Box sx={{ width: 40, height: 2, bgcolor: 'transparent' }} />,
  },
  {
    value: 'line',
    label: 'Line',
    preview: <Box sx={{ width: 40, height: 1, bgcolor: BRAND.border }} />,
  },
  {
    value: 'dotted',
    label: 'Dotted',
    preview: <Box sx={{ width: 40, height: 1, borderTop: `2px dotted ${BRAND.border}` }} />,
  },
  {
    value: 'thick',
    label: 'Thick',
    preview: <Box sx={{ width: 40, height: 3, bgcolor: BRAND.green, borderRadius: 99 }} />,
  },
];

export function DisplaySettingsPanel({ settings, onChange }: Props) {
  const switchSx = {
    '& .MuiSwitch-switchBase.Mui-checked': { color: BRAND.green },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: BRAND.green },
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Typography
          sx={{
            fontSize: 12,
            fontWeight: 600,
            color: BRAND.muted,
            mb: 1,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          Visibility
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={settings.showProgressBar}
              onChange={(e) => onChange({ showProgressBar: e.target.checked })}
              sx={switchSx}
            />
          }
          label={<Typography sx={{ fontSize: 13 }}>Show Progress Bar</Typography>}
        />
        <FormControlLabel
          control={
            <Switch
              checked={settings.showQuestionNumbers}
              onChange={(e) => onChange({ showQuestionNumbers: e.target.checked })}
              sx={switchSx}
            />
          }
          label={<Typography sx={{ fontSize: 13 }}>Show Question Numbers</Typography>}
        />
      </Box>

      <Box>
        <Typography
          sx={{
            fontSize: 12,
            fontWeight: 600,
            color: BRAND.muted,
            mb: 1.5,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          Section Divider
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          {DIVIDER_OPTIONS.map((opt) => {
            const active = settings.sectionDividerStyle === opt.value;
            return (
              <Box
                key={opt.value}
                role="button"
                tabIndex={0}
                onClick={() => onChange({ sectionDividerStyle: opt.value })}
                onKeyDown={(e) => e.key === 'Enter' && onChange({ sectionDividerStyle: opt.value })}
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                  p: 1.5,
                  borderRadius: 2,
                  border: `1px solid ${active ? BRAND.green : BRAND.border}`,
                  bgcolor: active ? BRAND.greenSoft : 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {opt.preview}
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: active ? 700 : 500,
                    color: active ? BRAND.greenDark : BRAND.muted,
                  }}
                >
                  {opt.label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
