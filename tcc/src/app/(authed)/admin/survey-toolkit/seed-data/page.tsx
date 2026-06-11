'use client';

import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Step,
  StepLabel,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import { BRAND } from '@/src/styles/brand';
import {
  getAllSurveys,
  getSurveyById,
  type BackendSurvey,
  type SurveySummary,
} from '@/src/lib/api/surveys';
import { seedCsv, type ColumnMapping, type SeedCsvResult } from '@/src/lib/api/seed';

// ---------------------------------------------------------------------------
// CSV parser — handles quoted fields with embedded commas
// ---------------------------------------------------------------------------
function parseCSV(text: string): { headers: string[]; rows: Record<string, string>[] } {
  if (!text.trim()) return { headers: [], rows: [] };

  // Parse the whole text character-by-character so quoted fields spanning
  // multiple lines are handled correctly (RFC 4180).
  function parseAllFields(src: string, delimiter: string): string[][] {
    const records: string[][] = [];
    let fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < src.length; i++) {
      const ch = src[i];

      if (ch === '"') {
        if (inQuotes && src[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        fields.push(current);
        current = '';
      } else if ((ch === '\n' || (ch === '\r' && src[i + 1] === '\n')) && !inQuotes) {
        if (ch === '\r') i++; // consume \n
        fields.push(current);
        current = '';
        records.push(fields);
        fields = [];
      } else {
        current += ch;
      }
    }
    // Last field / record
    fields.push(current);
    if (fields.some((f) => f !== '')) records.push(fields);

    return records;
  }

  // Detect delimiter from the raw text (scan until first unquoted newline)
  function detectDelimiter(src: string): string {
    const candidates = [',', '\t', ';', '|'];
    const counts: Record<string, number> = { ',': 0, '\t': 0, ';': 0, '|': 0 };
    let inQ = false;
    for (const ch of src) {
      if (ch === '"') {
        inQ = !inQ;
        continue;
      }
      if (!inQ && (ch === '\n' || ch === '\r')) break;
      if (!inQ && candidates.includes(ch)) counts[ch]++;
    }
    return candidates.reduce((best, c) => (counts[c] > counts[best] ? c : best), ',');
  }

  const delimiter = detectDelimiter(text);
  const records = parseAllFields(text.trim(), delimiter);
  if (records.length === 0) return { headers: [], rows: [] };

  // Strip inline notes from headers (text after the first newline inside the field)
  const headers = records[0].map((h) => h.split('\n')[0].trim());

  const rows = records.slice(1).map((values) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = (values[i] ?? '').trim();
    });
    return obj;
  });

  return { headers, rows };
}

// ---------------------------------------------------------------------------
// Extract question list from a survey's schema_json
// ---------------------------------------------------------------------------
type SurveyQuestion = { name: string; label: string; kind: string };

function extractQuestions(survey: BackendSurvey | null): SurveyQuestion[] {
  if (!survey) return [];
  const schema = survey.schema_json;
  if (!schema) return [];

  const questions: SurveyQuestion[] = [];

  if (Array.isArray(schema.pages)) {
    for (const page of schema.pages) {
      if (Array.isArray(page.elements)) {
        for (const el of page.elements) {
          questions.push({
            name: el.name,
            label: (el.title as string) || el.name,
            kind: (el.kind as string) || (el.type as string) || 'short_text',
          });
        }
      }
    }
  }

  if (Array.isArray((schema as { questions?: unknown[] }).questions)) {
    for (const q of (schema as { questions: { id: string; question?: string; type?: string }[] })
      .questions) {
      questions.push({ name: q.id, label: q.question || q.id, kind: q.type || 'short_text' });
    }
  }

  return questions;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const STEPS = ['Upload CSV', 'Select Survey', 'Map Columns', 'Seed & Review'];
const PREVIEW_ROWS = 3;

const kindLabel: Record<string, string> = {
  short_text: 'Text',
  long_text: 'Long Text',
  single_choice: 'Single Choice',
  multi_select: 'Multi Select',
  number: 'Number',
  scale: 'Scale',
  date: 'Date',
  matrix: 'Matrix',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function SeedDataPage() {
  const [activeStep, setActiveStep] = useState(0);

  // Step 0 — file upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([]);
  const [csvText, setCsvText] = useState<string>('');
  const [csvError, setCsvError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // Step 1 — survey selection
  const [surveys, setSurveys] = useState<SurveySummary[]>([]);
  const [surveysLoading, setSurveysLoading] = useState(false);
  const [selectedSurveyId, setSelectedSurveyId] = useState<number | ''>('');
  const selectedSurvey = surveys.find((s) => s.form_id === selectedSurveyId) ?? null;
  const [selectedSurveyDetail, setSelectedSurveyDetail] = useState<BackendSurvey | null>(null);
  const [selectedSurveyLoading, setSelectedSurveyLoading] = useState(false);
  const surveyQuestions = extractQuestions(selectedSurveyDetail);

  // Step 2 — column mapping
  const [mapping, setMapping] = useState<ColumnMapping[]>([]);

  // Step 3 — seeding
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<SeedCsvResult | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Step 0: handle file upload
  // ---------------------------------------------------------------------------
  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) {
      setCsvError('Please upload a .csv file.');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      try {
        const { headers, rows } = parseCSV(text);
        if (headers.length === 0) {
          setCsvError('The CSV file appears to be empty or invalid.');
          return;
        }
        setCsvHeaders(headers);
        setCsvRows(rows);
        setCsvText(text);
        setCsvError(null);
      } catch {
        setCsvError('Failed to parse the CSV file. Please check its format.');
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  React.useEffect(() => {
    if (!selectedSurveyId) {
      setSelectedSurveyDetail(null);
      return;
    }

    setSelectedSurveyLoading(true);
    getSurveyById(selectedSurveyId)
      .then((survey) => setSelectedSurveyDetail(survey))
      .catch(() => setSelectedSurveyDetail(null))
      .finally(() => setSelectedSurveyLoading(false));
  }, [selectedSurveyId]);

  // ---------------------------------------------------------------------------
  // Step 1: load surveys when entering step
  // ---------------------------------------------------------------------------
  const handleGoToStep1 = async () => {
    setActiveStep(1);
    if (surveys.length === 0) {
      setSurveysLoading(true);
      try {
        const data = await getAllSurveys();
        setSurveys(data);
      } finally {
        setSurveysLoading(false);
      }
    }
  };

  // ---------------------------------------------------------------------------
  // Step 2: initialise mapping when entering step (with auto-match)
  // ---------------------------------------------------------------------------

  // Returns a 0–1 similarity score between two strings (normalised token overlap)
  function similarity(a: string, b: string): number {
    const norm = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .trim();
    const tokenise = (s: string) => new Set(norm(s).split(/\s+/).filter(Boolean));
    const ta = tokenise(a);
    const tb = tokenise(b);
    if (ta.size === 0 || tb.size === 0) return 0;
    let shared = 0;
    ta.forEach((t) => {
      if (tb.has(t)) shared++;
    });
    return shared / Math.max(ta.size, tb.size);
  }

  const handleGoToStep2 = () => {
    const autoMapped = csvHeaders.map((h) => {
      // Strip leading numbering like "1. " or "8a. " from CSV headers
      const cleanHeader = h.replace(/^\d+[a-z]?\.\s*/i, '');
      let bestName: string | null = null;
      let bestScore = 0.35; // minimum threshold to auto-assign
      for (const q of surveyQuestions) {
        const score = similarity(cleanHeader, q.label);
        if (score > bestScore) {
          bestScore = score;
          bestName = q.name;
        }
      }
      return { csvHeader: h, questionName: bestName };
    });
    setMapping(autoMapped);
    setActiveStep(2);
  };

  const updateMapping = (csvHeader: string, questionName: string | null) => {
    setMapping((prev) => prev.map((m) => (m.csvHeader === csvHeader ? { ...m, questionName } : m)));
  };

  // ---------------------------------------------------------------------------
  // Step 3: run seeding
  // ---------------------------------------------------------------------------
  const handleSeed = async () => {
    if (!selectedSurvey) return;
    setSeeding(true);
    setSeedError(null);
    setSeedResult(null);
    try {
      const result = await seedCsv({
        formId: selectedSurvey.form_id,
        mapping,
        csvText,
      });
      setSeedResult(result);
    } catch (err: unknown) {
      setSeedError(err instanceof Error ? err.message : 'Seeding failed');
    } finally {
      setSeeding(false);
    }
  };

  const handleReset = () => {
    setActiveStep(0);
    setCsvHeaders([]);
    setCsvRows([]);
    setCsvText('');
    setCsvError(null);
    setFileName(null);
    setSelectedSurveyId('');
    setMapping([]);
    setSeedResult(null);
    setSeedError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  const mappedCount = mapping.filter((m) => m.questionName).length;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" fontWeight={700} color={BRAND.text} mb={0.5}>
        Seed Data from CSV
      </Typography>
      <Typography variant="body2" color={BRAND.muted} mb={3}>
        Upload a CSV file, map its columns to survey questions, and bulk-insert responses.
      </Typography>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* ------------------------------------------------------------------ */}
      {/* STEP 0 — Upload CSV                                                 */}
      {/* ------------------------------------------------------------------ */}
      {activeStep === 0 && (
        <Box>
          <Paper
            variant="outlined"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              border: `2px dashed ${BRAND.border}`,
              borderRadius: 3,
              p: 6,
              textAlign: 'center',
              cursor: 'pointer',
              bgcolor: BRAND.surface,
              '&:hover': { borderColor: BRAND.green, bgcolor: BRAND.greenHover },
              transition: 'all 0.15s ease',
            }}
          >
            <UploadFileRoundedIcon sx={{ fontSize: 48, color: BRAND.muted, mb: 1 }} />
            <Typography fontWeight={600} color={BRAND.text}>
              {fileName ? fileName : 'Drop a CSV file here, or click to browse'}
            </Typography>
            <Typography variant="body2" color={BRAND.muted} mt={0.5}>
              Only .csv files are accepted
            </Typography>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={handleFileInput}
            />
          </Paper>

          {csvError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {csvError}
            </Alert>
          )}

          {csvHeaders.length > 0 && (
            <Box mt={3}>
              <Typography variant="subtitle2" fontWeight={600} mb={1}>
                Preview — {csvRows.length} rows detected, {csvHeaders.length} columns
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: BRAND.surface }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, width: '35%' }}>
                        Column
                      </TableCell>
                      {Array.from({ length: Math.min(PREVIEW_ROWS, csvRows.length) }, (_, i) => (
                        <TableCell key={i} sx={{ fontWeight: 600, fontSize: 12 }}>
                          Row {i + 1}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {csvHeaders.map((h) => (
                      <TableRow key={h} hover>
                        <TableCell
                          sx={{
                            fontWeight: 500,
                            fontSize: 12,
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                          }}
                        >
                          {h}
                        </TableCell>
                        {csvRows.slice(0, PREVIEW_ROWS).map((row, i) => (
                          <TableCell
                            key={i}
                            sx={{
                              fontSize: 12,
                              color: BRAND.muted,
                              whiteSpace: 'normal',
                              wordBreak: 'break-word',
                              maxWidth: 220,
                            }}
                          >
                            {row[h] || '—'}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              {csvRows.length > PREVIEW_ROWS && (
                <Typography variant="caption" color={BRAND.muted} mt={0.5} display="block">
                  Showing {PREVIEW_ROWS} of {csvRows.length} rows
                </Typography>
              )}
            </Box>
          )}

          <Box mt={3} display="flex" justifyContent="flex-end">
            <Button
              variant="contained"
              disabled={csvHeaders.length === 0}
              onClick={handleGoToStep1}
              sx={{ bgcolor: BRAND.green, '&:hover': { bgcolor: BRAND.greenDark } }}
            >
              Next: Select Survey
            </Button>
          </Box>
        </Box>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* STEP 1 — Select Survey                                              */}
      {/* ------------------------------------------------------------------ */}
      {activeStep === 1 && (
        <Box>
          <Typography variant="subtitle1" fontWeight={600} mb={2}>
            Choose the target survey that the CSV data should be seeded into.
          </Typography>

          {surveysLoading ? (
            <Box display="flex" alignItems="center" gap={1}>
              <CircularProgress size={20} />
              <Typography variant="body2" color={BRAND.muted}>
                Loading surveys…
              </Typography>
            </Box>
          ) : (
            <FormControl fullWidth>
              <InputLabel>Target Survey</InputLabel>
              <Select
                value={selectedSurveyId}
                label="Target Survey"
                onChange={(e) => setSelectedSurveyId(e.target.value as number)}
              >
                {surveys.map((s) => (
                  <MenuItem key={s.form_id} value={s.form_id}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography>{s.title}</Typography>
                      <Chip label={s.status} size="small" sx={{ fontSize: 11 }} />
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {selectedSurvey && (
            <Box
              mt={2}
              p={2}
              borderRadius={2}
              bgcolor={BRAND.surface}
              border={`1px solid ${BRAND.border}`}
            >
              <Typography variant="body2" color={BRAND.muted}>
                {selectedSurveyLoading
                  ? 'Loading survey questions...'
                  : `${surveyQuestions.length} question${surveyQuestions.length !== 1 ? 's' : ''} found in this survey`}
              </Typography>
            </Box>
          )}

          <Box mt={3} display="flex" justifyContent="space-between">
            <Button variant="outlined" onClick={() => setActiveStep(0)}>
              Back
            </Button>
            <Button
              variant="contained"
              disabled={!selectedSurvey || selectedSurveyLoading || surveyQuestions.length === 0}
              onClick={handleGoToStep2}
              sx={{ bgcolor: BRAND.green, '&:hover': { bgcolor: BRAND.greenDark } }}
            >
              Next: Map Columns
            </Button>
          </Box>
        </Box>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* STEP 2 — Map Columns                                                */}
      {/* ------------------------------------------------------------------ */}
      {activeStep === 2 && (
        <Box>
          <Typography variant="subtitle1" fontWeight={600} mb={1}>
            Map each CSV column to a survey question.
          </Typography>
          <Typography variant="body2" color={BRAND.muted} mb={2}>
            Leave a column set to <em>Skip</em> to ignore it during import.
          </Typography>

          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: BRAND.surface }}>
                  <TableCell sx={{ fontWeight: 600 }}>CSV Column</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Sample Value</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Maps To Survey Question</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mapping.map((m) => (
                  <TableRow key={m.csvHeader}>
                    <TableCell
                      sx={{
                        fontWeight: 500,
                        minWidth: 180,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                      }}
                    >
                      {m.csvHeader}
                    </TableCell>
                    <TableCell
                      sx={{
                        color: BRAND.muted,
                        fontSize: 12,
                        minWidth: 120,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                      }}
                    >
                      {csvRows[0]?.[m.csvHeader] ?? '—'}
                    </TableCell>
                    <TableCell sx={{ minWidth: 260 }}>
                      <FormControl size="small" fullWidth>
                        <Select
                          value={m.questionName ?? ''}
                          displayEmpty
                          onChange={(e) => updateMapping(m.csvHeader, e.target.value || null)}
                        >
                          <MenuItem value="">
                            <em>Skip this column</em>
                          </MenuItem>
                          {surveyQuestions.map((q) => (
                            <MenuItem key={q.name} value={q.name}>
                              <Box>
                                <Typography fontSize={13}>{q.label}</Typography>
                                <Typography fontSize={11} color={BRAND.muted}>
                                  {kindLabel[q.kind] ?? q.kind} · {q.name}
                                </Typography>
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box mt={1}>
            <Typography variant="caption" color={BRAND.muted}>
              {mappedCount} of {mapping.length} columns mapped
            </Typography>
          </Box>

          <Box mt={3} display="flex" justifyContent="space-between">
            <Button variant="outlined" onClick={() => setActiveStep(1)}>
              Back
            </Button>
            <Button
              variant="contained"
              disabled={mappedCount === 0}
              onClick={() => setActiveStep(3)}
              sx={{ bgcolor: BRAND.green, '&:hover': { bgcolor: BRAND.greenDark } }}
            >
              Next: Review & Seed
            </Button>
          </Box>
        </Box>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* STEP 3 — Seed & Review                                              */}
      {/* ------------------------------------------------------------------ */}
      {activeStep === 3 && (
        <Box>
          {!seedResult ? (
            <>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Ready to seed
              </Typography>

              <Paper variant="outlined" sx={{ borderRadius: 2, p: 2.5, mb: 2 }}>
                <Box display="flex" flexDirection="column" gap={1}>
                  <SummaryRow label="Target Survey" value={selectedSurvey?.title ?? '—'} />
                  <Divider />
                  <SummaryRow label="Total CSV rows" value={String(csvRows.length)} />
                  <Divider />
                  <SummaryRow label="Columns mapped" value={`${mappedCount} / ${mapping.length}`} />
                </Box>
              </Paper>

              <Typography variant="subtitle2" fontWeight={600} mb={1}>
                Column mapping summary
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: BRAND.surface }}>
                      <TableCell sx={{ fontWeight: 600 }}>CSV Column</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Survey Question</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {mapping
                      .filter((m) => m.questionName)
                      .map((m) => {
                        const q = surveyQuestions.find((q) => q.name === m.questionName);
                        return (
                          <TableRow key={m.csvHeader}>
                            <TableCell sx={{ fontSize: 13 }}>{m.csvHeader}</TableCell>
                            <TableCell sx={{ fontSize: 13 }}>
                              {q?.label ?? m.questionName}
                              <Typography
                                component="span"
                                fontSize={11}
                                color={BRAND.muted}
                                ml={0.5}
                              >
                                ({kindLabel[q?.kind ?? ''] ?? q?.kind})
                              </Typography>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </TableContainer>

              {seedError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {seedError}
                </Alert>
              )}

              <Box display="flex" justifyContent="space-between">
                <Button variant="outlined" onClick={() => setActiveStep(2)} disabled={seeding}>
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={() => setConfirmOpen(true)}
                  disabled={seeding}
                  sx={{ bgcolor: BRAND.green, '&:hover': { bgcolor: BRAND.greenDark } }}
                >
                  Seed Survey
                </Button>
              </Box>

              <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
                <DialogTitle>Confirm Seeding</DialogTitle>
                <DialogContent>
                  <DialogContentText>
                    You are about to insert <strong>{csvRows.length} rows</strong> into{' '}
                    <strong>{selectedSurvey?.title}</strong> using{' '}
                    <strong>{mappedCount} mapped columns</strong>. This cannot be undone.
                  </DialogContentText>
                </DialogContent>
                <DialogActions>
                  <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                  <Button
                    variant="contained"
                    onClick={() => {
                      setConfirmOpen(false);
                      handleSeed();
                    }}
                    startIcon={seeding ? <CircularProgress size={16} color="inherit" /> : null}
                    sx={{ bgcolor: BRAND.green, '&:hover': { bgcolor: BRAND.greenDark } }}
                  >
                    Confirm & Seed
                  </Button>
                </DialogActions>
              </Dialog>
            </>
          ) : (
            /* ---- Results ---- */
            <Box>
              <Box display="flex" alignItems="center" gap={1.5} mb={3}>
                {seedResult.failed === 0 ? (
                  <CheckCircleRoundedIcon sx={{ fontSize: 36, color: BRAND.green }} />
                ) : (
                  <ErrorRoundedIcon sx={{ fontSize: 36, color: '#ef4444' }} />
                )}
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Seeding complete
                  </Typography>
                  <Typography variant="body2" color={BRAND.muted}>
                    {seedResult.created} record{seedResult.created !== 1 ? 's' : ''} created
                    {seedResult.failed > 0 && `, ${seedResult.failed} failed`}
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" gap={2} mb={3}>
                <StatCard label="Created" value={seedResult.created} color={BRAND.green} />
                <StatCard label="Failed" value={seedResult.failed} color="#ef4444" />
                <StatCard label="Total rows" value={csvRows.length} color={BRAND.muted} />
              </Box>

              {seedResult.errors.length > 0 && (
                <>
                  <Typography variant="subtitle2" fontWeight={600} mb={1}>
                    Rows with validation errors
                  </Typography>
                  <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={{ borderRadius: 2, mb: 3, maxHeight: 320, overflow: 'auto' }}
                  >
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow sx={{ bgcolor: BRAND.surface }}>
                          <TableCell sx={{ fontWeight: 600, width: 80 }}>Row #</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Reason(s)</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {seedResult.errors.map((err) => (
                          <TableRow key={err.row}>
                            <TableCell>{err.row}</TableCell>
                            <TableCell>
                              <Box component="ul" m={0} pl={2}>
                                {err.reasons.map((r, i) => (
                                  <li key={i}>
                                    <Typography fontSize={12}>{r}</Typography>
                                  </li>
                                ))}
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              )}

              <Button variant="outlined" onClick={handleReset}>
                Start a new import
              </Button>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <Box display="flex" justifyContent="space-between" alignItems="center" py={0.25}>
      <Typography variant="body2" color={BRAND.muted}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600}>
        {value}
      </Typography>
    </Box>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: 2, p: 2, flex: 1, textAlign: 'center', borderColor: BRAND.border }}
    >
      <Typography variant="h4" fontWeight={700} color={color}>
        {value}
      </Typography>
      <Typography variant="body2" color={BRAND.muted}>
        {label}
      </Typography>
    </Paper>
  );
}
