'use client';

import * as React from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import { ImageUploadControl } from '@/src/components/features/survey-creation/design/ImageUploadControl';

function ImageWithToggle({
  imageUrl,
  onImageChange,
}: {
  imageUrl: string;
  onImageChange: (url: string) => void;
}) {
  const [open, setOpen] = React.useState(false);

  if (!open && !imageUrl) {
    return (
      <Button
        size="small"
        startIcon={<AddPhotoAlternateIcon />}
        onClick={() => setOpen(true)}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          color: 'text.secondary',
          borderRadius: 2,
          border: '1px dashed #ebebf0',
          px: 1.5,
          py: 0.5,
          '&:hover': { borderColor: '#bbb', bgcolor: 'rgba(0,0,0,0.02)' },
        }}
      >
        Add image
      </Button>
    );
  }

  return (
    <ImageUploadControl
      label="Question Image"
      value={imageUrl}
      onChange={(url) => {
        onImageChange(url);
        if (!url) setOpen(false);
      }}
      aspectRatio="16/6"
    />
  );
}

type BaseProps = {
  index: number;
  title: string;
  description: string;
  isRequired?: boolean;
  imageUrl?: string;
};

type EditProps = BaseProps & {
  mode: 'edit';
  titleError?: string;
  onTitleChange: (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onExitEdit?: () => void;
  onImageChange?: (url: string) => void;
};

type PreviewProps = BaseProps & {
  mode: 'preview';
};

export type QuestionHeaderProps = EditProps | PreviewProps;

export function QuestionHeader(props: QuestionHeaderProps) {
  const { index, title, description, isRequired } = props;
  const safeTitle = (title ?? '').trim();
  const safeDesc = (description ?? '').trim();

  if (props.mode === 'preview') {
    const shownTitle = safeTitle || `Question ${index + 1}`;

    return (
      <Box sx={{ mt: 2 }}>
        {props.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={props.imageUrl}
            alt="Question image"
            style={{
              width: '100%',
              maxHeight: 180,
              objectFit: 'cover',
              borderRadius: 8,
              marginBottom: 12,
              display: 'block',
            }}
          />
        ) : null}
        <Typography sx={{ fontWeight: 600, fontSize: 18 }}>
          {shownTitle}
          {isRequired ? (
            <Typography
              component="span"
              sx={{ ml: 0.5, color: 'error.main', fontWeight: 900 }}
              aria-label="Required"
            >
              *
            </Typography>
          ) : null}
        </Typography>

        {safeDesc ? (
          <Typography sx={{ mt: 0.5, color: 'text.secondary', fontSize: 16 }}>
            {safeDesc}
          </Typography>
        ) : null}
      </Box>
    );
  }

  // edit mode
  const handleEnterExit = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    props.onExitEdit?.();
  };

  return (
    <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <TextField
        variant="standard"
        placeholder={`Question ${index + 1}`}
        aria-label={`Question ${index + 1}`}
        value={title ?? ''}
        onChange={(e) => props.onTitleChange(e.target.value)}
        onKeyDown={handleEnterExit}
        fullWidth
        size="small"
        error={Boolean(props.titleError)}
        helperText={props.titleError}
        sx={{
          '& .MuiInput-input': {
            py: 0.8,
            px: 0.2,
            fontSize: 18,
            fontWeight: 600,
            lineHeight: 1.35,
          },
          '& .MuiInput-underline:before': {
            borderBottomColor: 'rgba(0,0,0,0.22)',
          },
          '& .MuiInput-underline:hover:before': {
            borderBottomColor: 'rgba(0,0,0,0.4)',
          },
          '& .MuiFormHelperText-root': {
            mt: 0.25,
          },
        }}
      />

      <TextField
        variant="standard"
        placeholder="Description"
        aria-label="Description"
        value={description ?? ''}
        onChange={(e) => props.onDescriptionChange(e.target.value)}
        onKeyDown={handleEnterExit}
        fullWidth
        size="small"
        multiline
        minRows={1}
        sx={{
          '& .MuiInput-input': {
            py: 0.8,
            fontSize: 16,
            lineHeight: 1.4,
          },
          '& .MuiInput-underline:before': {
            borderBottomColor: 'rgba(0,0,0,0.22)',
          },
          '& .MuiInput-underline:hover:before': {
            borderBottomColor: 'rgba(0,0,0,0.4)',
          },
        }}
      />

      {props.onImageChange !== undefined && (
        <ImageWithToggle imageUrl={props.imageUrl ?? ''} onImageChange={props.onImageChange} />
      )}
    </Box>
  );
}
