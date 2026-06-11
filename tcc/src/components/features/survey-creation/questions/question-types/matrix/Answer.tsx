'use client';

import * as React from 'react';
import {
  Box,
  Radio,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import type { ChoiceItem } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import { FieldError } from '../answerHelpers';

type MatrixItem = Extract<ChoiceItem, { value: string }>;

function normalizeItems(items: ChoiceItem[] | undefined): MatrixItem[] {
  if (!Array.isArray(items)) return [];

  return items.flatMap((item) => {
    if (typeof item === 'string') {
      return [{ value: item, text: item }];
    }

    if (!item || typeof item.value !== 'string') {
      return [];
    }

    return [
      {
        value: item.value,
        text: item.text ?? item.value,
      },
    ];
  });
}

export function MatrixAnswer({
  element,
  value,
  onChangeAnswer,
  error,
  showError,
  design,
}: QuestionTypeProps) {
  const hasError = Boolean(showError && error);

  const rows = normalizeItems(Array.isArray(element.rows) ? element.rows : undefined);
  const columns = normalizeItems(element.columns);

  const obj =
    value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, string>)
      : {};

  const setCell = (rowValue: string, colValue: string) => {
    onChangeAnswer?.({ ...obj, [rowValue]: colValue });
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
                  fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                }}
              >
                {col.text ?? col.value}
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
                    fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                    fontSize: design ? `${design.questionFontSize}px` : 'inherit',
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
                      name={`matrix_${element.name}_${row.value}`}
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

      <FieldError msg={hasError ? error : undefined} design={design} />
    </Box>
  );
}
