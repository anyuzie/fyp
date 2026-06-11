'use client';

import { useState } from 'react';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface FilterableQuestion {
  name: string; // key in response.responses
  title: string; // display label
  choices: Array<{ text: string; value: string }>;
}

export type ActiveFilters = Record<string, string[]>; // questionName → selected values

// ── Filter logic ───────────────────────────────────────────────────────────────

export function applyFilters<T extends { responses: Record<string, unknown> }>(
  responses: T[],
  filters: ActiveFilters,
): T[] {
  const entries = Object.entries(filters).filter(([, vals]) => vals.length > 0);
  if (entries.length === 0) return responses;
  return responses.filter((r) =>
    entries.every(([qName, selected]) => {
      const raw = r.responses?.[qName];
      const answers = Array.isArray(raw)
        ? (raw as unknown[]).map(String)
        : typeof raw === 'string' && raw.includes(';')
          ? raw.split(';').map((s) => s.trim())
          : raw != null
            ? [String(raw)]
            : [];
      return answers.some((a) => selected.includes(a));
    }),
  );
}

// ── Component ──────────────────────────────────────────────────────────────────

interface ResponseFilterPanelProps {
  questions: FilterableQuestion[];
  filters: ActiveFilters;
  totalCount: number;
  filteredCount: number;
  onChange: (filters: ActiveFilters) => void;
}

export function ResponseFilterPanel({
  questions,
  filters,
  totalCount,
  filteredCount,
  onChange,
}: ResponseFilterPanelProps) {
  const [open, setOpen] = useState(false);

  const activeCount = Object.keys(filters).length;
  const isFiltered = Object.values(filters).some((v) => v.length > 0);

  const toggleValue = (qName: string, value: string) => {
    const prev = filters[qName] ?? [];
    const next = prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value];
    onChange({ ...filters, [qName]: next });
  };

  const removeFilter = (qName: string) => {
    const next = { ...filters };
    delete next[qName];
    onChange(next);
  };

  const clearAll = () => onChange({});

  return (
    <div
      className={`bg-white border rounded-lg ${isFiltered ? 'border-[#69aa56]' : 'border-[#DAE0DB]'}`}
    >
      {/* Header toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#111827] hover:bg-[#F8FCF9] rounded-lg transition-colors"
      >
        <span className="flex items-center gap-2">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filter Responses
          {activeCount > 0 && (
            <span className="bg-[#69aa56] text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {activeCount} active
            </span>
          )}
        </span>
        <span className="flex items-center gap-3 text-[#6C8270] font-normal">
          {isFiltered && (
            <span className="text-xs">
              {filteredCount} of {totalCount} responses
            </span>
          )}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`transition-transform ${open ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-[#DAE0DB] pt-3 space-y-4">
          {/* Active filters */}
          {Object.entries(filters).map(([qName, values]) => {
            const q = questions.find((q) => q.name === qName);
            if (!q) return null;
            return (
              <div key={qName} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#374151] truncate max-w-[80%]">
                    {q.title}
                  </p>
                  <button
                    onClick={() => removeFilter(qName)}
                    className="text-xs text-[#9ca3af] hover:text-red-500 transition-colors"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {q.choices.map(({ text, value }) => {
                    const active = values.includes(value);
                    return (
                      <button
                        key={value}
                        onClick={() => toggleValue(qName, value)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                          active
                            ? 'bg-[#69aa56] text-white border-[#69aa56]'
                            : 'bg-white text-[#6C8270] border-[#DAE0DB] hover:border-[#69aa56] hover:text-[#69aa56]'
                        }`}
                      >
                        {text}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Add a filter */}
          <div className="flex items-center gap-2">
            <select
              value=""
              onChange={(e) => {
                const qName = e.target.value;
                if (qName && !filters[qName]) onChange({ ...filters, [qName]: [] });
              }}
              className="flex-1 text-xs border border-[#DAE0DB] rounded-lg px-3 py-2 bg-white text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#69aa56]/30 focus:border-[#69aa56]"
            >
              <option value="">+ Add a filter…</option>
              {questions
                .filter((q) => !filters[q.name])
                .map((q) => (
                  <option key={q.name} value={q.name}>
                    {q.title.length > 60 ? q.title.slice(0, 60) + '…' : q.title}
                  </option>
                ))}
            </select>
            {activeCount > 0 && (
              <button
                onClick={clearAll}
                className="text-xs text-[#9ca3af] hover:text-red-500 whitespace-nowrap transition-colors"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
