'use client';

import * as React from 'react';
import {
  Box,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';

type ChoiceLike = string | { value?: unknown; text?: unknown };

function toChoiceLabel(c: ChoiceLike): string {
  if (typeof c === 'string') return c;
  if (typeof c?.text === 'string') return c.text;
  if (typeof c?.value === 'string') return c.value;
  return String(c?.text ?? c?.value ?? '');
}

type MatrixItem = { value: string; text?: string };

function toMatrixItem(c: ChoiceLike): MatrixItem {
  if (typeof c === 'string') return { value: c, text: c };

  const valueRaw = c?.value;
  const textRaw = c?.text;

  const value = typeof valueRaw === 'string' ? valueRaw : valueRaw == null ? '' : String(valueRaw);
  const text =
    typeof textRaw === 'string' ? textRaw : textRaw == null ? undefined : String(textRaw);

  return { value, ...(text ? { text } : {}) };
}

function normalizeList(raw: unknown): MatrixItem[] {
  const arr: unknown[] = Array.isArray(raw) ? raw : [];
  const likes: ChoiceLike[] = arr.filter(
    (c): c is ChoiceLike => typeof c === 'string' || (c !== null && typeof c === 'object'),
  );

  // ✅ MatrixItem always has `.value`
  return likes.map(toMatrixItem).filter((x) => x.value !== '');
}

function makeRowLabel(n: number) {
  return `Row ${n}`;
}
function makeColLabel(n: number) {
  return `Col ${n}`;
}

export function MatrixEdit({ element, onPatch }: QuestionTypeProps) {
  React.useEffect(() => {
    if (element.type !== 'matrix') onPatch({ type: 'matrix' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = normalizeList(element.rows);
  const columns = normalizeList(element.columns);

  // --- helpers to update lists ---
  const setRowAt = (idx: number, label: string) => {
    const next = rows.slice();
    next[idx] = { value: label, text: label };
    onPatch({ rows: next });
  };

  const setColAt = (idx: number, label: string) => {
    const next = columns.slice();
    next[idx] = { value: label, text: label };
    onPatch({ columns: next });
  };

  const addRowAtEnd = () => {
    const label = makeRowLabel(rows.length + 1);
    onPatch({ rows: [...rows, { value: label, text: label }] });
  };

  const addColAtEnd = () => {
    const label = makeColLabel(columns.length + 1);
    onPatch({ columns: [...columns, { value: label, text: label }] });
  };

  const insertRowAfter = (idx: number) => {
    const label = makeRowLabel(rows.length + 1);
    const next = rows.slice();
    next.splice(idx + 1, 0, { value: label, text: label });
    onPatch({ rows: next });
  };

  const insertColAfter = (idx: number) => {
    const label = makeColLabel(columns.length + 1);
    const next = columns.slice();
    next.splice(idx + 1, 0, { value: label, text: label });
    onPatch({ columns: next });
  };

  const removeRowAt = (idx: number) => {
    const next = rows.filter((_, i) => i !== idx);
    onPatch({ rows: next });
  };

  const removeColAt = (idx: number) => {
    const next = columns.filter((_, i) => i !== idx);
    onPatch({ columns: next });
  };

  // Keep at least 1 row + 1 col (optional but usually nicer UX)
  const canDeleteRow = rows.length > 1;
  const canDeleteCol = columns.length > 1;

  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      <Box
        sx={{
          border: '1px solid rgba(0,0,0,0.12)',
          borderRadius: 2.5,
          overflowX: 'auto',
        }}
      >
        <Table size="small" sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow>
              {/* top-left corner cell */}
              <TableCell sx={{ width: 240, fontWeight: 700 }}></TableCell>

              {/* column headers */}
              {columns.map((c, colIdx) => (
                <TableCell key={`${element.name}_col_${colIdx}`} sx={{ verticalAlign: 'top' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TextField
                      value={toChoiceLabel(c)}
                      onChange={(e) => setColAt(colIdx, e.target.value)}
                      size="small"
                      fullWidth
                      sx={{
                        '& .MuiOutlinedInput-root': { borderRadius: 2 },
                        minWidth: 140,
                      }}
                    />

                    {/* insert column after this column */}
                    <Tooltip title="Insert column after" arrow>
                      <IconButton
                        size="small"
                        onClick={() => insertColAfter(colIdx)}
                        sx={{ borderRadius: 2 }}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    {/* delete this column */}
                    <Tooltip title="Delete column" arrow>
                      <span>
                        <IconButton
                          size="small"
                          disabled={!canDeleteCol}
                          onClick={() => removeColAt(colIdx)}
                          sx={{ borderRadius: 2 }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Box>
                </TableCell>
              ))}

              {/* add column at end */}
              <TableCell sx={{ width: 70 }}>
                <Tooltip title="Add column" arrow>
                  <IconButton onClick={addColAtEnd} sx={{ borderRadius: 2 }}>
                    <AddIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.map((r, rowIdx) => (
              <TableRow key={`${element.name}_row_${rowIdx}`}>
                {/* row header (editable) */}
                <TableCell sx={{ verticalAlign: 'top' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TextField
                      value={toChoiceLabel(r)}
                      onChange={(e) => setRowAt(rowIdx, e.target.value)}
                      size="small"
                      fullWidth
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />

                    {/* insert row after */}
                    <Tooltip title="Insert row after" arrow>
                      <IconButton
                        size="small"
                        onClick={() => insertRowAfter(rowIdx)}
                        sx={{ borderRadius: 2 }}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    {/* delete row */}
                    <Tooltip title="Delete row" arrow>
                      <span>
                        <IconButton
                          size="small"
                          disabled={!canDeleteRow}
                          onClick={() => removeRowAt(rowIdx)}
                          sx={{ borderRadius: 2 }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Box>
                </TableCell>

                {/* matrix body cells (preview placeholders) */}
                {columns.map((_, colIdx) => (
                  <TableCell key={`${element.name}_cell_${rowIdx}_${colIdx}`}>
                    <Box sx={{ color: 'text.secondary', fontSize: 12 }}>—</Box>
                  </TableCell>
                ))}

                {/* empty trailing cell (align with header add button column) */}
                <TableCell />
              </TableRow>
            ))}

            {/* add row at end */}
            <TableRow>
              <TableCell>
                <Tooltip title="Add row" arrow>
                  <IconButton onClick={addRowAtEnd} sx={{ borderRadius: 2 }}>
                    <AddIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
              {columns.map((_, i) => (
                <TableCell key={`${element.name}_addrow_pad_${i}`} />
              ))}
              <TableCell />
            </TableRow>
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}
