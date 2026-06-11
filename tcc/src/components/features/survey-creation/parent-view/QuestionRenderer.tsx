'use client';

import * as React from 'react';
import {
  Box,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@mui/material';
import { BRAND } from '@/src/styles/brand';
import { Question } from '@/src/types/question';
import type { JsonValue } from '@/src/lib/api/types';
import type { SurveyDesignSettings } from '@/src/types/design';
import { mapDesignToCardStyle, spacingToCardPadding } from '@/src/utils/designStyleMapper';

function FieldError({ msg, design }: { msg?: string; design?: SurveyDesignSettings }) {
  if (!msg) return null;
  return (
    <Typography
      sx={{
        color: 'error.main',
        mt: 0.75,
        fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
        fontSize: design
          ? {
              xs: `${Math.max(11, Math.round((design.questionFontSize - 4) * 0.85))}px`,
              md: `${Math.max(12, design.questionFontSize - 4)}px`,
            }
          : 12,
      }}
    >
      {msg}
    </Typography>
  );
}

function clampDateToMinMax(raw: string, min?: string, max?: string) {
  // raw/min/max expected as 'YYYY-MM-DD' (lexicographic compare works)
  if (!raw) return raw;
  if (min && raw < min) return min;
  if (max && raw > max) return max;
  return raw;
}

type Props = {
  question: Question;
  value: JsonValue;
  onChange: (v: JsonValue) => void;
  error?: string;
  showError?: boolean;
  design?: SurveyDesignSettings;
};

export function QuestionRenderer({ question, value, onChange, error, showError, design }: Props) {
  const shouldShow = Boolean(showError && error);

  if (question.kind === 'card') {
    return (
      <Card elevation={0} sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Typography sx={{ fontWeight: 800, color: BRAND.text }}>{question.prompt}</Typography>

          {question.description ? (
            <Typography
              sx={{
                mt: 1,
                fontSize: 14,
                color: BRAND.text,
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
              }}
            >
              {question.description}
            </Typography>
          ) : null}
        </CardContent>
      </Card>
    );
  }
  const cardStyle = design
    ? mapDesignToCardStyle(design)
    : { border: `1px solid ${BRAND.border}`, borderRadius: 3 };
  const cardPadding = design ? spacingToCardPadding(design.spacing) : 2.5;

  return (
    <Card elevation={0} sx={cardStyle}>
      <CardContent sx={{ p: cardPadding }}>
        <Typography
          sx={{
            fontWeight: 800,
            color: design?.primaryColor || BRAND.text,
            fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
            fontSize: design
              ? {
                  xs: `${Math.max(14, Math.round(design.questionFontSize * 0.8))}px`,
                  md: `${design.questionFontSize}px`,
                }
              : 'inherit',
          }}
        >
          {question.prompt}
          {question.required ? (
            <Box component="span" sx={{ color: 'error.main' }}>
              {' '}
              *
            </Box>
          ) : null}
        </Typography>

        {question.description ? (
          <Typography
            sx={{
              color: BRAND.muted,
              mt: 0.5,
              fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
              fontSize: design
                ? {
                    xs: `${Math.max(11, Math.round((design.questionFontSize - 3) * 0.8))}px`,
                    md: `${design.questionFontSize}px`,
                  }
                : { xs: 11, md: 13 },
              opacity: 0.8,
            }}
          >
            {question.description}
          </Typography>
        ) : null}

        {question.imageUrl && (
          <Box
            sx={{
              mt: 1.5,
              borderRadius: 2,
              overflow: 'hidden',
              border: `1px solid ${BRAND.border}`,
            }}
          >
            <Box
              component="img"
              src={question.imageUrl}
              alt="Question visual"
              sx={{
                width: '100%',
                display: 'block',
                maxHeight: 400,
                objectFit: 'contain',
                bgcolor: '#fafafa',
              }}
            />
          </Box>
        )}

        <Box sx={{ mt: 1.5 }}>
          {renderParentInput(question, value, onChange, shouldShow ? error : undefined, design)}
        </Box>
      </CardContent>
    </Card>
  );
}

function renderParentInput(
  q: Question,
  value: JsonValue,
  onChange: (v: JsonValue) => void,
  errorMsg?: string,
  design?: SurveyDesignSettings,
) {
  const hasError = Boolean(errorMsg);

  switch (q.kind) {
    case 'short_text':
      return (
        <Box>
          <TextField
            fullWidth
            placeholder={q.config?.placeholder ?? 'Your answer'}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            error={hasError}
            helperText={undefined}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: design?.primaryColor || BRAND.green,
                },
                '& input': {
                  fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                  fontSize: design
                    ? {
                        xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                        md: `${design.questionFontSize}px`,
                      }
                    : 'inherit',
                },
              },
              '& .MuiInputBase-input::placeholder': {
                fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                fontSize: design
                  ? {
                      xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                      md: `${design.questionFontSize}px`,
                    }
                  : 'inherit',
                opacity: 0.6,
              },
            }}
          />
          <FieldError msg={errorMsg} design={design} />
        </Box>
      );

    case 'long_text':
      return (
        <Box>
          <TextField
            fullWidth
            multiline
            minRows={q.config?.rows ?? 4}
            placeholder={q.config?.placeholder ?? 'Your answer'}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            error={hasError}
            helperText={undefined}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: design?.primaryColor || BRAND.green,
                },
                '& textarea, & input': {
                  fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                  fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                },
              },
              '& .MuiInputBase-input::placeholder': {
                fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                opacity: 0.6,
              },
            }}
          />
          <FieldError msg={errorMsg} design={design} />
        </Box>
      );

    case 'single_choice':
      return (
        <Box>
          <RadioGroup value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
            {(q.config?.options ?? []).map((opt) => (
              <FormControlLabel
                key={opt.id}
                value={opt.id}
                control={
                  <Radio
                    sx={{
                      color: design?.primaryColor,
                      '&.Mui-checked': { color: design?.primaryColor },
                    }}
                  />
                }
                label={opt.label}
                slotProps={{
                  typography: {
                    sx: {
                      fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                      fontSize: design
                        ? {
                            xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                            md: `${design.questionFontSize}px`,
                          }
                        : 'inherit',
                    },
                  },
                }}
              />
            ))}
          </RadioGroup>
          <FieldError msg={errorMsg} />
        </Box>
      );

    case 'multi_select': {
      const arr = Array.isArray(value) ? value : [];
      const selected = arr.filter((v): v is string => typeof v === 'string');

      return (
        <Box>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {(q.config?.options ?? []).map((opt) => {
              const checked = selected.includes(opt.id);
              return (
                <FormControlLabel
                  key={opt.id}
                  control={
                    <Checkbox
                      checked={checked}
                      sx={{
                        color: design?.primaryColor,
                        '&.Mui-checked': { color: design?.primaryColor },
                      }}
                      onChange={(e) => {
                        if (e.target.checked) onChange([...selected, opt.id]);
                        else onChange(selected.filter((v) => v !== opt.id));
                      }}
                    />
                  }
                  label={opt.label}
                  slotProps={{
                    typography: {
                      sx: {
                        fontFamily: design
                          ? `'${design.questionFontFamily}', sans-serif`
                          : 'inherit',
                        fontSize: design
                          ? {
                              xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                              md: `${design.questionFontSize}px`,
                            }
                          : 'inherit',
                      },
                    },
                  }}
                />
              );
            })}
          </Box>
          <FieldError msg={errorMsg} />
        </Box>
      );
    }

    case 'date': {
      const min = q.config?.min ? String(q.config.min) : undefined;
      const max = q.config?.max ? String(q.config.max) : undefined;

      const current = typeof value === 'string' ? value : '';

      return (
        <Box>
          <TextField
            type="date"
            fullWidth
            value={current}
            onChange={(e) => {
              const raw = e.target.value;
              const next = clampDateToMinMax(raw, min, max);
              onChange(next);
            }}
            inputProps={{
              min,
              max,
            }}
            error={hasError}
            helperText={undefined}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: design?.primaryColor || BRAND.green,
                },
                '& input': {
                  fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                  fontSize: design
                    ? {
                        xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                        md: `${design.questionFontSize}px`,
                      }
                    : 'inherit',
                },
              },
            }}
          />

          {hasError ? <FieldError msg={errorMsg} design={design} /> : null}
        </Box>
      );
    }

    case 'number': {
      // Keep the TextField controlled and avoid showing "0" when value is null
      const displayValue =
        typeof value === 'number' && Number.isFinite(value)
          ? String(value)
          : value == null
            ? ''
            : '';

      return (
        <Box sx={{ mt: 1 }}>
          <TextField
            type="number"
            fullWidth
            placeholder={q.config?.placeholder ?? '0'}
            value={displayValue}
            onChange={(e) => {
              const raw = e.target.value;

              // Allow clearing the field
              if (raw === '') {
                onChange(null);
                return;
              }

              // Keep it strict numeric (TextField already enforces numeric-ish input)
              const num = Number(raw);
              onChange(Number.isNaN(num) ? null : num);
            }}
            error={hasError}
            helperText={undefined}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2.5,
                bgcolor: 'rgba(0,0,0,0.02)',
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: design?.primaryColor || BRAND.green,
                },
                '& input': {
                  fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                  fontSize: design
                    ? {
                        xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                        md: `${design.questionFontSize}px`,
                      }
                    : 'inherit',
                },
              },
              '& .MuiInputBase-input::placeholder': {
                fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                fontSize: design
                  ? {
                      xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                      md: `${design.questionFontSize}px`,
                    }
                  : 'inherit',
                opacity: 0.6,
              },
            }}
            inputProps={{
              min: q.config?.min,
              max: q.config?.max,
              step: q.config?.step,
            }}
          />
          <FieldError msg={errorMsg} design={design} />
        </Box>
      );
    }

    case 'scale': {
      const min = Number(q.config?.min ?? 1);
      const max = Number(q.config?.max ?? 5);

      const safeMin = Number.isFinite(min) ? min : 1;
      const safeMax = Number.isFinite(max) ? max : 5;

      const lo = Math.min(safeMin, safeMax);
      const hi = Math.max(safeMin, safeMax);

      const range = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

      return (
        <Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
            {range.map((num) => {
              const isSelected = value === num;
              return (
                <Box
                  key={num}
                  component="button"
                  onClick={() => onChange(num)}
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    border: `1px solid ${isSelected ? design?.primaryColor || BRAND.green : BRAND.border}`,
                    bgcolor: isSelected ? design?.primaryColor || BRAND.green : 'transparent',
                    color: isSelected ? 'white' : BRAND.text,
                    fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                    fontSize: design
                      ? {
                          xs: `${Math.max(14, Math.round(design.questionFontSize * 0.85))}px`,
                          md: '16px',
                        }
                      : 16,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: isSelected
                        ? design?.primaryColor || BRAND.green
                        : 'rgba(0,0,0,0.04)',
                      borderColor: isSelected ? design?.primaryColor || BRAND.green : BRAND.muted,
                    },
                  }}
                >
                  {num}
                </Box>
              );
            })}
          </Box>
          <FieldError msg={errorMsg} />
        </Box>
      );
    }

    case 'matrix': {
      const rows = q.config?.matrixRows ?? [];
      const columns = q.config?.matrixColumns ?? [];

      const obj =
        value && typeof value === 'object' && !Array.isArray(value)
          ? (value as Record<string, string>)
          : {};

      const setCell = (rowValue: string, colValue: string) => {
        onChange({ ...obj, [rowValue]: colValue });
      };

      if (rows.length === 0 || columns.length === 0) {
        return (
          <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
            Matrix is not configured properly.
          </Typography>
        );
      }

      return (
        <Box sx={{ border: '1px solid rgba(0,0,0,0.12)', borderRadius: 2.5, overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 240 }} />
                {columns.map((col) => (
                  <TableCell
                    key={col.value}
                    align="center"
                    sx={{
                      fontWeight: 700,
                      fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                      fontSize: design
                        ? {
                            xs: `${Math.max(12, Math.round(design.questionFontSize * 0.85))}px`,
                            md: `${design.questionFontSize}px`,
                          }
                        : 'inherit',
                    }}
                  >
                    {col.text ?? col.text ?? col.value}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((row) => {
                const selected = obj[row.value] ?? '';
                return (
                  <TableRow key={row.value}>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        fontFamily: design
                          ? `'${design.questionFontFamily}', sans-serif`
                          : 'inherit',
                        fontSize: design
                          ? {
                              xs: `${Math.max(12, Math.round(design.questionFontSize * 0.85))}px`,
                              md: `${design.questionFontSize}px`,
                            }
                          : 'inherit',
                      }}
                    >
                      {row.text ?? row.value}
                    </TableCell>
                    {columns.map((col) => (
                      <TableCell key={`${row.value}_${col.value}`} align="center">
                        <Radio
                          checked={selected === col.value}
                          onChange={() => setCell(row.value, col.value)}
                          value={col.value}
                          name={`matrix_${q.id}_${row.value}`}
                          sx={{
                            color: design?.primaryColor,
                            '&.Mui-checked': { color: design?.primaryColor },
                          }}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <FieldError msg={errorMsg} />
        </Box>
      );
    }

    default:
      return null;
  }
}
