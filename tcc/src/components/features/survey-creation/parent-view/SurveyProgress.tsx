'use client';
import { Box, Card, CardContent, LinearProgress, Typography } from '@mui/material';
import { BRAND } from '@/src/styles/brand';
import type { SurveyDesignSettings } from '@/src/types/design';
import { mapDesignToCardStyle } from '@/src/utils/designStyleMapper';

type SectionNavItem = { id: string; title: string };

type Props = {
  step: number;
  sectionCount: number;
  sections: SectionNavItem[];
  onSelectSection: (sectionIndex: number) => void;
  logoUrl?: string | null;
  design?: SurveyDesignSettings;
};

export function SurveyProgress({ step, sectionCount, logoUrl, design }: Props) {
  const atDetails = step === 0;
  const sectionIndex = step - 1;

  const completedSections = Math.max(0, step - 1);
  const progress =
    sectionCount <= 0
      ? 0
      : Math.round((Math.min(completedSections, sectionCount) / sectionCount) * 100);

  return (
    <Card
      elevation={0}
      sx={
        design
          ? mapDesignToCardStyle(design)
          : {
              border: `1px solid ${BRAND.border}`,
              borderRadius: 3,
              backgroundColor: BRAND.bg,
            }
      }
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {logoUrl && (
              <Box
                component="img"
                src={logoUrl}
                alt="School Logo"
                sx={{
                  maxHeight: design?.logoSize || 32,
                  maxWidth: (design?.logoSize || 32) * 1.8,
                  objectFit: 'contain',
                }}
              />
            )}

            <Typography
              sx={{
                fontWeight: 800,
                color: design?.primaryColor || BRAND.text,
                fontFamily: design ? `'${design.bodyFontFamily}', sans-serif` : 'inherit',
                fontSize: design
                  ? {
                      xs: `${Math.max(10, Math.round((design.bodyFontSize - 2) * 0.8))}px`,
                      md: `${Math.max(12, design.bodyFontSize - 2)}px`,
                    }
                  : { xs: 10, md: 13 },
              }}
            >
              {atDetails ? 'Survey Details' : `Section ${sectionIndex + 1} of ${sectionCount}`}
            </Typography>
          </Box>

          <Typography sx={{ fontSize: 12, color: BRAND.muted, fontWeight: 700 }}>
            {progress}% completed
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            mt: 1.5,
            height: 8,
            borderRadius: 999,
            backgroundColor: BRAND.surface,
            '& .MuiLinearProgress-bar': {
              backgroundColor: design?.primaryColor || BRAND.green,
              borderRadius: 999,
            },
          }}
        />
      </CardContent>
    </Card>
  );
}
