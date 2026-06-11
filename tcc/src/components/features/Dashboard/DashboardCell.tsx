import React, { useState, useCallback, useRef, useEffect } from 'react';
import { toPng, toBlob } from 'html-to-image';
import jsPDF from 'jspdf';
import { WidgetConfig } from '../../../types/dashboard';
import PivotTableV2 from '../visualisation/pivotTableV2';
import { addPdfHeader, type PdfMeta } from './pdfUtils';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface DashboardCellProps {
  config?: WidgetConfig;
  onApply: (pivotState: Record<string, unknown>) => void;
  onManualEdit: () => void;
  surveySchema: { fields: { label: string; id: string }[] };
  surveyResponses: { responses: Record<string, unknown> }[];
  onCardRef?: (el: HTMLDivElement | null) => void;
  pdfMeta?: PdfMeta;
}

interface PivotSuggestion {
  title: string;
  rationale: string;
  rows: string[];
  cols: string[];
  vals: string[];
  aggregatorName: string;
  rendererName: string;
}

// Message stored in frontend conversation history
interface ConversationMessage {
  role: 'user' | 'assistant';
  // Plain text content — used to build the history sent to the backend
  content: string;
  // If assistant returned a config, store it for rendering + apply
  suggestion?: PivotSuggestion;
  // If the suggestion's fields yield no data rows
  isEmpty?: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const RENDERER_ICONS: Record<string, string> = {
  'Grouped Column Chart': '📊',
  'Stacked Column Chart': '📈',
  'Grouped Bar Chart': '📊',
  'Stacked Bar Chart': '📈',
  'Line Chart': '📉',
  'Area Chart': '📐',
  'Scatter Chart': '✦',
  'Multiple Pie Chart': '🥧',
  Table: '🗂',
  'Table Heatmap': '🌡',
  'Table Col Heatmap': '🌡',
  'Table Row Heatmap': '🌡',
  // Keep legacy for backward compatibility during transition
  'Bar Chart': '📊',
  'Horizontal Bar Chart': '📊',
  'Horizontal Stacked Bar Chart': '📈',
  Heatmap: '🌡',
  __proportional_pies__: '🥧',
};

const RENDERER_DISPLAY_NAMES: Record<string, string> = {
  __proportional_pies__: 'Proportional Pie Charts',
};

const rendererLabel = (name: string) => RENDERER_DISPLAY_NAMES[name] ?? name;

const EXAMPLE_PROMPTS = [
  'Bar chart of satisfaction scores by department',
  'Heatmap of response time ratings vs channel',
  'Count of responses per recommendation choice',
];

// ---------------------------------------------------------------------------
// Empty dataset check
// Returns true if the proposed config would yield zero data rows
// ---------------------------------------------------------------------------

function isEmptyDataset(suggestion: PivotSuggestion, flatData: Record<string, unknown>[]): boolean {
  const fields = [...new Set([...suggestion.rows, ...suggestion.cols, ...suggestion.vals])];
  if (fields.length === 0) return false;

  return !flatData.some((row) =>
    fields.every((f) => {
      const v = row[f];
      return v !== null && v !== undefined && v !== '';
    }),
  );
}

// ---------------------------------------------------------------------------
// Cramér's V — pairwise correlation for categorical fields
// ---------------------------------------------------------------------------

function cramersV(data: Record<string, unknown>[], f1: string, f2: string): number {
  const rowTotals: Record<string, number> = {};
  const colTotals: Record<string, number> = {};
  const cell: Record<string, number> = {};
  let n = 0;
  for (const row of data) {
    const r = String(row[f1] ?? '').trim();
    const c = String(row[f2] ?? '').trim();
    if (!r || !c) continue;
    rowTotals[r] = (rowTotals[r] ?? 0) + 1;
    colTotals[c] = (colTotals[c] ?? 0) + 1;
    cell[`${r}|||${c}`] = (cell[`${r}|||${c}`] ?? 0) + 1;
    n++;
  }
  const R = Object.keys(rowTotals).length;
  const C = Object.keys(colTotals).length;
  if (n === 0 || R < 2 || C < 2) return 0;
  let chi2 = 0;
  for (const [r, rt] of Object.entries(rowTotals))
    for (const [c, ct] of Object.entries(colTotals)) {
      const exp = (rt * ct) / n;
      const obs = cell[`${r}|||${c}`] ?? 0;
      if (exp > 0) chi2 += (obs - exp) ** 2 / exp;
    }
  return Math.min(Math.sqrt(chi2 / (n * (Math.min(R, C) - 1))), 1);
}

function allPairCorrelations(data: Record<string, unknown>[], fields: string[]) {
  const pairs: { field1: string; field2: string; v: number; strength: string }[] = [];
  for (let i = 0; i < fields.length; i++)
    for (let j = i + 1; j < fields.length; j++) {
      const v = cramersV(data, fields[i], fields[j]);
      const strength =
        v >= 0.5
          ? 'very strong'
          : v >= 0.4
            ? 'strong'
            : v >= 0.2
              ? 'moderate'
              : v >= 0.1
                ? 'weak'
                : 'very weak';
      pairs.push({ field1: fields[i], field2: fields[j], v: Math.round(v * 100) / 100, strength });
    }
  return pairs.sort((a, b) => b.v - a.v).slice(0, 20);
}

// ---------------------------------------------------------------------------
// API helpers — thin wrappers, all logic in Express
// ---------------------------------------------------------------------------

async function fetchSuggestions(
  fieldLabels: string[],
  responseSample: Record<string, unknown>[],
  correlations: ReturnType<typeof allPairCorrelations>,
): Promise<PivotSuggestion[]> {
  try {
    const res = await fetch('/api/ai/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fieldLabels,
        responseSample: responseSample.slice(0, 20),
        correlations,
      }),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.warn('[fetchSuggestions]', errorData.error || `Server error: ${res.status}`);
      return [];
    }
    return res.json();
  } catch (err) {
    console.warn('[fetchSuggestions network error]', err);
    return [];
  }
}

async function fetchFromPrompt(
  messages: { role: string; content: string }[],
  fieldLabels: string[],
  currentPivotState: Record<string, unknown> | null,
): Promise<PivotSuggestion | null> {
  try {
    const res = await fetch('/api/ai/prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fieldLabels, messages, currentPivotState }),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.warn('[fetchFromPrompt]', errorData.error || `Server error: ${res.status}`);
      return null;
    }
    return res.json();
  } catch (err) {
    console.warn('[fetchFromPrompt network error]', err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// SuggestionCard — shared by suggestions tab and conversation
// ---------------------------------------------------------------------------

interface SuggestionCardProps {
  suggestion: PivotSuggestion;
  isSelected?: boolean;
  isEmpty?: boolean;
  onSelect?: () => void;
  onApply?: () => void; // direct apply (used in conversation)
}

const SuggestionCard = ({
  suggestion,
  isSelected,
  isEmpty,
  onSelect,
  onApply,
}: SuggestionCardProps) => (
  <div
    onClick={onSelect}
    className={`rounded-xl border-2 p-4 transition-all duration-150 ${
      onSelect ? 'cursor-pointer' : ''
    } ${
      isSelected
        ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500'
        : 'border-gray-100 bg-white hover:border-gray-300'
    }`}
  >
    <div className="flex items-start gap-3 mb-2">
      <span className="text-xl leading-none mt-0.5">
        {RENDERER_ICONS[suggestion.rendererName] ?? '📊'}
      </span>
      <div>
        <p className="text-sm font-bold text-gray-900">{suggestion.title}</p>
        <p className="text-xs text-indigo-500 font-semibold mt-0.5">
          {rendererLabel(suggestion.rendererName)} · {suggestion.aggregatorName}
        </p>
      </div>
    </div>

    <p className="text-xs text-gray-500 leading-relaxed mb-3">{suggestion.rationale}</p>

    <div className="flex flex-wrap gap-1.5 mb-3">
      {suggestion.rows.map((r) => (
        <span
          key={r}
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700"
        >
          ↕ {r}
        </span>
      ))}
      {suggestion.cols.map((c) => (
        <span
          key={c}
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-pink-100 text-pink-700"
        >
          ↔ {c}
        </span>
      ))}
      {suggestion.vals.map((v) => (
        <span
          key={v}
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700"
        >
          Σ {v}
        </span>
      ))}
    </div>

    {/* Empty dataset warning */}
    {isEmpty && (
      <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
        <span className="text-amber-500 text-sm mt-0.5">⚠️</span>
        <p className="text-xs text-amber-700 leading-relaxed">
          No responses have data for all the selected fields in this cross-section. The chart may
          render empty.
        </p>
      </div>
    )}

    {/* Direct apply button — only shown in conversation context */}
    {onApply && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onApply();
        }}
        className="w-full mt-1 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition-colors"
      >
        Apply this config →
      </button>
    )}
  </div>
);

// ---------------------------------------------------------------------------
// AI Configurator Modal
// ---------------------------------------------------------------------------

interface ConfiguratorModalProps {
  surveySchema: { fields: { label: string; id: string }[] };
  flatData: Record<string, unknown>[];
  currentPivotState: Record<string, unknown> | null;
  onApply: (pivotState: Record<string, unknown>) => void;
  onManualEdit: () => void;
  onClose: () => void;
}

const ConfiguratorModal = ({
  surveySchema,
  flatData,
  currentPivotState,
  onApply,
  onManualEdit,
  onClose,
}: ConfiguratorModalProps) => {
  const fieldLabels = surveySchema.fields.map((f) => f.label);

  // ── Suggestions tab state ─────────────────────────────────────────────────
  const [tab, setTab] = useState<'suggest' | 'prompt'>('suggest');
  const [suggestions, setSuggestions] = useState<PivotSuggestion[]>([]);
  const [suggestionEmpty, setSuggestionEmpty] = useState<boolean[]>([]);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [selected, setSelected] = useState<PivotSuggestion | null>(null);

  // ── Conversation tab state ────────────────────────────────────────────────
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [prompt, setPrompt] = useState('');
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // ── Shared ────────────────────────────────────────────────────────────────
  const [error, setError] = useState('');

  // Auto-scroll chat to bottom on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  // Load suggestions on mount — skip if schema not yet populated
  useEffect(() => {
    if (fieldLabels.length === 0) {
      setError('No survey fields found. Make sure a survey with questions is selected.');
      return;
    }
    const load = async () => {
      setLoadingSuggest(true);
      setError('');
      try {
        const correlations = allPairCorrelations(
          flatData as Record<string, unknown>[],
          fieldLabels,
        );
        const s = await fetchSuggestions(fieldLabels, flatData, correlations);
        if (s.length === 0) {
          setError('Quota exceeded for AI feature. Please try again later');
        } else {
          setSuggestions(s);
          setSuggestionEmpty(s.map((sug) => isEmptyDataset(sug, flatData)));
        }
      } catch (err) {
        console.warn('[AI suggestions error]', err);
        setError('Quota exceeded for AI feature. Please try again later');
      } finally {
        setLoadingSuggest(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handlePromptSubmit = useCallback(async () => {
    if (!prompt.trim() || loadingPrompt) return;

    const userText = prompt.trim();
    setPrompt('');
    setLoadingPrompt(true);
    setError('');

    // Add user message to conversation
    const userMsg: ConversationMessage = { role: 'user', content: userText };
    const updatedConversation = [...conversation, userMsg];
    setConversation(updatedConversation);

    // Build history for backend — plain text only, no suggestion objects
    const historyForBackend = updatedConversation.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const suggestion = await fetchFromPrompt(historyForBackend, fieldLabels, currentPivotState);

      if (!suggestion) {
        setError('Unable to process your request right now. Please try again.');
        setConversation(conversation);
        return;
      }

      const empty = isEmptyDataset(suggestion, flatData);

      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `I configured: ${JSON.stringify({
            title: suggestion.title,
            rows: suggestion.rows,
            cols: suggestion.cols,
            vals: suggestion.vals,
            aggregatorName: suggestion.aggregatorName,
            rendererName: suggestion.rendererName,
          })}`,
          suggestion,
          isEmpty: empty,
        },
      ]);
    } catch (err) {
      console.warn('[AI prompt error]', err);
      setError('Unable to process your request right now. Please try again.');
      setConversation(conversation);
    } finally {
      setLoadingPrompt(false);
    }
  }, [prompt, loadingPrompt, conversation, currentPivotState, flatData, fieldLabels]);

  const handleApplyFromConversation = (suggestion: PivotSuggestion) => {
    const pivotState = { ...suggestion } as Record<string, unknown>;
    delete pivotState.title;
    delete pivotState.rationale;
    onApply(pivotState as Record<string, unknown>);
  };

  const handleApplySelected = () => {
    if (!selected) return;
    const pivotState = { ...selected } as Record<string, unknown>;
    delete pivotState.title;
    delete pivotState.rationale;
    onApply(pivotState as Record<string, unknown>);
  };

  const handleSwitchToManual = () => {
    onClose();
    onManualEdit();
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[88vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 pt-5 pb-0">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">✦ AI Chart Configurator</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {fieldLabels.length} fields available
                {currentPivotState && (
                  <span className="ml-2 text-indigo-400 font-medium">
                    · Refining existing chart
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors text-lg leading-none"
            >
              ×
            </button>
          </div>

          <div className="flex border-b border-gray-100">
            {(['suggest', 'prompt'] as const).map((key) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors -mb-px ${
                  tab === key
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {key === 'suggest' ? '✦ Suggestions' : '💬 Describe'}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 text-xs text-red-600 mb-3">
              {error}
            </div>
          )}

          {/* ── Suggestions Tab ── */}
          {tab === 'suggest' && (
            <div className="space-y-3">
              {loadingSuggest ? (
                <div className="flex flex-col items-center justify-center py-14 gap-3">
                  <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                  <p className="text-sm font-medium text-gray-500">Analysing survey structure…</p>
                </div>
              ) : (
                suggestions.map((s, i) => (
                  <SuggestionCard
                    key={i}
                    suggestion={s}
                    isSelected={selected === s}
                    isEmpty={suggestionEmpty[i]}
                    onSelect={() => setSelected(s)}
                  />
                ))
              )}
            </div>
          )}

          {/* ── Describe / Conversation Tab ── */}
          {tab === 'prompt' && (
            <div className="flex flex-col gap-4">
              {/* Conversation history */}
              {conversation.length === 0 ? (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Describe the chart you want, or refine the current one with follow-up messages.
                    The AI will ask for clarification if your request is ambiguous.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {EXAMPLE_PROMPTS.map((ex) => (
                      <button
                        key={ex}
                        onClick={() => setPrompt(ex)}
                        className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 rounded-full text-gray-500 transition-colors border border-transparent hover:border-indigo-200"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {conversation.map((msg, i) => {
                    if (msg.role === 'user') {
                      return (
                        <div key={i} className="flex justify-end">
                          <div className="bg-indigo-600 text-white text-sm px-4 py-2.5 rounded-2xl rounded-br-sm max-w-[80%]">
                            {msg.content}
                          </div>
                        </div>
                      );
                    }

                    // Assistant — either a config card or a clarification bubble
                    if (msg.suggestion) {
                      return (
                        <div key={i} className="flex justify-start">
                          <div className="max-w-[90%] w-full">
                            <SuggestionCard
                              suggestion={msg.suggestion}
                              isEmpty={msg.isEmpty}
                              onApply={() => handleApplyFromConversation(msg.suggestion!)}
                            />
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={i} className="flex justify-start">
                        <div className="bg-gray-100 text-gray-700 text-sm px-4 py-2.5 rounded-2xl rounded-bl-sm max-w-[80%]">
                          {msg.content}
                        </div>
                      </div>
                    );
                  })}

                  {/* Loading indicator */}
                  {loadingPrompt && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1.5 items-center">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>
              )}

              {/* Input */}
              <div className="flex gap-2 pt-1 sticky bottom-0 bg-white pb-1">
                <input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handlePromptSubmit()}
                  placeholder={
                    conversation.length > 0
                      ? 'Follow up or refine…'
                      : 'e.g. Stacked bar of satisfaction by department…'
                  }
                  className="flex-1 text-sm px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 transition"
                  disabled={loadingPrompt}
                />
                <button
                  onClick={handlePromptSubmit}
                  disabled={loadingPrompt || !prompt.trim()}
                  className="px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition-all flex items-center justify-center min-w-[44px]"
                >
                  {loadingPrompt ? (
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    '→'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              Cancel
            </button>
            <span className="text-gray-300 select-none">|</span>
            <button
              onClick={handleSwitchToManual}
              className="text-sm text-indigo-400 hover:text-indigo-600 font-medium transition-colors flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h8m-8 6h16"
                />
              </svg>
              Configure manually
            </button>
          </div>

          {/* Footer Apply button — only for suggestions tab */}
          {tab === 'suggest' && (
            <button
              onClick={handleApplySelected}
              disabled={!selected}
              className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-md shadow-indigo-200"
            >
              Apply to Dashboard →
            </button>
          )}

          {/* In conversation tab, apply is inline on each card — show a hint instead */}
          {tab === 'prompt' && conversation.length > 0 && (
            <p className="text-xs text-gray-400 italic">
              Click &quot;Apply this config&quot; on a card above
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// DashboardCell
// ---------------------------------------------------------------------------

const DashboardCell = ({
  config,
  onApply,
  onManualEdit,
  surveySchema,
  surveyResponses,
  onCardRef,
  pdfMeta,
}: DashboardCellProps) => {
  const [aiModalOpen, setAiModalOpen] = useState(false);

  const flatData = React.useMemo(
    () =>
      surveyResponses.map((r) => {
        const row: Record<string, unknown> = {};
        surveySchema?.fields?.forEach((f) => {
          row[f.label] = (r?.responses ?? {})[f.id];
        });
        return row;
      }),
    [surveyResponses, surveySchema],
  );

  const handleApply = (pivotState: Record<string, unknown>) => {
    onApply(pivotState);
    setAiModalOpen(false);
  };

  const handleSwapAxes = () => {
    if (!config?.pivotState) return;
    const ps = config.pivotState as Record<string, unknown>;
    onApply({ ...ps, rows: ps.cols ?? [], cols: ps.rows ?? [] });
  };

  const modalProps = {
    surveySchema,
    flatData,
    // Pass current config so AI can refine rather than rebuild
    currentPivotState: config?.pivotState ? (config.pivotState as Record<string, unknown>) : null,
    onApply: handleApply,
    onManualEdit,
    onClose: () => setAiModalOpen(false),
  };

  const cardRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copying, setCopying] = useState(false);

  const captureCard = useCallback(async () => {
    if (!cardRef.current) return null;
    const el = cardRef.current;
    if (toolbarRef.current) toolbarRef.current.style.display = 'none';

    // Force landscape dimensions and unconstrain height so nothing is clipped
    const prevWidth = el.style.width;
    const prevMinWidth = el.style.minWidth;
    const prevHeight = el.style.height;
    const prevMaxHeight = el.style.maxHeight;
    const prevOverflow = el.style.overflow;
    el.style.width = '1200px';
    el.style.minWidth = '1200px';
    el.style.height = 'auto';
    el.style.maxHeight = 'none';
    el.style.overflow = 'visible';
    // Trigger Plotly's internal resize handler (it listens to window resize)
    window.dispatchEvent(new Event('resize'));
    await new Promise((r) => setTimeout(r, 400));

    try {
      return await toPng(el, { pixelRatio: 4, backgroundColor: '#ffffff' });
    } finally {
      el.style.width = prevWidth;
      el.style.minWidth = prevMinWidth;
      el.style.height = prevHeight;
      el.style.maxHeight = prevMaxHeight;
      el.style.overflow = prevOverflow;
      if (toolbarRef.current) toolbarRef.current.style.display = '';
    }
  }, []);

  const handleDownloadPDF = useCallback(async () => {
    if (!cardRef.current || !config) return;
    setDownloading(true);
    try {
      const dataUrl = await captureCard();
      if (!dataUrl) return;
      const img = await new Promise<HTMLImageElement>((resolve) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.src = dataUrl;
      });
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const title = (config.pivotState as Record<string, unknown>)?.customTitle as
        | string
        | undefined;
      const headerBottom = addPdfHeader(pdf, title ?? 'Chart', pdfMeta ?? {});
      const availW = pageW - margin * 2;
      const availH = pageH - headerBottom - margin;
      const scale = Math.min(availW / img.width, availH / img.height);
      const imgW = img.width * scale;
      const imgH = img.height * scale;
      const x = margin + (availW - imgW) / 2;
      const y = headerBottom + (availH - imgH) / 2;
      pdf.addImage(dataUrl, 'PNG', x, y, imgW, imgH);
      pdf.save(`${(title ?? 'chart').replace(/[^a-z0-9]/gi, '_')}.pdf`);
    } finally {
      setDownloading(false);
    }
  }, [captureCard, config, pdfMeta]);

  const handleCopyToClipboard = useCallback(async () => {
    if (!cardRef.current) return;
    setCopying(true);
    if (toolbarRef.current) toolbarRef.current.style.display = 'none';
    try {
      const blob = await toBlob(cardRef.current, { pixelRatio: 4, backgroundColor: '#ffffff' });
      if (!blob) return;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    } finally {
      if (toolbarRef.current) toolbarRef.current.style.display = '';
      setCopying(false);
    }
  }, []);

  // ── Empty state ───────────────────────────────────────────────────────────

  if (!config) {
    return (
      <>
        <div className="flex flex-col items-center justify-center h-[500px] border-2 border-dashed border-gray-200 rounded-2xl bg-white hover:border-indigo-200 transition-all duration-300 gap-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Add Chart</p>
          <div className="flex gap-3">
            <button
              onClick={() => setAiModalOpen(true)}
              className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl border-2 border-indigo-100 bg-indigo-50 hover:border-indigo-400 hover:bg-indigo-100 transition-all duration-200"
            >
              <span className="text-2xl">✦</span>
              <span className="text-xs font-bold text-indigo-600">AI Suggest</span>
              <span className="text-[10px] text-indigo-400 max-w-[90px] text-center leading-snug">
                Let AI recommend a chart
              </span>
            </button>
            <button
              onClick={onManualEdit}
              className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl border-2 border-gray-100 bg-gray-50 hover:border-gray-300 hover:bg-gray-100 transition-all duration-200"
            >
              <span className="text-2xl">⊞</span>
              <span className="text-xs font-bold text-gray-600">Manual</span>
              <span className="text-[10px] text-gray-400 max-w-[90px] text-center leading-snug">
                Build with pivot table
              </span>
            </button>
          </div>
        </div>

        {aiModalOpen && <ConfiguratorModal {...modalProps} />}
      </>
    );
  }

  return (
    <>
      <div
        ref={(el) => {
          cardRef.current = el;
          onCardRef?.(el);
        }}
        className="bg-white p-2 shadow-xl rounded-2xl h-[500px] flex flex-col relative group border border-gray-100 hover:shadow-2xl hover:border-indigo-300 transition-all duration-300"
      >
        <div
          ref={toolbarRef}
          className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-1.5"
        >
          <button
            onClick={() => setAiModalOpen(true)}
            className="bg-white/90 backdrop-blur shadow-md hover:bg-indigo-600 hover:text-white text-indigo-500 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all duration-200 flex items-center gap-1.5 border border-indigo-100 hover:border-transparent"
            title="Reconfigure with AI"
          >
            ✦ AI
          </button>
          <button
            onClick={handleSwapAxes}
            className="bg-white/90 backdrop-blur shadow-md hover:bg-emerald-600 hover:text-white text-emerald-600 rounded-full p-2.5 transition-all duration-200 flex items-center justify-center border border-emerald-100 hover:border-transparent"
            title="Swap rows and columns"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 16V4m0 0L3 8m4-4l4 4" />
              <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </button>
          <button
            onClick={onManualEdit}
            className="bg-white/90 backdrop-blur shadow-md hover:bg-gray-700 hover:text-white text-gray-500 rounded-full p-2.5 transition-all duration-200 flex items-center justify-center border border-gray-100 hover:border-transparent"
            title="Edit manually with pivot table"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="bg-white/90 backdrop-blur shadow-md hover:bg-rose-600 hover:text-white text-rose-500 rounded-full p-2.5 transition-all duration-200 flex items-center justify-center border border-rose-100 hover:border-transparent disabled:opacity-50"
            title="Download chart as PDF"
          >
            {downloading ? (
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <circle cx="12" cy="12" r="10" strokeOpacity=".25" />
                <path d="M12 2a10 10 0 0 1 10 10" />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            )}
          </button>
          <button
            onClick={handleCopyToClipboard}
            disabled={copying}
            className="bg-white/90 backdrop-blur shadow-md hover:bg-violet-600 hover:text-white text-violet-500 rounded-full p-2.5 transition-all duration-200 flex items-center justify-center border border-violet-100 hover:border-transparent disabled:opacity-50"
            title="Copy chart to clipboard"
          >
            {copying ? (
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <circle cx="12" cy="12" r="10" strokeOpacity=".25" />
                <path d="M12 2a10 10 0 0 1 10 10" />
              </svg>
            ) : (
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
          </button>
        </div>

        <div className="flex-1 min-h-0 w-full pointer-events-auto overflow-hidden mt-6">
          <PivotTableV2 data={flatData} readOnly={true} initialState={config.pivotState} />
        </div>
      </div>

      {aiModalOpen && <ConfiguratorModal {...modalProps} />}
    </>
  );
};

export default DashboardCell;
