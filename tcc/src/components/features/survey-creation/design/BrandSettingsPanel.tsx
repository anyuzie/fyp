'use client';

// src/components/features/survey-creation/design/BrandSettingsPanel.tsx
import * as React from 'react';
import { Box, Button, Popover, Slider, TextField, Typography } from '@mui/material';
import { HexColorPicker } from 'react-colorful';
import {
  SurveyDesignSettings,
  BackgroundVariant,
  BackgroundSize,
  BackgroundPosition,
} from '@/src/types/design';
import { BRAND } from '@/src/styles/brand';
import { ImageUploadControl } from './ImageUploadControl';

type Props = {
  settings: SurveyDesignSettings;
  onChange: (patch: Partial<SurveyDesignSettings>) => void;
};

function DimensionSlider({
  label,
  value,
  min,
  max,
  unit = 'px',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{label}</Typography>
        <Typography sx={{ fontSize: 12, color: BRAND.muted }}>
          {value}
          {unit}
        </Typography>
      </Box>
      <Slider
        size="small"
        value={value}
        min={min}
        max={max}
        onChange={(_, v) => onChange(v as number)}
        sx={{ color: BRAND.green }}
      />
    </Box>
  );
}

function normalizeHex(value: string): string | null {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;

  if (/^#[0-9a-fA-F]{6}$/.test(withHash)) {
    return withHash.toLowerCase();
  }

  if (/^#[0-9a-fA-F]{3}$/.test(withHash)) {
    return `#${withHash[1]}${withHash[1]}${withHash[2]}${withHash[2]}${withHash[3]}${withHash[3]}`.toLowerCase();
  }

  return null;
}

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
    setDraftValue(value);
    setAnchorEl(null);
  };

  const handleApply = () => {
    const normalized = normalizeHex(draftValue);
    if (!normalized) return;
    onChange(normalized);
    setAnchorEl(null);
  };

  const handleHexChange = (raw: string) => {
    setDraftValue(raw);
  };

  const handleHexBlur = () => {
    const normalized = normalizeHex(draftValue);
    if (normalized) {
      setDraftValue(normalized);
    }
  };

  const normalizedDraft = normalizeHex(draftValue);
  const pickerColor = normalizedDraft ?? value;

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
          aria-label={`Choose ${label}`}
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
          <Box sx={{ p: 2, minWidth: 260, display: 'grid', gap: 2 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: BRAND.muted }}>
              {label}
            </Typography>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                '& .react-colorful': {
                  width: '100%',
                  height: 180,
                },
                '& .react-colorful__saturation': {
                  borderRadius: 1.5,
                },
                '& .react-colorful__hue': {
                  height: 12,
                  borderRadius: 999,
                  marginTop: 1.5,
                },
              }}
            >
              <HexColorPicker color={pickerColor} onChange={setDraftValue} />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: pickerColor,
                  border: `1px solid ${BRAND.border}`,
                  flexShrink: 0,
                }}
              />
              <TextField
                label="Hex"
                size="small"
                value={draftValue}
                onChange={(e) => handleHexChange(e.target.value)}
                onBlur={handleHexBlur}
                error={draftValue.length > 0 && !normalizedDraft}
                helperText={
                  draftValue.length > 0 && !normalizedDraft ? 'Enter a valid hex colour' : ' '
                }
                fullWidth
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button size="small" onClick={handleClose} sx={{ textTransform: 'none' }}>
                Cancel
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={handleApply}
                disabled={!normalizedDraft}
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
    <Box sx={{ mb: 2 }}>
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

export function BrandSettingsPanel({ settings, onChange }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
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
          Brand Colours
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <ColorSwatch
            label="Primary"
            value={settings.primaryColor}
            onChange={(v) => onChange({ primaryColor: v })}
          />
          <ColorSwatch
            label="Accent"
            value={settings.accentColor}
            onChange={(v) => onChange({ accentColor: v })}
          />
        </Box>
      </Box>

      <Box>
        <ChipToggle<BackgroundVariant>
          label="Background Style"
          value={settings.backgroundVariant}
          options={[
            { value: 'white', label: 'White' },
            { value: 'custom_color', label: 'Custom Colour' },
            { value: 'custom_image', label: 'Custom Image' },
          ]}
          onChange={(v) => onChange({ backgroundVariant: v })}
        />

        {settings.backgroundVariant === 'custom_color' && (
          <Box sx={{ mt: 2 }}>
            <ColorSwatch
              label="Background Colour"
              value={settings.backgroundColor}
              onChange={(v) => onChange({ backgroundColor: v })}
            />
          </Box>
        )}

        {settings.backgroundVariant === 'custom_image' && (
          <Box sx={{ mt: 2 }}>
            <ImageUploadControl
              label="Background Image"
              value={settings.backgroundImageUrl}
              fileName={settings.backgroundFileName}
              onChange={(url, name) =>
                onChange({ backgroundImageUrl: url, backgroundFileName: name })
              }
              aspectRatio="16/9"
            />
            <Box sx={{ mt: 3 }}>
              <ChipToggle<BackgroundSize>
                label="Background Fit"
                value={settings.backgroundSize}
                options={[
                  { value: 'cover', label: 'Cover' },
                  { value: 'contain', label: 'Contain' },
                  { value: 'auto', label: 'Original' },
                ]}
                onChange={(v) => onChange({ backgroundSize: v })}
              />
              <ChipToggle<BackgroundPosition>
                label="Background Position"
                value={settings.backgroundPosition}
                options={[
                  { value: 'center', label: 'Center' },
                  { value: 'top', label: 'Top' },
                  { value: 'bottom', label: 'Bottom' },
                  { value: 'left', label: 'Left' },
                  { value: 'right', label: 'Right' },
                ]}
                onChange={(v) => onChange({ backgroundPosition: v })}
              />
            </Box>
          </Box>
        )}
      </Box>

      <Box>
        <ImageUploadControl
          label="Survey Banner"
          value={settings.bannerImageUrl}
          fileName={settings.bannerFileName}
          onChange={(url, name) => onChange({ bannerImageUrl: url, bannerFileName: name })}
          aspectRatio="16/5"
        />
        {settings.bannerImageUrl && (
          <Box sx={{ mt: 2 }}>
            <DimensionSlider
              label="Banner Height"
              value={settings.bannerHeight}
              min={60}
              max={300}
              onChange={(v) => onChange({ bannerHeight: v })}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}
