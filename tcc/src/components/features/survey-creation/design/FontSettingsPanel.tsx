'use client';

// src/components/features/survey-creation/design/FontSettingsPanel.tsx
import * as React from 'react';
import {
  Box,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Autocomplete,
  TextField,
} from '@mui/material';
import { SurveyDesignSettings } from '@/src/types/design';
import { BRAND } from '@/src/styles/brand';
import type { SurveyJson } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

type Props = {
  settings: SurveyDesignSettings;
  onChange: (patch: Partial<SurveyDesignSettings>) => void;
  surveyJson?: SurveyJson;
};

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter (Default)' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Open Sans', label: 'Open Sans' },
  { value: 'Montserrat', label: 'Montserrat' },
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Georgia', label: 'Georgia' },
];

const FONT_SIZES = [
  '8',
  '9',
  '10',
  '11',
  '12',
  '14',
  '16',
  '18',
  '20',
  '22',
  '24',
  '26',
  '28',
  '36',
  '48',
  '72',
];

function FontControlSection({
  title,
  subtitle,
  fontFamily,
  fontSize,
  onFontFamilyChange,
  onFontSizeChange,
}: {
  title: string;
  subtitle?: string;
  fontFamily: string;
  fontSize: number;
  onFontFamilyChange: (v: string) => void;
  onFontSizeChange: (v: number) => void;
}) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 700,
          color: BRAND.muted,
          mb: 1,
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}
      >
        {title}
      </Typography>

      {subtitle && (
        <Typography
          noWrap
          sx={{
            fontSize: 12,
            color: BRAND.text,
            mb: 2,
            fontStyle: 'italic',
            borderLeft: `2px solid ${BRAND.green}`,
            pl: 1,
            opacity: 0.8,
          }}
        >
          &quot;{subtitle}&quot;
        </Typography>
      )}

      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
        <FormControl fullWidth size="small" sx={{ flex: 1 }}>
          <InputLabel sx={{ fontSize: 13 }}>Font Family</InputLabel>
          <Select
            value={fontFamily}
            label="Font Family"
            onChange={(e) => onFontFamilyChange(e.target.value)}
            sx={{ borderRadius: 2.5, fontSize: 13, bgcolor: '#fff' }}
          >
            {FONT_OPTIONS.map((opt) => (
              <MenuItem
                key={opt.value}
                value={opt.value}
                sx={{ fontSize: 13, fontFamily: opt.value }}
              >
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Autocomplete
          freeSolo
          size="small"
          options={FONT_SIZES}
          value={String(fontSize)}
          sx={{ flex: 1 }}
          onChange={(_, newValue) => {
            if (newValue) {
              const num = parseInt(newValue, 10);
              if (!isNaN(num)) onFontSizeChange(num);
            }
          }}
          onInputChange={(_, newInputValue) => {
            const num = parseInt(newInputValue, 10);
            if (!isNaN(num)) onFontSizeChange(num);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Size"
              inputProps={{ ...params.inputProps, type: 'number' }}
              sx={{
                '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: '#fff' },
                '& .MuiInputLabel-root': { fontSize: 13 },
              }}
            />
          )}
        />
      </Box>
    </Box>
  );
}

export function FontSettingsPanel({ settings, onChange, surveyJson }: Props) {
  return (
    <Box sx={{ p: 0.5 }}>
      <FontControlSection
        title="Survey Title"
        subtitle={surveyJson?.title ? String(surveyJson.title) : 'Greener Routes Survey'}
        fontFamily={settings.headerFontFamily}
        fontSize={settings.headerFontSize}
        onFontFamilyChange={(headerFontFamily) => onChange({ headerFontFamily })}
        onFontSizeChange={(headerFontSize) => onChange({ headerFontSize })}
      />

      <FontControlSection
        title="Questions"
        subtitle={
          surveyJson?.pages?.[0]?.elements?.[0]?.title
            ? String(surveyJson.pages[0].elements[0].title)
            : 'How do you usually commute to school? (Example)'
        }
        fontFamily={settings.questionFontFamily}
        fontSize={settings.questionFontSize}
        onFontFamilyChange={(questionFontFamily) => onChange({ questionFontFamily })}
        onFontSizeChange={(questionFontSize) => onChange({ questionFontSize })}
      />

      <FontControlSection
        title="Section Title"
        subtitle={
          surveyJson?.pages?.[0]?.title
            ? String(surveyJson.pages[0].title)
            : 'Section 1: Introduction (Example)'
        }
        fontFamily={settings.sectionTitleFontFamily}
        fontSize={settings.sectionTitleFontSize}
        onFontFamilyChange={(sectionTitleFontFamily) => onChange({ sectionTitleFontFamily })}
        onFontSizeChange={(sectionTitleFontSize) => onChange({ sectionTitleFontSize })}
      />

      <FontControlSection
        title="Description"
        subtitle={
          surveyJson?.description
            ? String(surveyJson.description)
            : 'Help us understand your travel habits to build a greener future.'
        }
        fontFamily={settings.bodyFontFamily}
        fontSize={settings.bodyFontSize}
        onFontFamilyChange={(bodyFontFamily) => onChange({ bodyFontFamily })}
        onFontSizeChange={(bodyFontSize) => onChange({ bodyFontSize })}
      />
    </Box>
  );
}
