'use client';

import { useState, useEffect, useLayoutEffect } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import { BRAND } from '@/src/styles/brand';
import {
  getAllSurveys,
  getSurveyById,
  saveInsightsConfig,
  type BackendSurvey,
  type MetricConfig,
  type InsightsConfig,
  type SurveySummary,
} from '@/src/lib/api/surveys';
import { getPublicSurveyResponses, getSurveyResponses } from '@/src/lib/api/responses';
import type { SurveyResponseRow } from '@/src/lib/api/types';
import { computeMetricValue } from './StatBar';

// ── Question extraction ───────────────────────────────────────────────────────

interface SurveyQuestion {
  name: string;
  label: string;
  type: string;
  choices: string[];
}

function extractQuestions(survey: BackendSurvey | null): SurveyQuestion[] {
  if (!survey) return [];
  const schema = survey.schema_json;
  const questions: SurveyQuestion[] = [];

  const toChoices = (raw: unknown): string[] => {
    if (!Array.isArray(raw)) return [];
    return (raw as unknown[])
      .map((c) => {
        if (typeof c === 'string') return c;
        const o = c as Record<string, unknown>;
        return String(o.text ?? o.value ?? o.label ?? '');
      })
      .filter(Boolean);
  };

  if (Array.isArray(schema.pages)) {
    for (const page of schema.pages) {
      for (const el of page.elements ?? []) {
        questions.push({
          name: el.name,
          label: (el.title as string) || el.name,
          type: (el.type as string) || (el.kind as string) || 'text',
          choices: toChoices((el as Record<string, unknown>).choices),
        });
      }
    }
  }
  if (Array.isArray(schema.questions)) {
    for (const q of schema.questions) {
      questions.push({
        name: q.id,
        label: q.question || q.id,
        type: q.type,
        choices: toChoices((q as Record<string, unknown>).choices),
      });
    }
  }
  return questions;
}

const SCALE_TYPES = new Set(['rating', 'scale', 'number']);
const CHOICE_TYPES = new Set([
  'radiogroup',
  'checkbox',
  'dropdown',
  'single_choice',
  'multi_select',
  'boolean',
]);

// ── Page ─────────────────────────────────────────────────────────────────────

export default function InsightsBuilderPage() {
  const [surveys, setSurveys] = useState<SurveySummary[]>([]);
  const [surveysLoading, setSurveysLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | ''>('');
  const [selected, setSelected] = useState<MetricConfig[]>([]);
  const [responses, setResponses] = useState<SurveyResponseRow[]>([]);
  const [responsesLoading, setResponsesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMetric, setEditingMetric] = useState<MetricConfig | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSelected((prev) => {
        const oldIndex = prev.findIndex((m) => m.id === active.id);
        const newIndex = prev.findIndex((m) => m.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  const selectedSurvey = surveys.find((s) => s.form_id === selectedId) ?? null;
  const [selectedSurveyDetail, setSelectedSurveyDetail] = useState<BackendSurvey | null>(null);
  const armedSurvey = surveys.find((s) => s.is_starred) ?? null;

  const questions = extractQuestions(selectedSurveyDetail);
  const isCurrentlyArmed = armedSurvey?.form_id === selectedId;
  const willDisarmOther = !!armedSurvey && armedSurvey.form_id !== selectedId;

  useEffect(() => {
    getAllSurveys()
      .then((d) => setSurveys(Array.isArray(d) ? d : []))
      .finally(() => setSurveysLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setSelectedSurveyDetail(null);
      setResponses([]);
      return;
    }

    getSurveyById(selectedId as number)
      .then((survey) => setSelectedSurveyDetail(survey))
      .catch(() => setSelectedSurveyDetail(null));

    setResponsesLoading(true);
    const fetcher =
      selectedSurvey?.survey_type === 'PUBLIC'
        ? getPublicSurveyResponses(selectedId as number)
        : getSurveyResponses(selectedId as number);
    fetcher
      .then((d) => setResponses(Array.isArray(d) ? d : []))
      .catch(() => setResponses([]))
      .finally(() => setResponsesLoading(false));
  }, [selectedId, selectedSurvey?.survey_type]);

  // Pre-populate from saved config
  useEffect(() => {
    if (!selectedSurveyDetail) return;
    const saved = selectedSurveyDetail.metadata?.insights_config as InsightsConfig | undefined;
    setSelected(saved?.metrics?.length ? saved.metrics : []);
  }, [selectedSurveyDetail?.form_id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async () => {
    if (!selectedSurveyDetail) return;
    setSaving(true);
    try {
      // We only save the config to the selected survey's metadata.
      // We don't need to "disarm" others because only ONE survey can be
      // starred in the DB at a time (based on your 'pin' API logic).
      const updated = await saveInsightsConfig(
        selectedSurveyDetail.form_id,
        { metrics: selected },
        selectedSurveyDetail.metadata ?? {},
      );

      setSurveys((prev) =>
        prev.map((s) => {
          if (s.form_id !== updated.form_id) return s;

          const summary = { ...updated } as Partial<BackendSurvey>;
          delete summary.schema_json;

          return summary as SurveySummary;
        }),
      );
      setSelectedSurveyDetail(updated);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ p: 4, maxWidth: 960, mx: 'auto' }}>
      <Typography variant="h5" fontWeight={700} mb={0.5} color={BRAND.text}>
        Insights Builder
      </Typography>
      <Typography variant="body2" color={BRAND.muted} mb={3}>
        Configure up to 4 stats shown to respondents after submitting.
      </Typography>

      {/* Survey selector */}
      <Box sx={{ mb: 3, maxWidth: 480 }}>
        {surveysLoading ? (
          <Box display="flex" alignItems="center" gap={1}>
            <CircularProgress size={16} />
            <Typography variant="body2" color={BRAND.muted}>
              Loading…
            </Typography>
          </Box>
        ) : (
          <FormControl fullWidth size="small">
            <InputLabel>Select survey</InputLabel>
            <Select
              value={selectedId}
              label="Select survey"
              onChange={(e) => setSelectedId(e.target.value as number)}
            >
              {surveys.map((s) => {
                const isArmed = armedSurvey?.form_id === s.form_id;
                return (
                  <MenuItem key={s.form_id} value={s.form_id}>
                    <Box display="flex" alignItems="center" gap={1} width="100%">
                      <Typography fontSize={13} sx={{ flex: 1 }}>
                        {s.title}
                      </Typography>
                      {isArmed && (
                        <Chip
                          label="Armed"
                          size="small"
                          sx={{
                            fontSize: 10,
                            bgcolor: BRAND.greenSoft,
                            color: BRAND.green,
                            fontWeight: 700,
                            border: `1px solid rgba(34,197,94,0.3)`,
                          }}
                        />
                      )}
                      <Chip label={s.status} size="small" sx={{ fontSize: 10 }} />
                    </Box>
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        )}
      </Box>

      {selectedSurvey && (
        <>
          {/* Status banners */}
          {isCurrentlyArmed && (
            <Box
              sx={{
                mb: 2,
                px: 1.5,
                py: 1,
                bgcolor: BRAND.greenSoft,
                border: `1px solid rgba(34,197,94,0.3)`,
                borderRadius: 2,
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <Typography fontSize={12} color={BRAND.green} fontWeight={600}>
                ✓ This survey is currently armed
              </Typography>
            </Box>
          )}
          {willDisarmOther && (
            <Box
              sx={{
                mb: 2,
                px: 1.5,
                py: 1,
                bgcolor: '#fffbeb',
                border: `1px solid #fbbf24`,
                borderRadius: 2,
                display: 'inline-flex',
              }}
            >
              <Typography fontSize={12} color="#92400e">
                Saving will disarm <strong>{armedSurvey!.title}</strong>
              </Typography>
            </Box>
          )}

          {/* Metrics grid */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={selected.map((m) => m.id)}
              strategy={horizontalListSortingStrategy}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
                  gap: 2,
                  mb: 3,
                }}
              >
                {selected.map((m) => (
                  <SortableMetricCard
                    key={m.id}
                    metric={m}
                    value={responsesLoading ? '…' : computeMetricValue(m, responses)}
                    onEdit={() => {
                      setEditingMetric(m);
                      setDialogOpen(true);
                    }}
                    onRemove={() => setSelected((prev) => prev.filter((x) => x.id !== m.id))}
                  />
                ))}
                {selected.length < 4 && (
                  <AddMetricCard
                    onClick={() => {
                      setEditingMetric(null);
                      setDialogOpen(true);
                    }}
                  />
                )}
              </Box>
            </SortableContext>
          </DndContext>

          <Typography fontSize={12} color={BRAND.muted} mb={2.5}>
            {responsesLoading
              ? 'Loading responses…'
              : `${responses.length} responses loaded for live preview`}
          </Typography>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving || selected.length === 0}
            sx={{
              bgcolor: BRAND.green,
              '&:hover': { bgcolor: BRAND.greenDark },
              textTransform: 'none',
              minWidth: 190,
            }}
            startIcon={
              saving ? <CircularProgress size={14} color="inherit" /> : <AutoAwesomeRoundedIcon />
            }
          >
            {savedOk
              ? 'Saved!'
              : isCurrentlyArmed
                ? 'Update armed insights'
                : 'Save & arm insights'}
          </Button>
        </>
      )}

      <AddMetricDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingMetric(null);
        }}
        questions={questions}
        editingMetric={editingMetric}
        onSave={(metric) => {
          if (editingMetric) {
            setSelected((prev) =>
              prev.map((x) =>
                x.id === editingMetric.id ? { ...metric, id: editingMetric.id } : x,
              ),
            );
          } else {
            setSelected((prev) => [...prev, metric]);
          }
        }}
      />
    </Box>
  );
}

// ── MetricCard ────────────────────────────────────────────────────────────────

// ── SortableMetricCard ────────────────────────────────────────────────────────

interface MetricCardProps {
  metric: MetricConfig;
  value: string;
  onEdit: () => void;
  onRemove: () => void;
  dragHandleListeners?: Record<string, unknown>;
}

function SortableMetricCard(props: MetricCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.metric.id,
  });
  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{ opacity: isDragging ? 0.4 : 1, height: '100%' }}
      {...attributes}
    >
      <MetricCard {...props} dragHandleListeners={listeners} />
    </Box>
  );
}

// ── MetricCard ────────────────────────────────────────────────────────────────

function MetricCard({ metric, value, onEdit, onRemove, dragHandleListeners }: MetricCardProps) {
  return (
    <Box
      onClick={onEdit}
      sx={{
        bgcolor: '#111827',
        borderRadius: 2,
        p: 2.5,
        position: 'relative',
        minHeight: 110,
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        cursor: 'pointer',
        '&:hover': { bgcolor: '#1a2235' },
        transition: 'background 0.15s',
      }}
    >
      {/* Drag handle */}
      <Box
        {...dragHandleListeners}
        onClick={(e) => e.stopPropagation()}
        sx={{
          position: 'absolute',
          top: 8,
          left: 8,
          color: 'rgba(255,255,255,0.25)',
          cursor: 'grab',
          '&:active': { cursor: 'grabbing' },
          '&:hover': { color: 'rgba(255,255,255,0.6)' },
          display: 'flex',
        }}
      >
        <DragIndicatorRoundedIcon sx={{ fontSize: 16 }} />
      </Box>

      {/* Remove button */}
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        sx={{
          position: 'absolute',
          top: 4,
          right: 4,
          color: 'rgba(255,255,255,0.25)',
          '&:hover': { color: '#fff' },
        }}
      >
        <CloseRoundedIcon sx={{ fontSize: 14 }} />
      </IconButton>

      <Typography
        sx={{
          fontSize: 38,
          fontWeight: 800,
          color: '#fff',
          lineHeight: 1.1,
          letterSpacing: '-1px',
          fontVariantNumeric: 'tabular-nums',
          mb: 0.75,
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          fontSize: 11,
          color: 'rgba(255,255,255,0.5)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}
      >
        {metric.label}
      </Typography>
    </Box>
  );
}

// ── AddMetricCard ─────────────────────────────────────────────────────────────

function AddMetricCard({ onClick }: { onClick: () => void }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        border: `2px dashed ${BRAND.border}`,
        borderRadius: 2,
        minHeight: 110,
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.5,
        cursor: 'pointer',
        color: BRAND.muted,
        transition: 'all 0.15s',
        '&:hover': { borderColor: BRAND.green, color: BRAND.green, bgcolor: BRAND.greenSoft },
      }}
    >
      <AddRoundedIcon />
      <Typography fontSize={13} fontWeight={500}>
        Add metric
      </Typography>
    </Box>
  );
}

// ── AddMetricDialog ───────────────────────────────────────────────────────────

function autoLabel(agg: 'pct_choice' | 'option_count', values: string[]): string {
  if (values.length === 0) return '';
  const joined = values.map((v) => v.slice(0, 25)).join(' + ');
  return agg === 'pct_choice' ? `% ${joined}` : joined;
}

function AddMetricDialog({
  open,
  onClose,
  questions,
  editingMetric,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  questions: SurveyQuestion[];
  editingMetric: MetricConfig | null;
  onSave: (metric: MetricConfig) => void;
}) {
  const [selectedQ, setSelectedQ] = useState<SurveyQuestion | 'total' | null>(null);
  const [agg, setAgg] = useState<'pct_choice' | 'option_count'>('pct_choice');
  const [choiceValues, setChoiceValues] = useState<string[]>([]);
  const [label, setLabel] = useState('');

  // Populate state when dialog opens
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    if (!open) return;
    if (!editingMetric) {
      setSelectedQ(null);
      setAgg('pct_choice');
      setChoiceValues([]);
      setLabel('');
      return;
    }
    // Pre-populate from existing metric
    setLabel(editingMetric.label);
    if (editingMetric.type === 'total_volume') {
      setSelectedQ('total');
      setAgg('pct_choice');
      setChoiceValues([]);
    } else if (editingMetric.type === 'avg_scale') {
      const q = questions.find((q) => q.name === editingMetric.questionName) ?? null;
      setSelectedQ(q);
      setAgg('pct_choice');
      setChoiceValues([]);
    } else {
      const q = questions.find((q) => q.name === editingMetric.questionName) ?? null;
      setSelectedQ(q);
      setAgg(editingMetric.type === 'pct_choice' ? 'pct_choice' : 'option_count');
      setChoiceValues(
        editingMetric.choiceValues ??
          (editingMetric.choiceValue ? [editingMetric.choiceValue] : []),
      );
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  /* eslint-enable react-hooks/set-state-in-effect */

  const pickQuestion = (q: SurveyQuestion | 'total') => {
    setSelectedQ(q);
    setChoiceValues([]);
    if (q === 'total') {
      setLabel('Survey Responses');
    } else if (SCALE_TYPES.has(q.type)) {
      setLabel(`Avg. ${q.label.replace(/^\d+[a-z]?\.\s*/i, '').slice(0, 40)}`);
    } else {
      setLabel('');
    }
  };

  const toggleChoice = (choice: string) => {
    setChoiceValues((prev) => {
      const next = prev.includes(choice) ? prev.filter((c) => c !== choice) : [...prev, choice];
      setLabel(autoLabel(agg, next));
      return next;
    });
  };

  // Update label when agg changes and choices already picked
  /* eslint-disable react-hooks/set-state-in-effect */
  useLayoutEffect(() => {
    if (choiceValues.length === 0) return;
    setLabel(autoLabel(agg, choiceValues));
  }, [agg]); // eslint-disable-line react-hooks/exhaustive-deps
  /* eslint-enable react-hooks/set-state-in-effect */

  const isScale = selectedQ !== null && selectedQ !== 'total' && SCALE_TYPES.has(selectedQ.type);
  const isChoice = selectedQ !== null && selectedQ !== 'total' && CHOICE_TYPES.has(selectedQ.type);

  const canSave =
    selectedQ !== null &&
    (selectedQ === 'total' || isScale || (isChoice && choiceValues.length > 0));

  const handleSave = () => {
    if (!canSave) return;
    const id = `metric_${Date.now()}`;
    let metric: MetricConfig;

    if (selectedQ === 'total') {
      metric = { id, type: 'total_volume', label: label || 'Survey Responses', suffix: '+' };
    } else if (isScale) {
      metric = { id, type: 'avg_scale', label, questionName: selectedQ!.name, unit: '/ 5' };
    } else {
      metric = {
        id,
        type: agg,
        label: label || choiceValues.join(' + '),
        questionName: (selectedQ as SurveyQuestion).name,
        choiceValues,
        ...(agg === 'pct_choice' ? { suffix: '%' } : {}),
      };
    }

    onSave(metric);
    onClose();
  };

  const measurableQuestions = questions.filter(
    (q) => SCALE_TYPES.has(q.type) || (CHOICE_TYPES.has(q.type) && q.choices.length > 0),
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography fontWeight={700} fontSize={16}>
            {editingMetric ? 'Edit metric' : 'Add a metric'}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 0 }}>
        {/* Question list */}
        <Typography
          fontSize={11}
          fontWeight={700}
          letterSpacing="0.08em"
          textTransform="uppercase"
          color={BRAND.muted}
          mb={1}
        >
          Question
        </Typography>
        <Box
          sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 2, overflow: 'hidden', mb: 2.5 }}
        >
          <QuestionRow
            label="Total Responses"
            sublabel="Count of all submissions"
            selected={selectedQ === 'total'}
            onClick={() => pickQuestion('total')}
            isLast={measurableQuestions.length === 0}
          />
          {measurableQuestions.map((q, i) => (
            <QuestionRow
              key={q.name}
              label={q.label.replace(/^\d+[a-z]?\.\s*/i, '')}
              sublabel={q.type}
              selected={
                selectedQ !== 'total' && (selectedQ as SurveyQuestion | null)?.name === q.name
              }
              onClick={() => pickQuestion(q)}
              isLast={i === measurableQuestions.length - 1}
            />
          ))}
        </Box>

        {/* Aggregation config */}
        {selectedQ !== null && (
          <>
            <Divider sx={{ mb: 2 }} />

            {selectedQ === 'total' && (
              <Typography fontSize={13} color={BRAND.muted} mb={2}>
                Shows the total number of responses submitted.
              </Typography>
            )}

            {isScale && (
              <Typography fontSize={13} color={BRAND.muted} mb={2}>
                Shows the average numerical rating across all responses.
              </Typography>
            )}

            {isChoice && (
              <>
                <Box sx={{ mb: 2 }}>
                  <Typography
                    fontSize={11}
                    fontWeight={700}
                    letterSpacing="0.08em"
                    textTransform="uppercase"
                    color={BRAND.muted}
                    mb={1}
                  >
                    Aggregation
                  </Typography>
                  <ToggleButtonGroup
                    value={agg}
                    exclusive
                    onChange={(_, v) => {
                      if (v) setAgg(v);
                    }}
                    size="small"
                  >
                    <ToggleButton
                      value="pct_choice"
                      sx={{ textTransform: 'none', fontSize: 12, px: 2 }}
                    >
                      % Percentage
                    </ToggleButton>
                    <ToggleButton
                      value="option_count"
                      sx={{ textTransform: 'none', fontSize: 12, px: 2 }}
                    >
                      # Count
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>

                <Typography
                  fontSize={11}
                  fontWeight={700}
                  letterSpacing="0.08em"
                  textTransform="uppercase"
                  color={BRAND.muted}
                  mb={1}
                >
                  Options to track{' '}
                  <Typography component="span" fontSize={10} color={BRAND.muted}>
                    (select one or more)
                  </Typography>
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
                  {(selectedQ as SurveyQuestion).choices.map((c) => {
                    const active = choiceValues.includes(c);
                    return (
                      <Chip
                        key={c}
                        label={c}
                        size="small"
                        onClick={() => toggleChoice(c)}
                        sx={{
                          cursor: 'pointer',
                          fontSize: 12,
                          bgcolor: active ? BRAND.greenSoft : undefined,
                          border: active ? `1px solid rgba(34,197,94,0.3)` : undefined,
                          color: active ? BRAND.green : undefined,
                          fontWeight: active ? 700 : 400,
                        }}
                      />
                    );
                  })}
                </Box>
              </>
            )}

            <Typography
              fontSize={11}
              fontWeight={700}
              letterSpacing="0.08em"
              textTransform="uppercase"
              color={BRAND.muted}
              mb={1}
            >
              Label
            </Typography>
            <TextField
              size="small"
              fullWidth
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Metric label…"
            />
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: BRAND.muted }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={!canSave}
          onClick={handleSave}
          sx={{
            textTransform: 'none',
            bgcolor: BRAND.green,
            '&:hover': { bgcolor: BRAND.greenDark },
          }}
        >
          {editingMetric ? 'Save changes' : 'Add metric'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── QuestionRow ───────────────────────────────────────────────────────────────

function QuestionRow({
  label,
  sublabel,
  selected,
  onClick,
  isLast,
}: {
  label: string;
  sublabel: string;
  selected: boolean;
  onClick: () => void;
  isLast: boolean;
}) {
  return (
    <>
      <Box
        onClick={onClick}
        sx={{
          px: 2,
          py: 1.5,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: selected ? BRAND.greenSoft : 'transparent',
          '&:hover': { bgcolor: selected ? BRAND.greenSoft : 'rgba(0,0,0,0.025)' },
        }}
      >
        <Box
          sx={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            flexShrink: 0,
            bgcolor: selected ? BRAND.green : 'transparent',
            border: selected ? 'none' : `1.5px solid ${BRAND.border}`,
          }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            fontSize={13}
            fontWeight={selected ? 600 : 400}
            color={selected ? BRAND.text : '#374151'}
            noWrap
          >
            {label}
          </Typography>
          <Typography fontSize={11} color={BRAND.muted}>
            {sublabel}
          </Typography>
        </Box>
      </Box>
      {!isLast && <Divider />}
    </>
  );
}
