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
  TextField,
  Typography,
} from '@mui/material';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { FieldError, getChoices, isOtherChoice } from '../answerHelpers';

export function ChoicesAnswer({
  kind,
  element,
  value,
  onChangeAnswer,
  error,
  showError,
  design,
}: QuestionTypeProps) {
  const hasError = Boolean(showError && error);
  const choices = getChoices(element);
  const isMulti = kind === 'multi_select';
  const otherPlaceholder =
    typeof element.otherPlaceholder === 'string' ? element.otherPlaceholder : 'Please specify';

  if (choices.length === 0) {
    return <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>No options yet.</Typography>;
  }

  if (isMulti) {
    const normalized =
      value && typeof value === 'object' && !Array.isArray(value)
        ? (value as { values?: unknown; otherText?: unknown })
        : undefined;

    const selected =
      normalized && Array.isArray(normalized.values)
        ? normalized.values.filter((v): v is string => typeof v === 'string')
        : Array.isArray(value)
          ? value.filter((v): v is string => typeof v === 'string')
          : [];

    const otherValue =
      normalized && typeof normalized.otherText === 'string' ? normalized.otherText : '';

    const setAnswer = (nextSelected: string[], nextOtherText: string) => {
      onChangeAnswer?.({
        values: nextSelected,
        otherText: nextOtherText,
      });
    };

    return (
      <Box sx={{ mt: 1 }}>
        <FormControl component="fieldset" sx={{ width: '100%' }}>
          <FormGroup>
            {choices.map((choice, idx) => {
              const checked = selected.includes(choice.value);
              const isOther = isOtherChoice(choice);

              return (
                <Box key={`${choice.value}_${idx}`} sx={{ mb: isOther ? 1 : 0 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...selected, choice.value]
                            : selected.filter((v) => v !== choice.value);

                          setAnswer(next, otherValue);
                        }}
                        sx={{
                          color: design?.primaryColor,
                          '&.Mui-checked': { color: design?.primaryColor },
                        }}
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
                            {choice.label}
                          </Typography>
                          <TextField
                            value={otherValue}
                            onChange={(e) => setAnswer(selected, e.target.value)}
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

        <FieldError msg={hasError ? error : undefined} design={design} />
      </Box>
    );
  }

  const normalizedSingle =
    value && typeof value === 'object' && !Array.isArray(value)
      ? (value as { value?: unknown; otherText?: unknown })
      : undefined;

  const selectedValue =
    normalizedSingle && typeof normalizedSingle.value === 'string'
      ? normalizedSingle.value
      : typeof value === 'string'
        ? value
        : '';

  const otherValue =
    normalizedSingle && typeof normalizedSingle.otherText === 'string'
      ? normalizedSingle.otherText
      : '';

  const setSingleAnswer = (nextValue: string, nextOtherText: string) => {
    onChangeAnswer?.({
      value: nextValue,
      otherText: nextOtherText,
    });
  };

  return (
    <Box sx={{ mt: 1 }}>
      <RadioGroup
        value={selectedValue}
        onChange={(e) => setSingleAnswer(e.target.value, otherValue)}
      >
        {choices.map((choice, idx) => {
          const isOther = isOtherChoice(choice);
          const checked = selectedValue === choice.value;

          return (
            <Box key={`${choice.value}_${idx}`} sx={{ mb: isOther ? 1 : 0 }}>
              <FormControlLabel
                value={choice.value}
                control={
                  <Radio
                    sx={{
                      color: design?.primaryColor,
                      '&.Mui-checked': { color: design?.primaryColor },
                    }}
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
                        {choice.label}
                      </Typography>
                      <TextField
                        value={otherValue}
                        onChange={(e) => setSingleAnswer(selectedValue, e.target.value)}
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
                      fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                      fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                    },
                  },
                }}
                sx={{ '& .MuiFormControlLabel-label': { width: '100%' } }}
              />
            </Box>
          );
        })}
      </RadioGroup>

      <FieldError msg={hasError ? error : undefined} design={design} />
    </Box>
  );
}
