'use client';

import * as React from 'react';
import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  Radio,
  RadioGroup,
  Typography,
  TextField,
} from '@mui/material';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import type {
  ChoiceItem,
  SurveyElement,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

type NormalizedChoice = {
  value: string;
  label: string;
  isOther?: boolean;
};

type ChoicesPreviewElement = SurveyElement & {
  choices?: ChoiceItem[];
  otherPlaceholder?: string;
};

function normalizeChoice(c: ChoiceItem): NormalizedChoice {
  if (typeof c === 'string') {
    return { value: c, label: c };
  }

  const label = c.text ?? c.value;
  const value = c.value;
  const isOther = c.isOther === true;

  return { value, label, ...(isOther ? { isOther: true } : {}) };
}

function isOtherChoice(c: NormalizedChoice): boolean {
  return c.isOther === true || c.value === 'other';
}

export function ChoicesPreview({ element, kind, design }: QuestionTypeProps) {
  const typedElement = element as ChoicesPreviewElement;

  const choicesRaw = Array.isArray(typedElement.choices) ? typedElement.choices : [];
  const choices = choicesRaw.map(normalizeChoice).filter((c) => c.label.trim() !== '');

  const isMulti = kind === 'multi_select';

  const otherPlaceholder =
    typeof typedElement.otherPlaceholder === 'string'
      ? typedElement.otherPlaceholder
      : 'Please specify';

  const [selectedValue, setSelectedValue] = React.useState<string>('');
  const [selectedValues, setSelectedValues] = React.useState<string[]>([]);
  const [otherText, setOtherText] = React.useState<string>('');

  const handleMultiToggle = (value: string) => {
    setSelectedValues((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  };

  return (
    <Box sx={{ mt: 1 }}>
      {choices.length === 0 ? (
        <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>No options yet.</Typography>
      ) : isMulti ? (
        <FormControl component="fieldset" sx={{ width: '100%' }}>
          <FormGroup>
            {choices.map((choice, idx) => {
              const checked = selectedValues.includes(choice.value);
              const isOther = isOtherChoice(choice);

              return (
                <Box key={`${choice.value}_${idx}`} sx={{ mb: isOther ? 1 : 0 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={checked}
                        onChange={() => handleMultiToggle(choice.value)}
                      />
                    }
                    label={
                      isOther ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                          <Typography
                            sx={{
                              fontFamily: design
                                ? `'${design.questionFontFamily}', sans-serif`
                                : 'inherit',
                              fontSize: design ? `${design.questionFontSize}px` : 16,
                              minWidth: 48,
                            }}
                          >
                            Other
                          </Typography>
                          <TextField
                            value={otherText}
                            onChange={(e) => setOtherText(e.target.value)}
                            placeholder={otherPlaceholder}
                            disabled={!checked}
                            variant="standard"
                            fullWidth
                            sx={{
                              '& .MuiInputBase-input': {
                                fontFamily: design
                                  ? `'${design.questionFontFamily}', sans-serif`
                                  : 'inherit',
                                fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                              },
                              '& .MuiInputBase-input::placeholder': {
                                fontFamily: design
                                  ? `'${design.questionFontFamily}', sans-serif`
                                  : 'inherit',
                                fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                                opacity: 0.6,
                              },
                            }}
                          />
                        </Box>
                      ) : (
                        choice.label
                      )
                    }
                    slotProps={{
                      typography: {
                        sx: {
                          fontFamily: design
                            ? `'${design.questionFontFamily}', sans-serif`
                            : 'inherit',
                          fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                        },
                      },
                    }}
                    sx={{
                      '& .MuiCheckbox-root': { mr: 0.5 },
                      '& .MuiFormControlLabel-label': { width: '100%' },
                    }}
                  />
                </Box>
              );
            })}
          </FormGroup>
        </FormControl>
      ) : (
        <FormControl component="fieldset" sx={{ width: '100%' }}>
          <RadioGroup value={selectedValue} onChange={(e) => setSelectedValue(e.target.value)}>
            {choices.map((choice, idx) => {
              const isOther = isOtherChoice(choice);
              const selected = selectedValue === choice.value;

              return (
                <Box key={`${choice.value}_${idx}`} sx={{ mb: isOther ? 1 : 0 }}>
                  <FormControlLabel
                    value={choice.value}
                    control={<Radio />}
                    label={
                      isOther ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                          <Typography
                            sx={{
                              fontFamily: design
                                ? `'${design.questionFontFamily}', sans-serif`
                                : 'inherit',
                              fontSize: design ? `${design.questionFontSize}px` : 16,
                              minWidth: 48,
                            }}
                          >
                            Other
                          </Typography>
                          <TextField
                            value={otherText}
                            onChange={(e) => setOtherText(e.target.value)}
                            placeholder={otherPlaceholder}
                            disabled={!selected}
                            variant="standard"
                            fullWidth
                            sx={{
                              '& .MuiInputBase-input': {
                                fontFamily: design
                                  ? `'${design.questionFontFamily}', sans-serif`
                                  : 'inherit',
                                fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                              },
                              '& .MuiInputBase-input::placeholder': {
                                fontFamily: design
                                  ? `'${design.questionFontFamily}', sans-serif`
                                  : 'inherit',
                                fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                                opacity: 0.6,
                              },
                            }}
                          />
                        </Box>
                      ) : (
                        choice.label
                      )
                    }
                    slotProps={{
                      typography: {
                        sx: {
                          fontFamily: design
                            ? `'${design.questionFontFamily}', sans-serif`
                            : 'inherit',
                          fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                        },
                      },
                    }}
                    sx={{
                      '& .MuiRadio-root': { mr: 0.5 },
                      '& .MuiFormControlLabel-label': { width: '100%' },
                    }}
                  />
                </Box>
              );
            })}
          </RadioGroup>
        </FormControl>
      )}
    </Box>
  );
}
