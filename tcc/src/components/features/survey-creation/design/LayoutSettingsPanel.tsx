'use client';

// src/components/features/survey-creation/design/LayoutSettingsPanel.tsx
import * as React from 'react';
import { Box, Button, Popover, Typography } from '@mui/material';
import {
  SurveyDesignSettings,
  ButtonVariant,
  BackgroundVariant,
  CardStyle,
  SpacingDensity,
} from '@/src/types/design';
import { BRAND } from '@/src/styles/brand';
import { ImageUploadControl } from './ImageUploadControl';

type Props = {
  settings: SurveyDesignSettings;
  onChange: (patch: Partial<SurveyDesignSettings>) => void;
};

function ColorSwatch({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const [draftValue, setDraftValue] = React.useState(value);

  React.useEffect(() => {
    if (!anchorEl) {
      setDraftValue(value);
    }
  }, [value, anchorEl]);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setDraftValue(value);
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setDraftValue(value);
  };

  const handleApply = () => {
    onChange(draftValue);
    setAnchorEl(null);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{label}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontSize: 12, color: BRAND.muted, fontFamily: 'monospace' }}>
          {value}
        </Typography>
        <Box
          role="button"
          tabIndex={0}
          onClick={handleOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpen(e as unknown as React.MouseEvent<HTMLElement>);
            }
          }}
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1.5,
            bgcolor: value,
            border: `1px solid ${BRAND.border}`,
            cursor: 'pointer',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        />
        <Popover
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Box sx={{ p: 2, display: 'grid', gap: 1.5, minWidth: 220 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: BRAND.muted }}>
              {label}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <input
                type="color"
                value={draftValue}
                onChange={(e) => setDraftValue(e.target.value)}
                style={{
                  width: 48,
                  height: 40,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                }}
              />
              <Typography sx={{ fontSize: 12, color: BRAND.muted, fontFamily: 'monospace' }}>
                {draftValue}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button size="small" onClick={handleClose} sx={{ textTransform: 'none' }}>
                Cancel
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={handleApply}
                sx={{
                  textTransform: 'none',
                  bgcolor: BRAND.green,
                  '&:hover': { bgcolor: BRAND.greenDark },
                }}
              >
                Apply
              </Button>
            </Box>
          </Box>
        </Popover>
      </Box>
    </Box>
  );
}

function ChipToggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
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
        {label}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {options.map((o) => {
          const active = value === o.value;
          return (
            <Box
              key={o.value}
              role="button"
              tabIndex={0}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => e.key === 'Enter' && onChange(o.value)}
              sx={{
                px: 2,
                py: 0.75,
                borderRadius: 2,
                fontSize: 13,
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                border: `1px solid ${active ? BRAND.green : BRAND.border}`,
                bgcolor: active ? BRAND.greenSoft : 'transparent',
                color: active ? BRAND.greenDark : BRAND.text,
                transition: 'all 0.15s',
                userSelect: 'none',
              }}
            >
              {o.label}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

export function LayoutSettingsPanel({ settings, onChange }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <ChipToggle<ButtonVariant>
        label="Button Style"
        value={settings.buttonVariant}
        options={[
          { value: 'filled', label: 'Filled' },
          { value: 'outlined', label: 'Outlined' },
          { value: 'rounded', label: 'Rounded' },
        ]}
        onChange={(v) => onChange({ buttonVariant: v })}
      />

      <Box>
        <ChipToggle<BackgroundVariant>
          label="Background"
          value={settings.backgroundVariant}
          options={[
            { value: 'white', label: 'White' },
            { value: 'subtle', label: 'Subtle' },
            { value: 'branded', label: 'Branded' },
            { value: 'custom_color', label: 'Custom Colour' },
            { value: 'custom_image', label: 'Custom Image' },
          ]}
          onChange={(v) => onChange({ backgroundVariant: v })}
        />

        {settings.backgroundVariant === 'custom_color' && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              bgcolor: BRAND.surface,
              border: `1px solid ${BRAND.border}`,
            }}
          >
            <ColorSwatch
              label="Select Colour"
              value={settings.backgroundColor}
              onChange={(v) => onChange({ backgroundColor: v })}
            />
          </Box>
        )}

        {settings.backgroundVariant === 'custom_image' && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              bgcolor: BRAND.surface,
              border: `1px solid ${BRAND.border}`,
            }}
          >
            <ImageUploadControl
              label="Background Image"
              value={settings.backgroundImageUrl}
              fileName={settings.backgroundFileName}
              onChange={(url, name) =>
                onChange({ backgroundImageUrl: url, backgroundFileName: name })
              }
              aspectRatio="16/9"
            />
          </Box>
        )}
      </Box>

      <ChipToggle<CardStyle>
        label="Card Style"
        value={settings.cardStyle}
        options={[
          { value: 'flat', label: 'Flat' },
          { value: 'elevated', label: 'Elevated' },
          { value: 'outlined', label: 'Outlined' },
        ]}
        onChange={(v) => onChange({ cardStyle: v })}
      />

      <ChipToggle<SpacingDensity>
        label="Spacing"
        value={settings.spacing}
        options={[
          { value: 'compact', label: 'Compact' },
          { value: 'comfortable', label: 'Comfortable' },
          { value: 'spacious', label: 'Spacious' },
        ]}
        onChange={(v) => onChange({ spacing: v })}
      />
    </Box>
  );
}
