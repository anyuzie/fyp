'use client';

import * as React from 'react';
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  TextField,
  Switch,
  FormControlLabel,
  Autocomplete,
  Chip,
} from '@mui/material';
import { createFilterOptions } from '@mui/material/Autocomplete';
import { BRAND } from '@/src/styles/brand';
import { getSchools } from '@/src/lib/api/schools';
import type { School } from '@/src/lib/api/types';
import { toTitleCase } from '@/src/lib/utils/text';
import type {
  SurveyCreationForm,
  SurveyCreationErrors,
  RecipientOption,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/types';

type Props = {
  form: SurveyCreationForm;
  setForm: React.Dispatch<React.SetStateAction<SurveyCreationForm>>;
  errors: SurveyCreationErrors;
  clearError: (key: keyof SurveyCreationForm) => void;
};

const TAGS_STORAGE_KEY = 'survey_toolkit_tag_catalog_v1';

const normalizeTag = (s: string) => s.trim();

const dedupeTags = (tags: string[]) => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tags) {
    const v = normalizeTag(t);
    if (!v) continue;
    const key = v.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
};

export function SurveyDetailsStep({ form, setForm, errors, clearError }: Props) {
  const [recipientOptions, setRecipientOptions] = React.useState<RecipientOption[]>([]);
  const [loadingRecipients, setLoadingRecipients] = React.useState(false);
  const [recipientsError, setRecipientsError] = React.useState<string | null>(null);

  const filter = createFilterOptions<string>();

  const [tagOptions, setTagOptions] = React.useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(TAGS_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? dedupeTags(parsed.map(String)) : [];
    } catch {
      return [];
    }
  });

  // persist catalog whenever it changes
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(TAGS_STORAGE_KEY, JSON.stringify(tagOptions));
    } catch {}
  }, [tagOptions]);

  // whenever form.tags changes, merge into catalog (so past tags are remembered)
  React.useEffect(() => {
    setTagOptions((prev) => dedupeTags([...(prev ?? []), ...(form.tags ?? [])]));
  }, [form.tags]);

  // fetch schools once
  React.useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoadingRecipients(true);
        setRecipientsError(null);

        const schools: School[] = await getSchools();

        const opts: RecipientOption[] = schools
          .map((s) => ({
            id: String(s.school_id),
            label: toTitleCase(s.school_name),
          }))
          .sort((a, b) => a.label.localeCompare(b.label));

        if (alive) setRecipientOptions(opts);
      } catch {
        if (alive) setRecipientsError('Failed to load schools.');
      } finally {
        if (alive) setLoadingRecipients(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  // If switching from Directed -> Open, clear recipients (optional)
  React.useEffect(() => {
    if (!form.isDirected && form.recipients.length > 0) {
      setForm((prev) => ({ ...prev, recipients: [] }));
    }
  }, [form.isDirected, form.recipients.length, setForm]);

  return (
    <Card elevation={0} sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}>
      <CardContent sx={{ p: 3, m: 3 }}>
        {/* <Typography variant="h6" sx={{ fontWeight: 700, color: BRAND.text }}>
          Survey Details
        </Typography> */}
        <TextField
          label="Survey Title"
          placeholder="Enter a Title"
          value={form.title}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, title: e.target.value }));
            clearError('title');
          }}
          error={Boolean(errors.title)}
          helperText={errors.title ?? ' '}
          fullWidth
          InputLabelProps={{
            sx: {
              transform: 'translate(14px, 10px) scale(2)',
              '&.MuiInputLabel-shrink': {
                transform: 'translate(14px, -9px) scale(0.75)',
              },
            },
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2.5,
            },
          }}
          slotProps={{
            input: {
              sx: {
                '& .MuiInputBase-input': {
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  py: 1.4,
                },
              },
            },
          }}
        />
        <Box sx={{ mb: 2 }}>
          <Autocomplete<string, true, false, true>
            multiple
            freeSolo
            options={tagOptions}
            value={form.tags ?? []}
            onChange={(_, newValue) => {
              const nextTags = dedupeTags(newValue.map(String));
              setForm((prev) => ({ ...prev, tags: nextTags }));
              clearError('tags');
              setTagOptions((prev) => dedupeTags([...(prev ?? []), ...nextTags]));
            }}
            filterOptions={(options, params) => {
              const filtered = filter(options, params);
              const input = normalizeTag(params.inputValue);

              if (input) {
                const needle = input.toLowerCase();
                const exists = options.some((opt) => opt.toLowerCase() === needle);
                if (!exists) {
                  filtered.push(input); // ✅ push a string, not an object
                }
              }

              return filtered;
            }}
            getOptionLabel={(option) => option}
            renderTags={(value, getTagProps) =>
              value.map((tag, index) => {
                const tagProps = getTagProps({ index });
                const { key, ...rest } = tagProps as typeof tagProps & { key?: React.Key };

                return (
                  <Chip
                    key={key ?? `${tag}-${index}`}
                    label={tag} // ✅ tag is string now
                    size="medium"
                    {...rest}
                    sx={{
                      border: `1px solid ${BRAND.greenSoft}`,
                      fontWeight: 400,
                      bgcolor: BRAND.greenHover,
                      '& .MuiChip-deleteIcon': { color: BRAND.greenSoft },
                      '& .MuiChip-deleteIcon:hover': { color: BRAND.green },
                    }}
                  />
                );
              })
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Tags"
                placeholder="Add or create tags"
                helperText="Start typing to search existing tags. Press Enter to create a new one."
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
              />
            )}
          />
        </Box>

        <Box>
          <FormControlLabel
            label={form.isDirected ? 'Directed Survey' : 'Open Survey'}
            control={
              <Switch
                checked={form.isDirected}
                onChange={(e) => setForm((prev) => ({ ...prev, isDirected: e.target.checked }))}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: BRAND.green },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    backgroundColor: BRAND.green,
                  },
                }}
              />
            }
            sx={{
              m: 0,
              '& .MuiFormControlLabel-label': { color: BRAND.muted, fontWeight: 600, fontSize: 13 },
            }}
          />
        </Box>

        <Box
          sx={{
            mt: 2,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
            gap: 2,
          }}
        >
          <Autocomplete
            multiple
            options={recipientOptions}
            value={form.recipients}
            onChange={(_, value) => {
              setForm((prev) => ({ ...prev, recipients: value }));
              clearError('recipients');
            }}
            renderTags={(value, getTagProps) =>
              value.map((opt, index) => {
                const tagProps = getTagProps({ index });
                const { key, ...rest } = tagProps as typeof tagProps & { key?: React.Key };

                return (
                  <Chip
                    key={key ?? opt.id}
                    label={opt.label}
                    size="medium"
                    {...rest}
                    sx={{
                      border: `1px solid ${BRAND.greenSoft}`,
                      bgcolor: BRAND.greenHover,
                      fontWeight: 400,

                      // ✅ cross icon colour
                      '& .MuiChip-deleteIcon': {
                        color: BRAND.greenSoft,
                        '&:hover': { color: BRAND.green },
                      },
                    }}
                  />
                );
              })
            }
            getOptionLabel={(opt) => opt.label} // ✅ label shown = school_name
            isOptionEqualToValue={(opt, val) => opt.id === val.id} // ✅ avoids MUI warning
            disabled={!form.isDirected}
            loading={loadingRecipients}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Recipients"
                placeholder={form.isDirected ? 'Select schools' : undefined}
                error={Boolean(errors.recipients) || Boolean(recipientsError)}
                helperText={
                  errors.recipients ??
                  recipientsError ??
                  (form.isDirected
                    ? 'Choose schools to receive this survey.'
                    : 'This field is only intended for Directed Surveys.')
                }
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loadingRecipients ? <CircularProgress size={18} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                ...(form.isDirected ? {} : { bgcolor: 'rgba(0,0,0,0.02)' }),
              },
            }}
          />

          <TextField
            label="Minimum Number of Responses"
            type="number"
            value={form.minResponse}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                setForm((prev) => ({ ...prev, minResponse: '' }));
                clearError('minResponse');
                return;
              }
              const n = Number(raw);
              const clamped = Math.max(0, Math.min(99999, n));
              setForm((prev) => ({ ...prev, minResponse: clamped }));
              clearError('minResponse');
            }}
            error={Boolean(errors.minResponse)}
            helperText={errors.minResponse ?? ' '}
            inputProps={{ min: 0, step: 1 }}
            fullWidth
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
          />
        </Box>

        <Box sx={{ mt: 2 }}>
          <TextField
            label="Description"
            value={form.description}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, description: e.target.value }));
              clearError('description');
            }}
            error={Boolean(errors.description)}
            helperText={errors.description ?? ' '}
            fullWidth
            multiline
            minRows={4}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}
