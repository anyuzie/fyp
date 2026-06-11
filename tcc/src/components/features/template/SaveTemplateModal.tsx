'use client';

import * as React from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  TextField,
  Typography,
  Alert,
} from '@mui/material';
import { BRAND } from '@/src/styles/brand';
import type { SurveyJson } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import { createTemplate, getAllTemplates } from '@/src/lib/api/templates';
import type { SurveyTemplate } from '@/src/lib/api/types';

type Props = {
  open: boolean;
  onClose: () => void;

  // prepopulate from current survey
  defaultTitle: string;
  defaultDescription: string | null;
  schemaJson: SurveyJson;
};

function normalizeTitle(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function SaveTemplateModal({
  open,
  onClose,
  defaultTitle,
  defaultDescription,
  schemaJson,
}: Props) {
  const [title, setTitle] = React.useState(defaultTitle);
  const [description, setDescription] = React.useState(defaultDescription ?? '');
  const [tagInput, setTagInput] = React.useState('');
  const [tags, setTags] = React.useState<string[]>(['General']);

  const [existingTitles, setExistingTitles] = React.useState<Set<string>>(new Set());
  const [loadingTitles, setLoadingTitles] = React.useState(false);

  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Reset fields when modal opens
  React.useEffect(() => {
    if (!open) return;
    setTitle(defaultTitle);
    setDescription(defaultDescription ?? '');
    setTagInput('');
    setTags(['General']);
    setError(null);
  }, [open, defaultTitle, defaultDescription]);

  // Fetch titles for duplicate detection
  React.useEffect(() => {
    if (!open) return;

    let cancelled = false;
    (async () => {
      try {
        setLoadingTitles(true);
        const all = await getAllTemplates(); // SurveyTemplate[]
        if (cancelled) return;

        const set = new Set<string>();
        all.forEach((t: SurveyTemplate) => set.add(normalizeTitle(t.title)));
        setExistingTitles(set);
      } catch {
        // Non-fatal: user can still save; we just can't warn duplicates reliably
        if (!cancelled) setExistingTitles(new Set());
      } finally {
        if (!cancelled) setLoadingTitles(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  const normalized = normalizeTitle(title);
  const isDuplicate = normalized.length > 0 && existingTitles.has(normalized);

  const canSave = title.trim().length > 0 && !saving;

  const addTag = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    if (tags.some((x) => x.toLowerCase() === t.toLowerCase())) return;
    setTags((prev) => [...prev, t]);
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleTagKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
      setTagInput('');
    }
    if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      // quick remove last tag
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      // If you want to block duplicates instead of warn, uncomment:
      // if (isDuplicate) throw new Error('Template title already exists.');

      await createTemplate({
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        schema_json: schemaJson, // keep survey structure as-is
        metadata: {
          tags,
          // add more later: difficulty, category, etc.
        },
      });

      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: `1px solid ${BRAND.border}`,
          minWidth: { xs: '92vw', sm: 560 },
        },
      }}
    >
      <DialogTitle sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 18, lineHeight: 1.1 }}>
          Save as Template
        </Typography>
        <Typography sx={{ mt: 0.5, fontSize: 13, color: BRAND.muted }}>
          Customize the template before saving.
        </Typography>
      </DialogTitle>

      <Divider sx={{ borderColor: BRAND.border, mx: 2 }} />

      <DialogContent sx={{ px: 3, py: 2 }}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Template title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            size="small"
            disabled={saving}
            error={Boolean(isDuplicate)}
            helperText={
              isDuplicate
                ? 'A template with this title already exists. Consider using a more specific name.'
                : loadingTitles
                  ? 'Checking for duplicates...'
                  : ' '
            }
          />

          <TextField
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            size="small"
            disabled={saving}
            multiline
            minRows={2}
          />

          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 800, color: BRAND.muted, mb: 1 }}>
              Tags
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
              {tags.map((t) => (
                <Chip
                  key={t}
                  label={t}
                  onDelete={saving ? undefined : () => removeTag(t)}
                  sx={{ border: `1px solid ${BRAND.border}`, fontWeight: 600 }}
                />
              ))}
            </Box>

            <TextField
              placeholder="Type a tag and press Enter"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              size="small"
              fullWidth
              disabled={saving}
              helperText="Press Enter (or comma) to add. Backspace removes the last tag."
            />
          </Box>

          <Box sx={{ fontSize: 12, color: BRAND.muted }}>
            This will save the current survey structure (sections + questions) into the template.
          </Box>
        </Box>
      </DialogContent>

      <Divider sx={{ borderColor: BRAND.border, mx: 2 }} />

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={saving}
          variant="outlined"
          sx={{
            textTransform: 'none',
            borderRadius: 2,
            borderColor: BRAND.border,
            color: 'text.primary',
          }}
        >
          Cancel
        </Button>

        <Button
          onClick={handleSave}
          disabled={!canSave}
          variant="contained"
          sx={{
            textTransform: 'none',
            borderRadius: 2,
            boxShadow: 'none',
            px: 2.5,
            bgcolor: BRAND.green,
            '&:hover': { bgcolor: BRAND.green, boxShadow: 'none' },
          }}
        >
          {saving ? 'Saving…' : 'Save template'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
