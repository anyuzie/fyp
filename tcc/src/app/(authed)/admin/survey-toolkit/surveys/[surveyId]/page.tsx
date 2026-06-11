'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Checkbox,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  CircularProgress,
  Chip,
  Divider,
  Button,
  Paper,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { BRAND } from '@/src/styles/brand';
import { Section, QuestionKind } from '@/src/types/question';
import { getSurveyById } from '@/src/lib/api/surveys';
import type { BackendSurvey } from '@/src/lib/api/surveys';
import { ensureSurveyJSFormat } from '@/src/lib/schema-transformer';
import {
  getSurveyResponses,
  deleteSurveyResponse,
  deleteSurveyResponses,
  deleteAllSurveyResponses,
} from '@/src/lib/api/responses';
import type { SurveyResponseWithUser } from '@/src/lib/api/types';
import type { SurveyDesignSettings } from '@/src/types/design';
import {
  mapDesignToContainerStyle,
  mapDesignToCardStyle,
  mapDesignToDividerStyle,
  spacingToCardPadding,
} from '@/src/utils/designStyleMapper';

// ── Types ────────────────────────────────────────────────────────────────────

interface SurveyElement {
  id?: string;
  name?: string;
  kind?: string;
  type?: string;
  displayVariant?: string;
  inputType?: string;
  title?: string;
  prompt?: string;
  question?: string;
  description?: string;
  isRequired?: boolean;
  required?: boolean;
  rateMin?: number;
  rateMax?: number;
  rateStep?: number;
  columns?: { value: string; text?: string }[];
  options?: { id: string; label: string }[];
  choices?: { value: string; text: string }[] | string[];
  placeholder?: string;
  rows?: number | { value: string; text?: string }[];
  min?: number;
  max?: number;
  step?: number;
  imageUrl?: string;
  [key: string]: unknown;
}

interface SurveyPage {
  name?: string;
  title?: string;
  description?: string;
  infoOnly?: boolean;
  elements?: SurveyElement[];
  questions?: SurveyElement[];
}

interface SurveySchema {
  pages?: SurveyPage[];
  elements?: SurveyElement[];
  questions?: SurveyElement[];
  design?: SurveyDesignSettings;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function mapSurveyTypeToKind(element: SurveyElement): QuestionKind {
  if (
    element.kind === 'text_card' ||
    element.kind === 'card' ||
    element.displayVariant === 'card'
  ) {
    return 'card';
  }

  if (element.kind) {
    return element.kind as QuestionKind;
  }

  if (element.inputType === 'number') return 'number';
  if (element.inputType === 'date') return 'date';

  switch (element.type) {
    case 'checkbox':
      return 'multi_select';
    case 'radiogroup':
    case 'dropdown':
    case 'boolean':
      return 'single_choice';
    case 'matrix':
      return 'matrix';
    case 'text':
      if (element.inputType === 'number') return 'number';
      if (element.inputType === 'date') return 'date';
      return 'short_text';
    case 'comment':
      return 'long_text';
    case 'rating':
      return 'scale';
    default:
      return 'short_text';
  }
}

function mapBackendSurveyToSections(survey: BackendSurvey): {
  title: string;
  description?: string;
  status: string;
  createdAt?: string;
  sections: Section[];
  design?: SurveyDesignSettings;
} {
  const schema = ensureSurveyJSFormat(survey.schema_json || {}) as unknown as SurveySchema;

  let pages: SurveyPage[] = schema.pages || [];
  if (pages.length === 0 && (schema.elements || schema.questions)) {
    pages = [{ name: 'page1', infoOnly: false, elements: schema.elements || schema.questions }];
  }

  const sections: Section[] = pages.map((page, idx) => ({
    id: page.name || `page_${idx}`,
    title: page.title || `Section ${idx + 1}`,
    description: page.description,
    infoOnly: Boolean(page.infoOnly),
    questions: (page.elements || page.questions || []).map((el: SurveyElement) => {
      let mappedOptions = el.options;
      if (!mappedOptions && el.choices) {
        mappedOptions = el.choices.map((c) =>
          typeof c === 'string' ? { id: c, label: c } : { id: c.value, label: c.text },
        );
      }

      const textAreaRows = typeof el.rows === 'number' ? el.rows : undefined;
      const matrixRows = Array.isArray(el.rows) ? el.rows : undefined;

      return {
        id: el.id || el.name || `q_${Math.random()}`,
        kind: mapSurveyTypeToKind(el),
        prompt: el.title || el.prompt || el.question || el.name || '',
        description: el.description,
        imageUrl: el.imageUrl,
        required: Boolean(el.isRequired || el.required),
        config: {
          options: mappedOptions,
          placeholder:
            typeof el.placeholder === 'string'
              ? el.placeholder
              : el.inputType === 'date'
                ? 'YYYY-MM-DD'
                : el.inputType === 'number'
                  ? '0'
                  : undefined,
          rows: textAreaRows,
          //           placeholder: el.placeholder as string,
          // rows: typeof el.rows === 'number' ? el.rows : undefined,
          min: el.rateMin ?? el.min,
          max: el.rateMax ?? el.max,
          step: el.rateStep ?? el.step,
          matrixRows,
          matrixColumns: el.columns,
        },
      };
    }),
  }));

  return {
    title: survey.title,
    description: survey.description,
    status: survey.status,
    createdAt: survey.created_at,
    sections,
    design: schema.design,
  };
}

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  open: { bg: 'rgba(245, 158, 11, 0.1)', text: '#b45309', label: 'Open' },
  ready: { bg: 'rgba(11, 187, 7, 0.15)', text: '#50ab72', label: 'Ready' },
  closed: { bg: '#F8FCF9', text: '#6C8270', label: 'Closed' },
  draft: { bg: 'rgba(59, 130, 246, 0.1)', text: '#2563eb', label: 'Draft' },
};

function formatDate(dateString?: string) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Read-only question renderer ────────────────────────────────────────────────
// Renders each question as a visual-only preview — no inputs are interactive.

function ReadOnlyQuestion({
  question,
  design,
}: {
  question: Section['questions'][number];
  design?: SurveyDesignSettings;
}) {
  const { kind, prompt, description, required, config } = question;
  const isTextCard = kind === 'card';

  const questionFont = design
    ? {
        fontFamily: `'${design.questionFontFamily}', sans-serif`,
        fontSize: `${design.questionFontSize}px`,
      }
    : { fontSize: 15 };

  return (
    <Box sx={{ mb: 3 }}>
      {!isTextCard && (
        <>
          <Typography
            sx={{
              fontWeight: 600,
              mb: 0.5,
              color: design?.primaryColor || '#111827',
              ...questionFont,
            }}
          >
            {prompt}
            {required && (
              <Box component="span" sx={{ color: BRAND.green, ml: 0.5, fontWeight: 700 }}>
                *
              </Box>
            )}
          </Typography>
          {description && (
            <Typography sx={{ fontSize: 13, color: '#6C8270', mb: 1 }}>{description}</Typography>
          )}
        </>
      )}

      {isTextCard && (
        <Box
          sx={{
            mt: 1,
            fontWeight: 600,
            mb: 0.5,
            color: design?.primaryColor || '#111827',
            ...questionFont,
          }}
        >
          {prompt ? (
            <Typography
              sx={{ color: design?.primaryColor || BRAND.green, ml: 0.5, fontWeight: 700 }}
            >
              {prompt}
            </Typography>
          ) : null}
          {description ? (
            <Typography
              sx={{
                mt: prompt ? 1 : 0,
                fontSize: 14,
                color: '#374151',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
              }}
            >
              {description}
            </Typography>
          ) : null}
        </Box>
      )}

      {question.imageUrl && (
        <Box
          sx={{
            mt: 1,
            mb: 2,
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

      {/* Render a visual placeholder based on question kind */}
      {(kind === 'single_choice' || kind === 'multi_select') && config?.options && (
        <Stack spacing={1} sx={{ mt: 1 }}>
          {config.options.map((opt) => (
            <Box
              key={opt.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 1.5,
                py: 1,
                border: `1px solid ${BRAND.border}`,
                borderRadius: 2,
                bgcolor: '#fafafa',
              }}
            >
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: kind === 'single_choice' ? '50%' : 1,
                  border: `2px solid ${design?.primaryColor || BRAND.border}`,
                  flexShrink: 0,
                }}
              />
              <Typography sx={{ color: '#374151', ...questionFont }}>{opt.label}</Typography>
            </Box>
          ))}
        </Stack>
      )}

      {(kind === 'short_text' || kind === 'long_text' || kind === 'number' || kind === 'date') && (
        <Box
          sx={{
            mt: 1,
            px: 2,
            py: kind === 'long_text' ? 2 : 1.5,
            border: `1px solid ${BRAND.border}`,
            borderRadius: 2,
            bgcolor: '#fafafa',
            minHeight: kind === 'long_text' ? 80 : 'auto',
          }}
        >
          <Typography sx={{ color: '#9ca3af', fontStyle: 'italic', ...questionFont }}>
            {config?.placeholder ||
              (kind === 'long_text'
                ? 'Long answer text'
                : kind === 'date'
                  ? 'Date'
                  : 'Your answer')}
          </Typography>
        </Box>
      )}

      {kind === 'scale' && (
        <Box sx={{ mt: 2, px: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography sx={{ color: 'text.secondary', whiteSpace: 'nowrap', ...questionFont }}>
              {config?.minRateDescription || config?.min || 1}
            </Typography>

            <Box
              sx={{
                position: 'relative',
                flex: 1,
                height: 28,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  left: 6,
                  right: 6,
                  top: '50%',
                  height: 3,
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(0,0,0,0.12)',
                  borderRadius: 999,
                }}
              />
              <Box
                sx={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Box
                    key={i}
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      border: '2px solid',
                      borderColor: BRAND.border,
                      bgcolor: 'white',
                    }}
                  />
                ))}
              </Box>
            </Box>

            <Typography sx={{ color: 'text.secondary', whiteSpace: 'nowrap', ...questionFont }}>
              {config?.maxRateDescription || config?.max || 5}
            </Typography>
          </Box>
        </Box>
      )}

      {kind === 'matrix' && config?.matrixRows && config?.matrixColumns && (
        <Box
          sx={{ mt: 1, border: `1px solid ${BRAND.border}`, borderRadius: 2.5, overflowX: 'auto' }}
        >
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#fafafa' }}>
                <TableCell />
                {config.matrixColumns.map((col) => (
                  <TableCell
                    key={col.value}
                    align="center"
                    sx={{ fontWeight: 700, ...questionFont }}
                  >
                    {col.text || col.value}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {config.matrixRows.map((row) => (
                <TableRow key={row.value}>
                  <TableCell sx={{ fontWeight: 600, ...questionFont }}>
                    {row.text || row.value}
                  </TableCell>
                  {config.matrixColumns!.map((col) => (
                    <TableCell key={col.value} align="center">
                      <Box
                        sx={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          border: `2px solid ${BRAND.border}`,
                          mx: 'auto',
                        }}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {kind === 'number' && (
        <Box
          sx={{
            mt: 1,
            px: 2,
            py: 1.5,
            border: `1px solid ${BRAND.border}`,
            borderRadius: 2,
            bgcolor: '#fafafa',
          }}
        >
          <Typography sx={{ fontSize: 13, color: '#9ca3af', fontStyle: 'italic' }}>
            {config?.placeholder || '0'}
          </Typography>
        </Box>
      )}

      {kind === 'date' && (
        <Box
          sx={{
            mt: 1,
            px: 2,
            py: 1.5,
            border: `1px solid ${BRAND.border}`,
            borderRadius: 2,
            bgcolor: '#fafafa',
          }}
        >
          <Typography sx={{ fontSize: 13, color: '#9ca3af', fontStyle: 'italic' }}>
            {config?.placeholder || 'YYYY-MM-DD'}
          </Typography>
        </Box>
      )}

      {kind === 'matrix' && (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ mt: 1.5, border: `1px solid ${BRAND.border}`, borderRadius: 2, overflow: 'hidden' }}
        >
          <Table size="small" sx={{ minWidth: 520 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#fafafa' }}>
                <TableCell />
                {(config?.matrixColumns ?? []).map((col) => (
                  <TableCell key={col.value} align="center" sx={{ fontWeight: 700, fontSize: 12 }}>
                    {col.text ?? col.value}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {(config?.matrixRows ?? []).map((row) => (
                <TableRow key={row.value}>
                  <TableCell sx={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>
                    {row.text ?? row.value}
                  </TableCell>
                  {(config?.matrixColumns ?? []).map((col) => (
                    <TableCell key={`${row.value}_${col.value}`} align="center">
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          border: `2px solid ${BRAND.border}`,
                          mx: 'auto',
                        }}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

// ── Page Component ─────────────────────────────────────────────────────────────

export default function SurveyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const surveyId = params?.surveyId as string;

  const [loading, setLoading] = useState(true);
  const [survey, setSurvey] = useState<BackendSurvey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [copied, setCopied] = useState(false);

  // Response management
  const [responses, setResponses] = useState<SurveyResponseWithUser[]>([]);
  const [responsesLoading, setResponsesLoading] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<'selected' | 'all' | null>(null);
  const [deleting, setDeleting] = useState(false);

  const surveyData = survey ? mapBackendSurveyToSections(survey) : null;

  const shareableLink =
    survey?.share_token && typeof window !== 'undefined'
      ? `${window.location.origin}/surveys/respond/${survey.share_token}`
      : null;

  const handleCopyLink = async () => {
    if (!shareableLink) return;

    try {
      await navigator.clipboard.writeText(shareableLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy shareable link:', err);
    }
  };
  useEffect(() => {
    if (!surveyId) return;

    const id = Number(surveyId);
    if (!Number.isFinite(id)) {
      setError('Invalid survey ID');
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const response = await getSurveyById(id);
        setSurvey(response);
      } catch (e) {
        console.error(e);
        setError('Failed to load survey.');
      } finally {
        setLoading(false);
      }
    })();
  }, [surveyId]);

  const loadResponses = useCallback(async () => {
    const id = Number(surveyId);
    if (!Number.isFinite(id)) return;
    setResponsesLoading(true);
    try {
      const data = await getSurveyResponses(id);
      setResponses(Array.isArray(data) ? data : []);
      setSelected(new Set());
    } finally {
      setResponsesLoading(false);
    }
  }, [surveyId]);

  useEffect(() => {
    loadResponses();
  }, [loadResponses]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget === 'all') {
        await deleteAllSurveyResponses(Number(surveyId));
      } else {
        if (selected.size === 1) {
          await deleteSurveyResponse(Array.from(selected)[0]);
        } else {
          await deleteSurveyResponses(Array.from(selected));
        }
      }
      await loadResponses();
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const toggleSelect = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const toggleSelectAll = () =>
    setSelected(
      selected.size === responses.length ? new Set() : new Set(responses.map((r) => r.response_id)),
    );

  if (loading) {
    return (
      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}
      >
        <CircularProgress sx={{ color: BRAND.green }} />
      </Box>
    );
  }

  if (error || !surveyData) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error">{error ?? 'Survey not found.'}</Typography>
        <Button onClick={() => router.back()} sx={{ mt: 2 }}>
          Go back
        </Button>
      </Box>
    );
  }

  const statusStyle = statusColors[surveyData.status] ?? statusColors.closed;
  const totalQuestions = surveyData.sections.reduce((sum, s) => sum + s.questions.length, 0);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        pb: 8,
        ...(surveyData.design
          ? mapDesignToContainerStyle(surveyData.design)
          : { bgcolor: '#f9fafb' }),
      }}
    >
      <Container maxWidth="md" sx={{ pt: 4 }}>
        <Stack spacing={3}>
          {/* Back button */}
          <Box>
            <Button
              startIcon={<ArrowBackRoundedIcon />}
              onClick={() => router.push('/admin/survey-toolkit/surveys')}
              sx={{
                color: '#6C8270',
                textTransform: 'none',
                fontWeight: 500,
                '&:hover': { bgcolor: 'rgba(0,0,0,0.04)', color: '#111827' },
              }}
            >
              Back to surveys
            </Button>
          </Box>

          {/* Survey banner image (if configured) */}
          {surveyData.design?.bannerImageUrl && (
            <Box sx={{ width: '100%', height: 160, borderRadius: 3, overflow: 'hidden', mb: 2 }}>
              <Box
                component="img"
                src={surveyData.design.bannerImageUrl}
                alt="Survey banner"
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
          )}

          <Box
            sx={
              surveyData.design
                ? mapDesignToCardStyle(surveyData.design)
                : {
                    p: 3,
                    bgcolor: 'white',
                    border: `1px solid ${BRAND.border}`,
                    borderRadius: 3,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                  }
            }
          >
            <Box
              sx={{ p: surveyData.design ? spacingToCardPadding(surveyData.design.spacing) : 3 }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  {surveyData.design?.logoUrl && (
                    <Box sx={{ mb: 2 }}>
                      <Box
                        component="img"
                        src={surveyData.design.logoUrl}
                        alt="Survey logo"
                        sx={{ maxHeight: 60, objectFit: 'contain' }}
                      />
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography
                      sx={{
                        fontSize: 22,
                        fontWeight: 700,
                        color: surveyData.design?.primaryColor || '#111827',
                        mb: 0.5,
                        fontFamily: surveyData.design
                          ? `'${surveyData.design.fontFamily}', sans-serif`
                          : 'inherit',
                      }}
                    >
                      {surveyData.title}
                    </Typography>
                    {/* Read-only badge */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.75,
                        px: 1.5,
                        py: 0.75,
                        borderRadius: 2,
                        bgcolor: 'rgba(107, 114, 128, 0.08)',
                        border: '1px solid rgba(107, 114, 128, 0.15)',
                      }}
                    >
                      <LockOutlinedIcon sx={{ fontSize: 14, color: '#9ca3af' }} />
                      <Typography sx={{ fontSize: 12, color: '#9ca3af', fontWeight: 500 }}>
                        Read-only
                      </Typography>
                    </Box>
                  </Box>

                  {surveyData.description && (
                    <Typography
                      sx={{ fontSize: 14, color: '#6C8270', mb: 1.5, textAlign: 'justify' }}
                    >
                      {surveyData.description}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                    <Chip
                      label={statusStyle.label}
                      size="small"
                      sx={{
                        bgcolor: statusStyle.bg,
                        color: statusStyle.text,
                        fontWeight: 600,
                        fontSize: 12,
                        height: 24,
                        border: 'none',
                      }}
                    />
                    <Typography sx={{ fontSize: 13, color: '#9ca3af' }}>
                      Created {formatDate(surveyData.createdAt)}
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: '#9ca3af' }}>
                      · {surveyData.sections.length} section
                      {surveyData.sections.length !== 1 ? 's' : ''}
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: '#9ca3af' }}>
                      · {totalQuestions} question{totalQuestions !== 1 ? 's' : ''}
                    </Typography>
                  </Box>

                  {shareableLink && (
                    <Box sx={{ mt: 2 }}>
                      <Typography
                        sx={{ fontSize: 12, fontWeight: 700, color: '#6C8270', mb: 0.75 }}
                      >
                        Share this survey
                      </Typography>

                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'stretch',
                          gap: 1,
                          flexWrap: 'wrap',
                        }}
                      >
                        <Box
                          sx={{
                            flex: 1,
                            minWidth: 0,
                            px: 1.5,
                            py: 1.25,
                            border: `1px solid ${BRAND.border}`,
                            borderRadius: 2,
                            bgcolor: '#fafafa',
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: 13,
                              color: '#374151',
                              wordBreak: 'break-all',
                              lineHeight: 1.5,
                            }}
                          >
                            {shareableLink}
                          </Typography>
                        </Box>

                        <Button
                          variant="outlined"
                          onClick={handleCopyLink}
                          sx={{
                            textTransform: 'none',
                            borderRadius: 2,
                            borderColor: surveyData.design?.primaryColor || BRAND.border,
                            color: surveyData.design?.primaryColor || '#374151',
                            minWidth: 'fit-content',
                            px: 2,
                            '&:hover': {
                              borderColor: surveyData.design?.primaryColor || BRAND.green,
                              color: surveyData.design?.primaryColor || BRAND.green,
                              bgcolor: 'rgba(11,187,7,0.04)',
                            },
                          }}
                        >
                          {copied ? 'Copied!' : 'Copy link'}
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Section tabs (if multiple sections) */}
          {surveyData.sections.length > 1 && (
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                flexWrap: 'wrap',
                p: 1.5,
                bgcolor: 'white',
                border: `1px solid ${BRAND.border}`,
                borderRadius: 2,
              }}
            >
              {surveyData.sections.map((section, idx) => (
                <Button
                  key={section.id}
                  onClick={() => setActiveSection(idx)}
                  size="small"
                  sx={{
                    textTransform: 'none',
                    borderRadius: 2,
                    fontSize: 13,
                    fontWeight: activeSection === idx ? 600 : 400,
                    color: activeSection === idx ? BRAND.green : '#6C8270',
                    bgcolor: activeSection === idx ? 'rgba(11,187,7,0.08)' : 'transparent',
                    border:
                      activeSection === idx
                        ? `1px solid rgba(11,187,7,0.25)`
                        : '1px solid transparent',
                    '&:hover': {
                      bgcolor: 'rgba(11,187,7,0.06)',
                      color: BRAND.green,
                    },
                  }}
                >
                  {section.title}
                </Button>
              ))}
            </Box>
          )}

          {/* Questions for active section */}
          {surveyData.sections.length > 0 && (
            <Box
              sx={
                surveyData.design
                  ? mapDesignToCardStyle(surveyData.design)
                  : {
                      bgcolor: 'white',
                      border: `1px solid ${BRAND.border}`,
                      borderRadius: 3,
                      overflow: 'hidden',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                    }
              }
            >
              <Box
                sx={{ p: surveyData.design ? spacingToCardPadding(surveyData.design.spacing) : 0 }}
              >
                {/* Section header */}
                <Box
                  sx={{
                    px: 3,
                    py: 2.5,
                    borderBottom: `1px solid ${BRAND.border}`,
                    bgcolor: '#ffffff',
                    ...(surveyData.design ? mapDesignToDividerStyle(surveyData.design) : {}),
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 600,
                      fontSize: 16,
                      color: surveyData.design?.primaryColor || '#111827',
                      fontFamily: surveyData.design
                        ? `'${surveyData.design.fontFamily}', sans-serif`
                        : 'inherit',
                    }}
                  >
                    {surveyData.sections[activeSection]?.title}
                  </Typography>
                  {surveyData.sections[activeSection]?.description && (
                    <Typography sx={{ fontSize: 12, color: '#9ca3af', mt: 0.75 }}>
                      {surveyData.sections[activeSection].description}
                    </Typography>
                  )}
                </Box>

                {/* Questions */}
                <Box sx={{ px: 3, py: 3 }}>
                  {surveyData.sections[activeSection]?.questions.length === 0 ? (
                    <Typography sx={{ color: '#9ca3af', fontSize: 14, fontStyle: 'italic' }}>
                      {surveyData.sections[activeSection]?.infoOnly
                        ? 'This section is for additional information only.'
                        : 'No questions in this section.'}
                    </Typography>
                  ) : (
                    surveyData.sections[activeSection].questions.map((q, idx) => (
                      <Box key={q.id}>
                        {idx > 0 && (
                          <Divider
                            sx={
                              surveyData.design
                                ? mapDesignToDividerStyle(surveyData.design)
                                : { my: 2.5, borderColor: '#f3f4f6' }
                            }
                          />
                        )}
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                          <Box
                            sx={{
                              flexShrink: 0,
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              bgcolor: `${surveyData.design?.primaryColor || BRAND.green}14`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              mt: 0.25,
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: surveyData.design?.primaryColor || BRAND.green,
                              }}
                            >
                              {idx + 1}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <ReadOnlyQuestion question={q} design={surveyData.design} />
                          </Box>
                        </Box>
                      </Box>
                    ))
                  )}
                </Box>
              </Box>
            </Box>
          )}

          {/* Section pagination (if multiple sections) */}
          {surveyData.sections.length > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                disabled={activeSection === 0}
                onClick={() => setActiveSection((s) => s - 1)}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  borderColor: surveyData.design?.primaryColor || BRAND.border,
                  color: surveyData.design?.primaryColor || '#374151',
                }}
              >
                Previous section
              </Button>
              <Button
                variant="outlined"
                disabled={activeSection === surveyData.sections.length - 1}
                onClick={() => setActiveSection((s) => s + 1)}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  borderColor: surveyData.design?.primaryColor || BRAND.border,
                  color: surveyData.design?.primaryColor || '#374151',
                }}
              >
                Next section
              </Button>
            </Box>
          )}
          {/* ── Response Management ─────────────────────────────────────── */}
          <Box
            sx={{
              bgcolor: 'white',
              border: `1px solid ${BRAND.border}`,
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                px: 3,
                py: 2,
                borderBottom: `1px solid ${BRAND.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography fontWeight={600} fontSize={15}>
                Responses {responses.length > 0 && `(${responses.length})`}
              </Typography>
              <Box display="flex" gap={1}>
                {selected.size > 0 && (
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteRoundedIcon />}
                    onClick={() => setDeleteTarget('selected')}
                  >
                    Delete {selected.size} selected
                  </Button>
                )}
                {responses.length > 0 && (
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => setDeleteTarget('all')}
                  >
                    Delete all
                  </Button>
                )}
              </Box>
            </Box>

            {responsesLoading ? (
              <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
                <CircularProgress size={24} sx={{ color: BRAND.green }} />
              </Box>
            ) : responses.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography fontSize={14} color={BRAND.muted}>
                  No responses yet.
                </Typography>
              </Box>
            ) : (
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{ maxHeight: 400, overflow: 'auto' }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f9fafb' }}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={selected.size === responses.length}
                          indeterminate={selected.size > 0 && selected.size < responses.length}
                          onChange={toggleSelectAll}
                        />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>ID</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Submitted</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>User</TableCell>
                      <TableCell />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {responses.map((r) => (
                      <TableRow key={r.response_id} selected={selected.has(r.response_id)} hover>
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={selected.has(r.response_id)}
                            onChange={() => toggleSelect(r.response_id)}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: BRAND.muted }}>
                          #{r.response_id}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12 }}>
                          {r.created_at ? new Date(r.created_at).toLocaleString() : '—'}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: BRAND.muted }}>
                          {r.full_name ?? r.first_name ?? 'Anonymous'}
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelected(new Set([r.response_id]));
                                setDeleteTarget('selected');
                              }}
                            >
                              <DeleteRoundedIcon fontSize="small" sx={{ color: '#ef4444' }} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>

          {/* Confirm delete dialog */}
          <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
            <DialogTitle>Confirm deletion</DialogTitle>
            <DialogContent>
              <DialogContentText>
                {deleteTarget === 'all'
                  ? `Delete all ${responses.length} responses for this survey? This cannot be undone.`
                  : `Delete ${selected.size} selected response${selected.size !== 1 ? 's' : ''}? This cannot be undone.`}
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </Button>
              <Button
                color="error"
                variant="contained"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                startIcon={deleting ? <CircularProgress size={14} color="inherit" /> : null}
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Stack>
      </Container>
    </Box>
  );
}
