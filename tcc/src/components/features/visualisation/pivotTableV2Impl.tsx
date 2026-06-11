'use client';

import { useState, useEffect, useMemo } from 'react';
import PivotTable from './react-pivottable/PivotTable';
import PivotTableUI from './react-pivottable/PivotTableUI';
import * as PivotUtils from './react-pivottable/Utilities';
import createPlotlyRenderers from './react-pivottable/PlotlyRenderers';
import TableRenderers from './react-pivottable/TableRenderers';
import Plot from 'react-plotly.js';
import './react-pivottable/pivottable.css';

const PlotlyRenderers = createPlotlyRenderers(Plot);
export const allRenderers = Object.assign({}, TableRenderers, PlotlyRenderers);

// Save original horizontal-stacked before any overwrites
const _origStackedBar = allRenderers['Stacked Bar Chart'];
allRenderers['Bar Chart'] = allRenderers['Grouped Column Chart'];
allRenderers['Vertical Stacked Bar'] = allRenderers['Stacked Column Chart'];
allRenderers['Horizontal Stacked Bar'] = _origStackedBar;
allRenderers['Heatmap'] = allRenderers['Table Heatmap'];

const fetchedAggregators = PivotUtils.aggregators;

interface PivotState {
  cols?: string[];
  rows?: string[];
  vals?: string[];
  aggregatorName?: string;
  rendererName?: string;
  [key: string]: unknown;
}

const cleanState = (state: unknown): PivotState | unknown => {
  if (!state || typeof state !== 'object') return state;
  const { ...rest } = state as Record<string, unknown>;
  delete rest.data;
  delete rest.renderers;
  delete rest.onChange;
  delete rest.aggregators;
  return rest;
};

interface PivotTableV2Props {
  data?: unknown[];
  onSave?: (state: unknown) => void;
  onCancel?: () => void;
  readOnly?: boolean;
  initialState?: unknown;
}

type NormalizedCell = string | number | null;

type PrimitiveCell = string | number | null;
type PivotRow = Record<string, PrimitiveCell>;

function toPrimitive(value: unknown): PrimitiveCell {
  if (value == null) return null;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
    return trimmed;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  return String(value);
}

function extractCategoryValues(value: unknown): PrimitiveCell[] {
  if (value == null) return [null];

  if (Array.isArray(value)) {
    const flattened = value
      .flatMap((item) => extractCategoryValues(item))
      .filter((v) => v !== null);

    return flattened.length ? flattened : [null];
  }

  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;

    // SurveyJS checkbox / multiselect style answer
    if (Array.isArray(obj.values)) {
      const selectedValues = obj.values
        .flatMap((item) => extractCategoryValues(item))
        .filter((v) => v !== null);

      const otherText =
        typeof obj.otherText === 'string' && obj.otherText.trim()
          ? [`Other: ${obj.otherText.trim()}`]
          : [];

      const merged = [...selectedValues, ...otherText];
      return merged.length ? merged : [null];
    }

    if ('label' in obj) return extractCategoryValues(obj.label);
    if ('text' in obj) return extractCategoryValues(obj.text);
    if ('value' in obj) return extractCategoryValues(obj.value);
    if ('name' in obj) return extractCategoryValues(obj.name);

    return [JSON.stringify(obj)];
  }

  return [toPrimitive(value)];
}

function extractSingleValue(value: unknown): PrimitiveCell {
  const values = extractCategoryValues(value).filter((v) => v !== null);
  return values.length > 0 ? (values[0] ?? null) : null;
}

function normalizeDatasetForPivot(data: unknown[], expandableFields: string[]): PivotRow[] {
  if (!Array.isArray(data)) return [];

  return data.flatMap((row) => {
    if (!row || typeof row !== 'object') return [];

    const source = row as Record<string, unknown>;
    let rows: PivotRow[] = [{}];

    for (const [key, value] of Object.entries(source)) {
      const values = expandableFields.includes(key)
        ? extractCategoryValues(value)
        : [extractSingleValue(value)];

      const nextRows: PivotRow[] = [];

      for (const existingRow of rows) {
        for (const entryValue of values) {
          nextRows.push({
            ...existingRow,
            [key]: entryValue,
          });
        }
      }

      rows = nextRows;
    }

    return rows;
  });
}

// ── Proportional Pie Charts ───────────────────────────────────────────────────
// One pie per primary-field answer, radius ∝ √(group share), slices = secondary breakdown.

const PIE_COLORS = [
  '#6366f1',
  '#f59e0b',
  '#10b981',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#f97316',
  '#ec4899',
  '#14b8a6',
  '#84cc16',
  '#64748b',
  '#a21caf',
];

function ProportionalPieCharts({
  data,
  primaryField,
  compareField,
  title,
}: {
  data: Record<string, NormalizedCell>[];
  primaryField: string;
  compareField: string;
  title?: string;
}) {
  // Build groups: { primaryValue → { total, breakdown: { compareValue → count } } }
  const groups: Record<string, { total: number; breakdown: Record<string, number> }> = {};
  for (const item of data) {
    const row = item as Record<string, unknown>;
    const pvRaw = row[primaryField];
    const cvRaw = row[compareField];
    const pv = pvRaw == null ? '' : String(pvRaw).trim();
    const cv = cvRaw == null ? '' : String(cvRaw).trim();
    if (!pv || !cv) continue;
    if (!groups[pv]) groups[pv] = { total: 0, breakdown: {} };
    groups[pv].total++;
    groups[pv].breakdown[cv] = (groups[pv].breakdown[cv] ?? 0) + 1;
  }

  const totalAll = Object.values(groups).reduce((s, g) => s + g.total, 0);
  if (totalAll === 0) return <p className="text-gray-400 text-sm text-center py-8">No data.</p>;

  const sorted = Object.entries(groups).sort((a, b) => b[1].total - a[1].total);
  const maxTotal = sorted[0][1].total;
  const allCv = [...new Set(sorted.flatMap(([, g]) => Object.keys(g.breakdown)))];
  const colorMap = Object.fromEntries(allCv.map((v, i) => [v, PIE_COLORS[i % PIE_COLORS.length]]));

  const COLS = Math.min(sorted.length, Math.ceil(Math.sqrt(sorted.length * 1.5)));
  const ROWS = Math.ceil(sorted.length / COLS);
  const CELL = 200;
  const MAX_R = 72;
  const LEG_H = Math.ceil(allCv.length / 2) * 22 + 16;
  const TITLE_H = title ? 32 : 0;
  const W = COLS * CELL;
  const H = ROWS * CELL + LEG_H + TITLE_H;

  function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
    const s = { x: cx + r * Math.cos(a0), y: cy + r * Math.sin(a0) };
    const e = { x: cx + r * Math.cos(a1), y: cy + r * Math.sin(a1) };
    return `M${cx},${cy} L${s.x},${s.y} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${e.x},${e.y} Z`;
  }

  return (
    <div className="w-full overflow-visible">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ fontFamily: 'Inter, sans-serif', minWidth: 240, display: 'block' }}
      >
        {title && (
          <text x={W / 2} y={20} textAnchor="middle" fontSize={13} fontWeight={700} fill="#111827">
            {title}
          </text>
        )}
        {sorted.map(([label, { total, breakdown }], idx) => {
          const col = idx % COLS;
          const row = Math.floor(idx / COLS);
          const cx = col * CELL + CELL / 2;
          const cy = row * CELL + CELL / 2 + TITLE_H;
          const r = MAX_R * Math.sqrt(total / maxTotal);
          const pct = ((total / totalAll) * 100).toFixed(0);
          const slices = [];
          let angle = -Math.PI / 2;
          for (const [cv, count] of Object.entries(breakdown).sort((a, b) => b[1] - a[1])) {
            const frac = count / total;
            const end = angle + frac * 2 * Math.PI;
            const mid = angle + (end - angle) / 2;
            slices.push(
              <path
                key={cv}
                d={arc(cx, cy, r, angle, end)}
                fill={colorMap[cv]}
                stroke="white"
                strokeWidth={1.5}
                opacity={0.9}
              >
                <title>
                  {cv}: {count} ({(frac * 100).toFixed(0)}%)
                </title>
              </path>,
            );
            if (frac > 0.07) {
              slices.push(
                <text
                  key={`${cv}-lbl`}
                  x={cx + r * 0.62 * Math.cos(mid)}
                  y={cy + r * 0.62 * Math.sin(mid)}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="white"
                  fontSize={9}
                  fontWeight={700}
                >
                  {(frac * 100).toFixed(0)}%
                </text>,
              );
            }
            angle = end;
          }
          const shortLabel = label.length > 22 ? label.slice(0, 21) + '…' : label;
          return (
            <g key={label}>
              {slices}
              <text
                x={cx}
                y={cy + r + 13}
                textAnchor="middle"
                fontSize={10}
                fontWeight={600}
                fill="#111827"
              >
                {shortLabel}
              </text>
              <text x={cx} y={cy + r + 26} textAnchor="middle" fontSize={9} fill="#9ca3af">
                n={total} · {pct}% of all
              </text>
            </g>
          );
        })}

        {/* Legend */}
        {allCv.map((cv, i) => {
          const lx = (i % 2) * (W / 2) + 12;
          const ly = ROWS * CELL + TITLE_H + 12 + Math.floor(i / 2) * 22;
          const short = cv.length > 32 ? cv.slice(0, 31) + '…' : cv;
          return (
            <g key={cv} transform={`translate(${lx},${ly})`}>
              <rect width={11} height={11} fill={colorMap[cv]} rx={2} />
              <text x={15} y={9} fontSize={10} fill="#374151">
                {short}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ── Chart type catalogue ──────────────────────────────────────────────────────

const CHART_TYPES = [
  {
    key: 'Vertical Stacked Bar',
    label: 'Stacked Bar',
    goodFor: 'Composition within groups',
    tip: 'Shows how sub-groups make up each category. Best when you care about proportions.',
    icon: (
      <svg viewBox="0 0 36 28" className="w-9 h-7">
        <rect x="2" y="14" width="8" height="12" fill="#6366f1" rx="1" />
        <rect x="2" y="8" width="8" height="6" fill="#a5b4fc" rx="1" />
        <rect x="14" y="10" width="8" height="16" fill="#6366f1" rx="1" />
        <rect x="14" y="4" width="8" height="6" fill="#a5b4fc" rx="1" />
        <rect x="26" y="6" width="8" height="20" fill="#6366f1" rx="1" />
        <rect x="26" y="2" width="8" height="4" fill="#a5b4fc" rx="1" />
      </svg>
    ),
  },
  {
    key: 'Grouped Column Chart',
    label: 'Grouped Bar',
    goodFor: 'Side-by-side comparison',
    tip: 'Puts sub-groups next to each other. Best for direct count comparison.',
    icon: (
      <svg viewBox="0 0 36 28" className="w-9 h-7">
        <rect x="2" y="10" width="4" height="16" fill="#6366f1" rx="1" />
        <rect x="7" y="6" width="4" height="20" fill="#a5b4fc" rx="1" />
        <rect x="14" y="4" width="4" height="22" fill="#6366f1" rx="1" />
        <rect x="19" y="14" width="4" height="12" fill="#a5b4fc" rx="1" />
        <rect x="26" y="8" width="4" height="18" fill="#6366f1" rx="1" />
        <rect x="31" y="12" width="4" height="14" fill="#a5b4fc" rx="1" />
      </svg>
    ),
  },
  {
    key: 'Horizontal Stacked Bar',
    label: 'Horiz. Stacked',
    goodFor: 'Long response labels',
    tip: 'Same as Stacked Bar but horizontal. Easier to read when response text is long.',
    icon: (
      <svg viewBox="0 0 36 28" className="w-9 h-7">
        <rect x="0" y="2" width="18" height="6" fill="#6366f1" rx="1" />
        <rect x="18" y="2" width="10" height="6" fill="#a5b4fc" rx="1" />
        <rect x="0" y="11" width="22" height="6" fill="#6366f1" rx="1" />
        <rect x="22" y="11" width="8" height="6" fill="#a5b4fc" rx="1" />
        <rect x="0" y="20" width="14" height="6" fill="#6366f1" rx="1" />
        <rect x="14" y="20" width="14" height="6" fill="#a5b4fc" rx="1" />
      </svg>
    ),
  },
  {
    key: 'Grouped Bar Chart',
    label: 'Horiz. Grouped',
    goodFor: 'Many groups, long labels',
    tip: 'Side-by-side in horizontal format. Ideal when both questions have many responses.',
    icon: (
      <svg viewBox="0 0 36 28" className="w-9 h-7">
        <rect x="0" y="2" width="20" height="4" fill="#6366f1" rx="1" />
        <rect x="0" y="7" width="14" height="4" fill="#a5b4fc" rx="1" />
        <rect x="0" y="14" width="24" height="4" fill="#6366f1" rx="1" />
        <rect x="0" y="19" width="10" height="4" fill="#a5b4fc" rx="1" />
      </svg>
    ),
  },
  {
    key: '__proportional_pies__',
    label: 'Prop. Pies',
    goodFor: '★ Best for 2-question correlation',
    tip: 'One pie per answer to Q1. Pie size = how many people gave that answer. Slices = how those people answered Q2.',
    icon: (
      <svg viewBox="0 0 36 28" className="w-9 h-7">
        <circle cx="10" cy="14" r="8" fill="#a5b4fc" />
        <path d="M10,14 L10,6 A8,8 0 0,1 17.86,18 Z" fill="#6366f1" />
        <circle cx="27" cy="17" r="5" fill="#a5b4fc" />
        <path d="M27,17 L27,12 A5,5 0 0,1 31.33,19.5 Z" fill="#6366f1" />
      </svg>
    ),
  },
  {
    key: 'Area Chart',
    label: 'Area',
    goodFor: 'Trends & cumulative volume',
    tip: 'Stacked filled areas show cumulative counts across categories. Good for ordered response scales.',
    icon: (
      <svg viewBox="0 0 36 28" className="w-9 h-7">
        <polygon points="2,24 10,14 18,18 26,6 34,10 34,24" fill="#a5b4fc" opacity={0.7} />
        <polyline
          points="2,24 10,14 18,18 26,6 34,10"
          fill="none"
          stroke="#6366f1"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    key: 'Line Chart',
    label: 'Line',
    goodFor: 'Trends across ordered values',
    tip: 'Shows how responses change across rating scales or ordered categories.',
    icon: (
      <svg viewBox="0 0 36 28" className="w-9 h-7">
        <polyline
          points="2,22 10,14 18,18 26,6 34,10"
          fill="none"
          stroke="#6366f1"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {[2, 10, 18, 26, 34].map((x, i) => {
          const y = [22, 14, 18, 6, 10][i];
          return <circle key={x} cx={x} cy={y} r="2.5" fill="#6366f1" />;
        })}
      </svg>
    ),
  },
] as const;

// ── Cramér's V — measures association strength between two categorical fields ──

function cramersV(
  data: Record<string, NormalizedCell>[],
  rowField: string,
  colField: string,
): { v: number; label: string; color: string; description: string } | null {
  if (!rowField || !colField || data.length === 0) return null;

  const rows = new Map<string, number>();
  const cols = new Map<string, number>();
  const contingency = new Map<string, number>();
  let n = 0;

  for (const item of data) {
    const rRaw = item[rowField];
    const cRaw = item[colField];
    const r = rRaw == null ? '' : String(rRaw);
    const c = cRaw == null ? '' : String(cRaw);
    if (!r || !c) continue;
    rows.set(r, (rows.get(r) ?? 0) + 1);
    cols.set(c, (cols.get(c) ?? 0) + 1);
    const key = `${r}|||${c}`;
    contingency.set(key, (contingency.get(key) ?? 0) + 1);
    n++;
  }

  if (n === 0 || rows.size < 2 || cols.size < 2) return null;

  let chiSq = 0;
  for (const [rVal, rTotal] of rows) {
    for (const [cVal, cTotal] of cols) {
      const observed = contingency.get(`${rVal}|||${cVal}`) ?? 0;
      const expected = (rTotal * cTotal) / n;
      if (expected > 0) chiSq += (observed - expected) ** 2 / expected;
    }
  }

  const v = Math.sqrt(chiSq / (n * (Math.min(rows.size, cols.size) - 1)));
  const clamped = Math.min(v, 1);

  if (clamped < 0.1)
    return {
      v: clamped,
      label: 'Very weak',
      color: '#9ca3af',
      description: 'Little to no relationship between these two questions.',
    };
  if (clamped < 0.2)
    return {
      v: clamped,
      label: 'Weak',
      color: '#f59e0b',
      description: 'A slight relationship exists — may not be meaningful.',
    };
  if (clamped < 0.4)
    return {
      v: clamped,
      label: 'Moderate',
      color: '#f97316',
      description:
        'A noticeable relationship. Answers to one question are somewhat predictive of the other.',
    };
  if (clamped < 0.6)
    return {
      v: clamped,
      label: 'Strong',
      color: '#10b981',
      description: 'A strong relationship. The two questions are clearly linked.',
    };
  return {
    v: clamped,
    label: 'Very strong',
    color: '#6366f1',
    description: 'A very strong association — these questions are highly correlated.',
  };
}

type ChartKey = (typeof CHART_TYPES)[number]['key'];

// ── Component ─────────────────────────────────────────────────────────────────

export default function PivotTableV2({
  data = [],
  onSave,
  onCancel,
  readOnly = false,
  initialState,
}: PivotTableV2Props) {
  const cleanedInitial = cleanState(initialState) as PivotState;

  const [pivotState, setPivotState] = useState<PivotState>(
    cleanedInitial || { rendererName: 'Stacked Column Chart' },
  );
  const [advancedMode, setAdvancedMode] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (initialState) {
      setPivotState(cleanState(initialState) as PivotState);
    }
  }, [initialState]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Derive safe state
  const safePivotState = useMemo(() => {
    const s = { ...pivotState };
    delete s.aggregators;
    if (!s.aggregatorName || (fetchedAggregators && !(s.aggregatorName in fetchedAggregators))) {
      s.aggregatorName = 'Count';
    }
    return s;
  }, [pivotState]);

  const primaryField = safePivotState.rows?.[0] ?? '';
  const compareField = safePivotState.cols?.[0] ?? '';
  const rendererName = (safePivotState.rendererName ?? 'Stacked Column Chart') as ChartKey;

  const normalizedData = useMemo(() => {
    const expandableFields = [primaryField, compareField].filter((field): field is string =>
      Boolean(field),
    );

    return normalizeDatasetForPivot(data, expandableFields);
  }, [data, primaryField, compareField]);

  // Extract available fields from data
  const availableFields = useMemo(() => {
    if (!Array.isArray(normalizedData) || normalizedData.length === 0) return [];
    const first = normalizedData[0];
    if (typeof first !== 'object' || first === null) return [];
    return Object.keys(first);
  }, [normalizedData]);

  const correlation = useMemo(
    () =>
      primaryField && compareField ? cramersV(normalizedData, primaryField, compareField) : null,
    [normalizedData, primaryField, compareField],
  );

  const getChartTitle = () => {
    if (safePivotState.customTitle) return safePivotState.customTitle as string;
    const rows = safePivotState.rows || [];
    const cols = safePivotState.cols || [];
    if (rows.length && cols.length) return `${rows.join(', ')} vs ${cols.join(', ')}`;
    if (cols.length) return `Distribution by ${cols.join(', ')}`;
    if (rows.length) return `Distribution by ${rows.join(', ')}`;
    return 'Survey Data Visualization';
  };

  const xAxisLabel = (safePivotState.rows ?? []).join(', ') || 'Category';
  const yAxisLabel = safePivotState.aggregatorName || 'Count';

  const commonPlotlyLayout = {
    title: {
      text: getChartTitle(),
      font: { size: 13, color: '#111827', weight: 700 },
      x: 0.5,
      xanchor: 'center',
    },
    xaxis: {
      title: { text: xAxisLabel, font: { size: 12, color: '#374151' } },
      automargin: true,
      tickfont: { size: 10 },
      tickangle: -45,
    },
    yaxis: {
      title: { text: yAxisLabel, font: { size: 12, color: '#374151' } },
      automargin: true,
      tickfont: { size: 11 },
    },
    margin: { t: 50, b: 140, l: 70, r: 220 },
    showlegend: true,
    legend: {
      orientation: 'v',
      x: 1.02,
      xanchor: 'left',
      y: 1,
      yanchor: 'top',
      font: { size: 10 },
    },
    hovermode: 'closest',
  };

  const commonPlotlyConfig = { responsive: true, displayModeBar: false, displaylogo: false };

  // ── READ ONLY MODE ────────────────────────────────────────────────────────

  if (readOnly) {
    return (
      <div className="flex flex-col h-full w-full overflow-visible dashboard-modebar-left">
        <h2 className="flex-none font-bold text-gray-700 text-sm text-ellipsis overflow-hidden whitespace-nowrap px-2 mb-2 text-center">
          {getChartTitle()}
        </h2>
        <div className="flex-grow min-h-0 w-full relative overflow-auto">
          {safePivotState.rendererName === '__proportional_pies__' &&
          safePivotState.rows?.[0] &&
          safePivotState.cols?.[0] ? (
            <ProportionalPieCharts
              data={normalizedData}
              primaryField={safePivotState.rows[0]}
              compareField={safePivotState.cols[0]}
            />
          ) : (
            <PivotTable
              data={normalizedData}
              renderers={allRenderers}
              {...safePivotState}
              aggregators={fetchedAggregators}
              aggregatorName={safePivotState.aggregatorName || 'Count'}
              plotlyOptions={{
                ...commonPlotlyLayout,
                title: undefined,
                height: 400,
                autosize: false,
                xaxis: {
                  ...commonPlotlyLayout.xaxis,
                  tickfont: { size: 9 },
                  automargin: true,
                  tickangle: -45,
                },
                yaxis: { ...commonPlotlyLayout.yaxis, tickfont: { size: 9 }, automargin: true },
                legend: {
                  orientation: 'v',
                  x: 1.02,
                  xanchor: 'left',
                  y: 1,
                  yanchor: 'top',
                  font: { size: 9 },
                },
                margin: { t: 10, b: 140, l: 60, r: 200 },
              }}
              plotlyConfig={{ ...commonPlotlyConfig, displayModeBar: false }}
            />
          )}
        </div>
      </div>
    );
  }

  // ── EDIT MODE ─────────────────────────────────────────────────────────────

  if (advancedMode) {
    return (
      <div className="flex flex-col gap-4 w-full min-w-[1000px]">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-bold text-gray-800">{getChartTitle()}</h3>
          <button
            onClick={() => setAdvancedMode(false)}
            className="text-sm text-indigo-600 hover:text-indigo-800 underline"
          >
            ← Simple mode
          </button>
        </div>
        <PivotTableUI
          data={normalizedData}
          renderers={allRenderers}
          {...safePivotState}
          aggregators={fetchedAggregators}
          onChange={(s: unknown) => setPivotState(cleanState(s) as PivotState)}
          plotlyOptions={{ ...commonPlotlyLayout, height: 500, autosize: true }}
          plotlyConfig={{ ...commonPlotlyConfig }}
        />
        <div className="flex justify-end gap-3 border-t pt-4">
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-5 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 text-sm"
            >
              Cancel
            </button>
          )}
          {onSave && (
            <button
              onClick={() => onSave(safePivotState)}
              className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm"
            >
              Confirm Selection
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6 w-full" style={{ minWidth: 980 }}>
      {/* ── Left panel: config ──────────────────────────────────────────── */}
      <div className="flex flex-col gap-5 w-72 flex-shrink-0">
        {/* Step 1: Fields */}
        <section>
          <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-widest mb-2">
            1 · Fields
          </p>
          <div className="flex flex-col gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Primary axis</label>
              <select
                value={primaryField}
                onChange={(e) =>
                  setPivotState((prev) => ({
                    ...prev,
                    rows: e.target.value ? [e.target.value] : [],
                  }))
                }
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="">— choose a question —</option>
                {availableFields.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Compare by <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <select
                value={compareField}
                onChange={(e) =>
                  setPivotState((prev) => ({
                    ...prev,
                    cols: e.target.value ? [e.target.value] : [],
                  }))
                }
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="">— none —</option>
                {availableFields
                  .filter((f) => f !== primaryField)
                  .map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
              </select>
            </div>

            {/* Swap */}
            {primaryField && compareField && (
              <button
                onClick={() =>
                  setPivotState((prev) => ({
                    ...prev,
                    rows: prev.cols ?? [],
                    cols: prev.rows ?? [],
                  }))
                }
                className="flex items-center gap-1.5 self-start text-xs text-emerald-700 border border-emerald-200 bg-emerald-50 rounded-lg px-3 py-1.5 hover:bg-emerald-100 transition-colors"
              >
                <svg
                  className="w-3.5 h-3.5"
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
                Swap axes
              </button>
            )}
          </div>
        </section>

        {/* Step 2: Chart type */}
        <section>
          <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-widest mb-2">
            2 · Chart type
          </p>
          <div className="flex flex-col gap-2">
            {CHART_TYPES.map((ct) => {
              const active = rendererName === ct.key;
              return (
                <button
                  key={ct.key}
                  onClick={() => setPivotState((prev) => ({ ...prev, rendererName: ct.key }))}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-indigo-400 bg-indigo-50 ring-1 ring-indigo-300'
                      : 'border-gray-100 bg-white hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex-shrink-0 mt-0.5">{ct.icon}</div>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold leading-tight ${active ? 'text-indigo-700' : 'text-gray-700'}`}
                    >
                      {ct.label}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">{ct.goodFor}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tip */}
          {CHART_TYPES.find((ct) => ct.key === rendererName) && (
            <div className="mt-3 px-3 py-2 bg-amber-50 border border-amber-100 rounded-lg">
              <p className="text-[11px] text-amber-700 leading-snug">
                💡 {CHART_TYPES.find((ct) => ct.key === rendererName)!.tip}
              </p>
            </div>
          )}
        </section>

        {/* Advanced mode link */}
        <button
          onClick={() => setAdvancedMode(true)}
          className="text-xs text-gray-400 hover:text-gray-600 underline self-start"
        >
          Advanced mode (drag &amp; drop)
        </button>
      </div>

      {/* ── Right panel: preview ─────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0">
        <div className="flex flex-col mb-3 gap-2">
          {/* Row 1: label + correlation badge */}
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-widest">
              3 · Preview
            </p>
            {correlation && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold text-white"
                style={{ backgroundColor: correlation.color }}
              >
                <svg
                  className="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 16l-4-4m0 0l4-4m-4 4h18M17 8l4 4m0 0l-4 4"
                  />
                </svg>
                {correlation.label} correlation ({(correlation.v * 100).toFixed(0)}%)
              </span>
            )}
          </div>
          {/* Row 2: correlation description */}
          {correlation && (
            <div
              className="px-3 py-2 rounded-lg border text-xs text-gray-600 leading-snug"
              style={{
                borderColor: correlation.color + '40',
                backgroundColor: correlation.color + '10',
              }}
            >
              {correlation.description}
            </div>
          )}
          {/* Row 3: editable chart title */}
          {editingTitle ? (
            <input
              autoFocus
              className="w-full text-base font-semibold text-gray-800 border border-indigo-300 rounded-lg px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-indigo-200"
              value={(pivotState.customTitle as string) ?? ''}
              placeholder={getChartTitle()}
              onChange={(e) => setPivotState((prev) => ({ ...prev, customTitle: e.target.value }))}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => e.key === 'Enter' && setEditingTitle(false)}
            />
          ) : (
            <button
              onClick={() => setEditingTitle(true)}
              className="w-full text-base font-semibold text-gray-800 text-left border border-dashed border-gray-300 rounded-lg px-3 py-2 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 transition-all group flex items-center justify-between gap-2"
              title="Click to edit chart title"
            >
              <span className="truncate">
                {(pivotState.customTitle as string) || getChartTitle()}
              </span>
              <svg
                className="w-4 h-4 text-gray-300 group-hover:text-indigo-400 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 012.828 2.828L11.828 15.828a2 2 0 01-1.414.586H9v-1.414a2 2 0 01.586-1.414z"
                />
              </svg>
            </button>
          )}
        </div>

        {!primaryField ? (
          <div className="flex-1 flex items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-400 text-sm font-medium">
                Select a primary axis field to see a preview
              </p>
              <p className="text-gray-300 text-xs mt-1">
                Use the panel on the left to configure your chart
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden min-h-[400px] p-4">
            {rendererName === '__proportional_pies__' && compareField ? (
              <ProportionalPieCharts
                data={normalizedData}
                primaryField={primaryField}
                compareField={compareField}
                title={getChartTitle()}
              />
            ) : rendererName === '__proportional_pies__' ? (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                Select a &quot;Compare by&quot; field to see proportional pies.
              </div>
            ) : (
              <PivotTable
                data={normalizedData}
                renderers={allRenderers}
                {...safePivotState}
                aggregators={fetchedAggregators}
                aggregatorName={safePivotState.aggregatorName || 'Count'}
                plotlyOptions={{ ...commonPlotlyLayout, height: 420, autosize: true }}
                plotlyConfig={{ ...commonPlotlyConfig }}
              />
            )}
          </div>
        )}

        {/* Footer actions */}
        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-5 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 text-sm transition-colors"
            >
              Cancel
            </button>
          )}
          {onSave && (
            <button
              onClick={() => onSave(safePivotState)}
              disabled={!primaryField}
              className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Confirm Selection
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
