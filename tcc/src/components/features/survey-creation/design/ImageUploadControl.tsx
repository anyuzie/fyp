'use client';

// src/components/features/survey-creation/design/ImageUploadControl.tsx
import * as React from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import UploadIcon from '@mui/icons-material/Upload';
import CloseIcon from '@mui/icons-material/Close';
import ImageIcon from '@mui/icons-material/Image';
import { BRAND } from '@/src/styles/brand';

type Props = {
  label: string;
  value: string;
  fileName?: string;
  onChange: (url: string, fileName: string) => void;
  aspectRatio?: string;
};

async function compressImage(
  base64: string,
  maxWidth = 1280,
  maxHeight = 1280,
  quality = 0.7,
): Promise<string> {
  const isGif = base64.startsWith('data:image/gif');
  if (isGif) return base64;

  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(base64);
  });
}

export function ImageUploadControl({ label, value, fileName, onChange }: Props) {
  const fileRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const name = file.name;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        const compressed = await compressImage(result);
        onChange(compressed, name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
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
        {label}
      </Typography>

      {value ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1.5,
            borderRadius: 2,
            border: `1px solid ${BRAND.border}`,
            bgcolor: BRAND.surface,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden' }}>
            <ImageIcon sx={{ color: BRAND.muted, flexShrink: 0 }} />
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {fileName ||
                (value.startsWith('data:')
                  ? 'uploaded_image'
                  : value.split('/').pop()?.split('?')[0] || 'image_uploaded')}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={() => onChange('', '')}
            sx={{ color: BRAND.muted, '&:hover': { color: BRAND.text } }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      ) : (
        <Box
          sx={{
            border: `2px dashed ${BRAND.border}`,
            borderRadius: 2,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            bgcolor: BRAND.surface,
          }}
        >
          <ImageIcon sx={{ fontSize: 28, color: BRAND.muted }} />
          <Button
            size="small"
            startIcon={<UploadIcon />}
            onClick={() => fileRef.current?.click()}
            sx={{ textTransform: 'none', color: BRAND.greenDark, fontWeight: 600 }}
          >
            Upload image
          </Button>
        </Box>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*,.gif"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </Box>
  );
}
