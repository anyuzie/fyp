'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Stack,
  Typography,
  CircularProgress,
  Button,
  Divider,
  Chip,
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { BRAND } from '@/src/styles/brand';
import { getSurveyById } from '@/src/lib/api/surveys';
import { getSurveyResponseById } from '@/src/lib/api/responses';
import type { BackendSurvey } from '@/src/lib/api/surveys';
import { FadeIn } from '@/src/components/layouts/FadeIn';

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------
interface SurveyElement {
  id?: string;
  name?: string;
  kind?: string;
  type?: string;
  title?: string;
  prompt?: string;
  question?: string;
  description?: string;
  options?: { id: string; label: string }[];
  choices?: { value: string; text: string }[] | string[];
  min?: number;
  max?: number;
  [key: string]: unknown;
}

interface SurveyPage {
  name?: string;
  title?: string;
  description?: string;
  elements?: SurveyElement[];
  questions?: SurveyElement[];
}

interface MappedQuestion {
  id: string;
  label: string;
  description?: string;
  options: { id: string; label: string }[] | null;
  kind: string;
}

interface MappedSection {
  id: string;
  title: string;
  questions: MappedQuestion[];
}

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------
function extractSections(survey: BackendSurvey): MappedSection[] {
  const schema = survey.schema_json as {
    questions?: SurveyElement[];
    pages?: SurveyPage[];
  };

  let pages: SurveyPage[] = schema?.pages ?? [];
  if (pages.length === 0 && schema?.questions) {
    pages = [{ name: 'page1', elements: schema.questions }];
  }

  return pages.map((page, idx) => ({
    id: page.name ?? `page_${idx}`,
    title: page.title ?? `Section ${idx + 1}`,
    questions: (page.elements ?? page.questions ?? []).map((el) => {
      let options: { id: string; label: string }[] | null = null;
      if (el.options) {
        options = el.options;
      } else if (el.choices) {
        options = (el.choices as (string | { value: string; text: string })[]).map((c) =>
          typeof c === 'string' ? { id: c, label: c } : { id: c.value, label: c.text },
        );
      }
      return {
        id: String(el.id ?? el.name ?? `q_${Math.random()}`),
        label: String(el.title ?? el.prompt ?? el.question ?? el.name ?? ''),
        description: el.description as string | undefined,
        options,
        kind: String(el.kind ?? el.type ?? 'short_text'),
      };
    }),
  }));
}

function formatDate(dateString?: string) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

// ---------------------------------------------------------------------------
// ANSWERED QUESTION — shows the question + parent's answer highlighted
// ---------------------------------------------------------------------------
function AnsweredQuestion({
  question,
  answer,
  index,
}: {
  question: MappedQuestion;
  answer: unknown;
  index: number;
}) {
  const answerStr =
    answer !== undefined && answer !== null && answer !== '' ? String(answer) : null;

  return (
    <Box sx={{ mb: 0 }}>
      {/* Question prompt */}
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', mb: 1.5 }}>
        <Box
          sx={{
            flexShrink: 0,
            width: 24,
            height: 24,
            borderRadius: '50%',
            bgcolor: 'rgba(11,187,7,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mt: 0.25,
          }}
        >
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: BRAND.green }}>
            {index + 1}
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 600, color: '#111827', lineHeight: 1.4 }}>
            {question.label}
          </Typography>
          {question.description && (
            <Typography sx={{ fontSize: 13, color: '#6C8270', mt: 0.5 }}>
              {question.description}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Answer */}
      <Box sx={{ ml: 4.5 }}>
        {answerStr === null ? (
          <Box
            sx={{
              px: 2,
              py: 1.5,
              borderRadius: 2,
              border: `1px dashed ${BRAND.border}`,
              bgcolor: '#fafafa',
            }}
          >
            <Typography sx={{ fontSize: 13, color: '#9ca3af', fontStyle: 'italic' }}>
              Not answered
            </Typography>
          </Box>
        ) : question.options ? (
          // Multiple choice — highlight selected option
          <Stack spacing={1}>
            {question.options.map((opt) => {
              const isSelected = opt.id === answerStr || opt.label === answerStr;
              return (
                <Box
                  key={opt.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 2,
                    py: 1.25,
                    borderRadius: 2,
                    border: isSelected ? `2px solid ${BRAND.green}` : `1px solid ${BRAND.border}`,
                    bgcolor: isSelected ? 'rgba(11,187,7,0.06)' : '#fafafa',
                    transition: 'all 0.15s',
                  }}
                >
                  {/* Radio indicator */}
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      flexShrink: 0,
                      border: isSelected ? `5px solid ${BRAND.green}` : `2px solid ${BRAND.border}`,
                      bgcolor: isSelected ? '#fff' : 'transparent',
                      transition: 'all 0.15s',
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: isSelected ? 600 : 400,
                      color: isSelected ? BRAND.greenDark : '#374151',
                    }}
                  >
                    {opt.label}
                  </Typography>
                  {isSelected && (
                    <Box sx={{ ml: 'auto' }}>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={BRAND.green}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </Box>
                  )}
                </Box>
              );
            })}
          </Stack>
        ) : (
          // Free text / scale — just show the value
          <Box
            sx={{
              px: 2,
              py: 1.5,
              borderRadius: 2,
              border: `2px solid ${BRAND.green}`,
              bgcolor: 'rgba(11,187,7,0.04)',
            }}
          >
            <Typography sx={{ fontSize: 14, color: '#111827', fontWeight: 500 }}>
              {answerStr}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// PAGE
// ---------------------------------------------------------------------------
export default function ParentSurveyResultsPage() {
  const params = useParams();
  const router = useRouter();
  const responseId = params?.responseId as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [survey, setSurvey] = useState<BackendSurvey | null>(null);
  const [sections, setSections] = useState<MappedSection[]>([]);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [submittedAt, setSubmittedAt] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!responseId) {
      setError('No response ID provided');
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);

        // Fetch the specific response
        const response = await getSurveyResponseById(Number(responseId));
        setAnswers((response.responses as Record<string, unknown>) ?? {});
        setSubmittedAt(response.created_at as string | undefined);

        // Fetch the survey schema using the form_id from the response
        const surveyData = await getSurveyById(Number(response.form_id));
        setSurvey(surveyData);
        setSections(extractSections(surveyData));
      } catch (e) {
        console.error(e);
        setError(e instanceof Error ? e.message : 'Failed to load your results.');
      } finally {
        setLoading(false);
      }
    })();
  }, [responseId]);

  if (loading) {
    return (
      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}
      >
        <CircularProgress sx={{ color: BRAND.green }} />
      </Box>
    );
  }

  if (error || !survey) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error">{error ?? 'Results not found.'}</Typography>
        <Button onClick={() => router.back()} sx={{ mt: 2 }}>
          Go back
        </Button>
      </Box>
    );
  }

  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0);
  const answeredCount = sections.reduce(
    (sum, s) =>
      sum +
      s.questions.filter(
        (q) => answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== '',
      ).length,
    0,
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f9fafb', pb: 8 }}>
      <Container maxWidth="md" sx={{ pt: 4 }}>
        <FadeIn delay={0}>
          <Stack spacing={3}>
            {/* Back button */}
            <Box>
              <Button
                startIcon={<ArrowBackRoundedIcon />}
                onClick={() => router.push('/parent/surveys')}
                sx={{
                  color: '#6C8270',
                  textTransform: 'none',
                  fontWeight: 500,
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.04)', color: '#111827' },
                }}
              >
                Back to my surveys
              </Button>
            </Box>

            {/* Header card */}
            <Box
              sx={{
                p: 3,
                bgcolor: 'white',
                border: `1px solid ${BRAND.border}`,
                borderRadius: 3,
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
              }}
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
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontSize: 22, fontWeight: 700, color: '#111827', mb: 0.5 }}>
                    {survey.title}
                  </Typography>
                  {survey.description && (
                    <Typography sx={{ fontSize: 14, color: '#6C8270', mb: 1.5 }}>
                      {survey.description}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                    <Chip
                      label="Completed"
                      size="small"
                      sx={{
                        bgcolor: 'rgba(11,187,7,0.15)',
                        color: BRAND.greenDark,
                        fontWeight: 600,
                        fontSize: 12,
                        height: 24,
                      }}
                    />
                    {submittedAt && (
                      <Typography sx={{ fontSize: 13, color: '#9ca3af' }}>
                        Submitted {formatDate(submittedAt)}
                      </Typography>
                    )}
                    <Typography sx={{ fontSize: 13, color: '#9ca3af' }}>
                      · {answeredCount} of {totalQuestions} questions answered
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Sections */}
            {sections.map((section) => (
              <Box
                key={section.id}
                sx={{
                  bgcolor: 'white',
                  border: `1px solid ${BRAND.border}`,
                  borderRadius: 3,
                  overflow: 'hidden',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                }}
              >
                {/* Section header */}
                <Box
                  sx={{
                    px: 3,
                    py: 2,
                    borderBottom: `1px solid ${BRAND.border}`,
                    bgcolor: '#fafafa',
                  }}
                >
                  <Typography sx={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>
                    {section.title}
                  </Typography>
                </Box>

                {/* Questions */}
                <Box sx={{ px: 3, py: 3 }}>
                  <Stack spacing={3} divider={<Divider sx={{ borderColor: '#f3f4f6' }} />}>
                    {section.questions.map((q, idx) => (
                      <AnsweredQuestion
                        key={q.id}
                        question={q}
                        answer={answers[q.id]}
                        index={idx}
                      />
                    ))}
                  </Stack>
                </Box>
              </Box>
            ))}
          </Stack>
        </FadeIn>
      </Container>
    </Box>
  );
}
