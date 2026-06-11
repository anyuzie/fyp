'use client';

// src/components/features/survey-creation/design/SurveyDesignStep.tsx
import * as React from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PaletteIcon from '@mui/icons-material/Palette';
import TranslateIcon from '@mui/icons-material/Translate';

import type { SurveyJson } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import { useSurveyDesign } from '@/src/hooks/useSurveyDesign';
import { BRAND } from '@/src/styles/brand';

import { ThemePresetPicker } from './ThemePresetPicker';
import { BrandSettingsPanel } from './BrandSettingsPanel';
import { FontSettingsPanel } from './FontSettingsPanel';
import { DesignPreview } from './DesignPreview';

type Props = {
  designProps: ReturnType<typeof useSurveyDesign>;
  surveyJson: SurveyJson;
  schoolLogo?: string | null;
};

export function SurveyDesignStep({ designProps, surveyJson, schoolLogo }: Props) {
  const { settings, updateSettings, applyPreset } = designProps;
  const [expanded, setExpanded] = React.useState<string | false>('brand');

  const toggle = (panel: string) => (_: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const accordionSx = {
    border: `1px solid ${BRAND.border}`,
    borderRadius: '12px !important',
    boxShadow: 'none',
    mb: 1,
    '&:before': { display: 'none' },
    overflow: 'hidden',
  };

  const summaryIconSx = { fontSize: 18, color: BRAND.green, mr: 1 };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '400px 1fr' },
        gap: 3,
        alignItems: 'stretch',
      }}
    >
      {/* ── Left: controls ── */}
      <Box>
        <Box
          sx={{
            mb: 2.5,
            p: 2.5,
            borderRadius: 3,
            border: `1px solid ${BRAND.border}`,
            bgcolor: BRAND.surface,
          }}
        >
          <ThemePresetPicker activePresetId={settings.themePreset} onSelect={applyPreset} />
        </Box>

        <Accordion expanded={expanded === 'brand'} onChange={toggle('brand')} sx={accordionSx}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <PaletteIcon sx={summaryIconSx} />
            <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Brand &amp; Images</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <BrandSettingsPanel settings={settings} onChange={updateSettings} />
          </AccordionDetails>
        </Accordion>

        <Accordion expanded={expanded === 'font'} onChange={toggle('font')} sx={accordionSx}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <TranslateIcon sx={summaryIconSx} />
            <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Fonts</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <FontSettingsPanel
              settings={settings}
              onChange={updateSettings}
              surveyJson={surveyJson}
            />
          </AccordionDetails>
        </Accordion>
      </Box>

      {/* ── Right: live preview ── */}
      <Box sx={{ minWidth: 0, width: '100%' }}>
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
          Live Preview
        </Typography>
        <DesignPreview
          settings={settings}
          surveyJson={surveyJson}
          interactive
          schoolLogo={schoolLogo}
        />
      </Box>
    </Box>
  );
}
