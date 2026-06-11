'use client';

import * as React from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Radio,
} from '@mui/material';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { ChoiceItem } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
type NormChoice = { value: string; label: string };

function normalizeChoice(c: ChoiceItem): NormChoice {
  if (typeof c === 'string') return { value: c, label: c };
  // c is { value: string; text?: string }
  return { value: c.value, label: c.text ?? c.value };
}

function isChoiceArray(x: number | ChoiceItem[] | undefined): x is ChoiceItem[] {
  return Array.isArray(x);
}

export function MatrixPreview({ element, design }: QuestionTypeProps) {
  const rowsRaw: ChoiceItem[] = isChoiceArray(element.rows) ? element.rows : [];
  const colsRaw: ChoiceItem[] = Array.isArray(element.columns) ? element.columns : [];

  const rows = rowsRaw.map(normalizeChoice).filter((x) => x.value && x.label);
  const cols = colsRaw.map(normalizeChoice).filter((x) => x.value && x.label);

  // { [rowValue]: colValue }
  const [obj, setObj] = React.useState<Record<string, string>>({});

  const setCell = React.useCallback((rowValue: string, colValue: string) => {
    setObj((prev) => ({ ...prev, [rowValue]: colValue }));
  }, []);

  if (rows.length === 0 || cols.length === 0) {
    return (
      <Typography sx={{ color: 'text.secondary', fontSize: 14, mt: 1 }}>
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
            {cols.map((col) => (
              <TableCell
                key={col.value}
                align="center"
                sx={{
                  fontWeight: 700,
                  fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
                  fontSize: design ? `${design.questionFontSize}px` : 'inherit',
                }}
              >
                {col.label}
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
                  {row.label}
                </TableCell>

                {cols.map((col) => (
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
    </Box>
  );
}
