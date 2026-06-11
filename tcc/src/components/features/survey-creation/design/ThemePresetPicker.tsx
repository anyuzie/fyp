'use client';

// src/components/features/survey-creation/design/ThemePresetPicker.tsx
import * as React from 'react';
import { Box, Tooltip, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { THEME_PRESETS } from '@/src/constants/themePresets';
import { BRAND } from '@/src/styles/brand';

type Props = {
  activePresetId: string;
  onSelect: (presetId: string) => void;
};

export function ThemePresetPicker({ activePresetId, onSelect }: Props) {
  return (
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
        Theme Preset
      </Typography>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        {THEME_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <Tooltip key={preset.id} title={preset.label} placement="top" arrow>
              <Box
                role="button"
                tabIndex={0}
                onClick={() => onSelect(preset.id)}
                onKeyDown={(e) => e.key === 'Enter' && onSelect(preset.id)}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: preset.swatch,
                  cursor: 'pointer',
                  border: isActive ? `3px solid ${BRAND.text}` : '3px solid transparent',
                  outline: isActive ? `2px solid ${preset.swatch}` : 'none',
                  outlineOffset: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'transform 0.15s, border 0.15s',
                  '&:hover': { transform: 'scale(1.1)' },
                }}
              >
                {isActive && <CheckIcon sx={{ fontSize: 18, color: '#fff' }} />}
              </Box>
            </Tooltip>
          );
        })}

        {activePresetId === 'custom' && (
          <Box
            sx={{
              height: 40,
              px: 1.5,
              borderRadius: 2,
              border: `2px dashed ${BRAND.border}`,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: BRAND.muted }}>
              Custom
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
