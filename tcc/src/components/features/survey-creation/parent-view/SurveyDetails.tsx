'use client';

import * as React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { BRAND } from '@/src/styles/brand';
import type { SurveyDesignSettings } from '@/src/types/design';
import { mapDesignToCardStyle } from '@/src/utils/designStyleMapper';

type Props = {
  title: string;
  description: string | undefined;
  createdDate?: string;
  responseCount?: number;
  totalResponses?: number;
  logoUrl?: string | null;
  design?: SurveyDesignSettings;
};

export function SurveyDetails({ title, description, logoUrl, design }: Props) {
  return (
    <Card
      elevation={0}
      sx={{
        ...(design
          ? mapDesignToCardStyle(design)
          : {
              border: `1px solid ${BRAND.border}`,
              borderRadius: 3,
              backgroundColor: BRAND.bg,
            }),
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <CardContent sx={{ p: 4 }}>
        {logoUrl && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mb: 4,
            }}
          >
            <Box
              component="img"
              src={logoUrl}
              alt="School Logo"
              sx={{
                maxHeight: design?.logoSize || 100,
                maxWidth: '100%',
                objectFit: 'contain',
              }}
            />
          </Box>
        )}
        <Typography
          sx={{
            fontWeight: 800,
            lineHeight: 1.2,
            color: design?.primaryColor || BRAND.text,
            fontFamily: design ? `'${design.headerFontFamily}', sans-serif` : 'inherit',
            fontSize: design
              ? {
                  xs: `${Math.max(16, Math.round(design.headerFontSize * 0.75))}px`,
                  md: `${design.headerFontSize}px`,
                }
              : { xs: '1.15rem', md: '1.75rem' },
          }}
        >
          {title}
        </Typography>

        {description && (
          <Box sx={{ mt: 3 }}>
            <Typography
              sx={{
                color: BRAND.muted,
                fontFamily: design ? `'${design.bodyFontFamily}', sans-serif` : 'inherit',
                fontSize: design
                  ? {
                      xs: `${Math.max(13, Math.round(design.bodyFontSize * 0.85))}px`,
                      md: `${design.bodyFontSize}px`,
                    }
                  : { xs: 13, md: 15 },
              }}
            >
              {description}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
