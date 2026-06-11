'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  ResponseFilterPanel,
  applyFilters,
  type ActiveFilters,
  type FilterableQuestion,
} from './ResponseFilterPanel';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from 'recharts';
import { getAllSurveys, getSurveyById } from '@/src/lib/api/surveys';
import { getSurveyResponses } from '@/src/lib/api/responses';
import type { Survey, BackendSurvey } from '@/src/lib/api/surveys';
import { getAllUsers, type DbUser } from '@/src/lib/api/users';
import { apiFetch } from '@/src/lib/api/client';
import type { SurveyResponseWithUser } from '@/src/lib/api/types';

// ============================================================
// EXTRA API HELPERS
// ============================================================

type UserDetail = {
  user_id: number;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  child_details?: Array<{ name: string; school: number | string }>;
};

type SchoolDetail = {
  school_id: number;
  school_name: string;
};

async function getUserById(userId: number): Promise<UserDetail | null> {
  try {
    const data = await apiFetch<unknown>(`/api/users/${userId}`, { method: 'GET' });
    return (data as { user: UserDetail })?.user ?? (data as UserDetail) ?? null;
  } catch {
    return null;
  }
}

async function getSchoolById(schoolId: number): Promise<SchoolDetail | null> {
  try {
    const data = await apiFetch<unknown>(`/api/schools/${schoolId}`, { method: 'GET' });
    return (data as { school: SchoolDetail })?.school ?? (data as SchoolDetail) ?? null;
  } catch {
    return null;
  }
}

const userCache = new Map<number, UserDetail | null>();
const schoolCache = new Map<number, string>();

async function getCachedUser(userId: number): Promise<UserDetail | null> {
  if (userCache.has(userId)) return userCache.get(userId)!;
  const u = await getUserById(userId);
  userCache.set(userId, u);
  return u;
}

async function getCachedSchoolName(schoolId: number): Promise<string> {
  if (schoolCache.has(schoolId)) return schoolCache.get(schoolId)!;
  const s = await getSchoolById(schoolId);
  const name = s?.school_name ?? String(schoolId);
  schoolCache.set(schoolId, name);
  return name;
}

async function resolveUserMeta(
  userId: string | number | null | undefined,
): Promise<{ displayName: string; schoolTags: string[] }> {
  if (!userId) return { displayName: 'N/A', schoolTags: [] };
  const numId = typeof userId === 'string' ? parseInt(userId, 10) : userId;
  if (isNaN(numId)) return { displayName: 'N/A', schoolTags: [] };

  const user = await getCachedUser(numId);
  if (!user) return { displayName: `User #${numId}`, schoolTags: [] };

  const nameParts = [user.first_name, user.last_name].filter(Boolean);
  const displayName = nameParts.length ? nameParts.join(' ') : `User #${userId}`;

  const schoolIds = (user.child_details ?? [])
    .map((c) => (typeof c.school === 'string' ? parseInt(c.school, 10) : c.school))
    .filter((id): id is number => !isNaN(id));

  const schoolNames = await Promise.all(schoolIds.map(getCachedSchoolName));

  return { displayName, schoolTags: schoolNames };
}

// ============================================================
// HOOK: Resolve user meta for a list of responses
// ============================================================

type UserMeta = { displayName: string; schoolTags: string[] };

function useUserMetas(responses: SurveyResponseWithUser[]) {
  const [metas, setMetas] = useState<Map<number, UserMeta>>(new Map());
  const fetchedIds = useRef<Set<number>>(new Set());

  useEffect(() => {
    const newIds: number[] = [];
    for (const r of responses) {
      const raw = r.user_id;
      if (!raw) continue;
      const n = typeof raw === 'string' ? parseInt(raw, 10) : (raw as number);
      if (!isNaN(n) && !fetchedIds.current.has(n)) newIds.push(n);
    }

    if (!newIds.length) return;
    newIds.forEach((id) => fetchedIds.current.add(id));

    Promise.all(newIds.map(async (id) => ({ id, meta: await resolveUserMeta(id) }))).then(
      (results) => {
        setMetas((prev) => {
          const next = new Map(prev);
          results.forEach(({ id, meta }) => next.set(id, meta));
          return next;
        });
      },
    );
  }, [responses]);

  const getMeta = (userId: string | number | null | undefined): UserMeta => {
    if (!userId) return { displayName: 'Public Respondent', schoolTags: [] };
    const numId = typeof userId === 'string' ? parseInt(userId, 10) : userId;
    return (!isNaN(numId) ? metas.get(numId) : undefined) ?? { displayName: 'N/A', schoolTags: [] };
  };

  return getMeta;
}

// ============================================================
// SCHOOL TAGS BADGE
// ============================================================

function SchoolTags({ tags }: { tags: string[] }) {
  if (!tags.length) return <span className="text-[#6C8270]">—</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag) => (
        <span
          key={tag}
          className="text-xs px-2 py-0.5 rounded-full bg-[rgba(11,187,7,0.1)] text-[#50ab72] whitespace-nowrap"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

// ============================================================
// TYPES
// ============================================================

interface SurveyElement {
  name: string;
  id?: string;
  title: string;
  type: string;
  choices?: Array<{ text: string; value: string } | string>;
  rateMax?: number;
}

interface SurveyPage {
  name: string;
  title?: string;
  elements: SurveyElement[];
}

interface SurveySchema {
  pages?: SurveyPage[];
  questions?: Array<{
    id: string;
    question: string;
    type: string;
    choices?: string[];
    rateMax?: number;
  }>;
}

function extractQuestions(schemaJson: unknown): SurveyElement[] {
  const schema = schemaJson as SurveySchema | undefined;
  if (!schema) return [];
  if (schema.pages?.length) {
    return schema.pages.flatMap((p) =>
      (p.elements ?? []).map((el) => ({
        ...el,
        id: (el as unknown as { id?: string }).id ?? el.name,
      })),
    );
  }
  if (schema.questions?.length) {
    return schema.questions.map((q) => ({
      name: q.id,
      id: q.id,
      title: q.question,
      type: q.type,
      choices: q.choices?.map((c) => ({ text: c, value: c })),
      rateMax: q.rateMax,
    }));
  }
  return [];
}

// ============================================================
// FIX: resolveAnswerLabel — handles SurveyJS { values: [], otherText: "" } shape
// ============================================================
function resolveAnswerLabel(element: SurveyElement, raw: unknown): string {
  if (raw === undefined || raw === null || raw === '') return '\u2014';

  // Must be defined before use in the { values } block below
  const resolveOne = (val: unknown): string => {
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      return Object.entries(val as Record<string, unknown>)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
    }
    const strVal = String(val);
    if (!element.choices?.length) return strVal;
    const match = element.choices.find((c) => (typeof c === 'string' ? c : c.value) === strVal);
    if (!match) return strVal;
    return typeof match === 'string' ? match : match.text;
  };

  // SurveyJS { values: [...], otherText: "..." } checkbox shape — must come before generic object handling
  if (
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    raw !== null &&
    'values' in (raw as Record<string, unknown>)
  ) {
    const shaped = raw as { values: unknown[]; otherText?: string };
    const parts = (shaped.values ?? []).map(resolveOne);
    if (shaped.otherText) parts.push(shaped.otherText);
    return parts.filter(Boolean).join(', ') || '\u2014';
  }

  if (Array.isArray(raw)) return raw.map(resolveOne).join(', ');

  // SurveyJS checkbox stores selections as { "choice_value": true, ... }
  if (typeof raw === 'object') {
    const selected = Object.entries(raw as Record<string, unknown>)
      .filter(([, v]) => v === true)
      .map(([k]) => resolveOne(k));
    if (selected.length) return selected.join(', ');
    // Fallback: plain object with a "value" key
    const asRecord = raw as Record<string, unknown>;
    if ('value' in asRecord) return resolveOne(asRecord.value);
    return JSON.stringify(raw);
  }

  return resolveOne(raw);
}

// ============================================================
// TIMELINE VIEW TYPE
// ============================================================

type TimelineView = 'weekly' | 'monthly' | 'yearly';

// ============================================================
// UTILITY: Avg Time to Respond
// ============================================================

function getAvgHoursToRespond(
  surveyCreatedAt: string,
  responses: SurveyResponseWithUser[],
): number | null {
  if (!responses.length || !surveyCreatedAt) return null;
  const surveyMs = new Date(surveyCreatedAt).getTime();
  const deltas = responses
    .map((r) => new Date(r.created_at).getTime() - surveyMs)
    .filter((d) => d >= 0);
  if (!deltas.length) return null;
  const avgMs = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  return avgMs / (1000 * 60 * 60);
}

// ============================================================
// LINE CHART — fixed layout with proper margins, no overlap
// ============================================================

interface LineChartProps {
  data: Array<{ date: string; responses: number }>;
}

function LineChart({ data }: LineChartProps) {
  if (!data.length) {
    return <div className="text-center text-[#6C8270] py-8">No data available</div>;
  }

  const maxValue = Math.max(...data.map((d) => d.responses), 1);

  const marginLeft = 28;
  const marginRight = 10;
  const marginTop = 16;
  const marginBottom = 32;
  const chartW = 300 - marginLeft - marginRight;
  const chartH = 160 - marginTop - marginBottom;

  const toX = (i: number) =>
    marginLeft + (data.length > 1 ? (i / (data.length - 1)) * chartW : chartW / 2);
  const toY = (val: number) => marginTop + chartH - (val / maxValue) * chartH;

  const points = data.map((item, i) => ({
    x: toX(i),
    y: toY(item.responses),
    ...item,
  }));

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const yTicks = [0, Math.round(maxValue / 2), maxValue];
  const showEveryN = data.length > 12 ? 3 : data.length > 7 ? 2 : 1;

  return (
    <div className="w-full" style={{ height: '200px' }}>
      <svg viewBox="0 0 300 160" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
        {yTicks.map((tick, tickIdx) => {
          const y = toY(tick);
          return (
            <g key={tickIdx}>
              <line
                x1={marginLeft}
                y1={y}
                x2={marginLeft + chartW}
                y2={y}
                stroke="#DAE0DB"
                strokeWidth="0.5"
                strokeDasharray="3,3"
              />
              <line
                x1={marginLeft - 3}
                y1={y}
                x2={marginLeft}
                y2={y}
                stroke="#6C8270"
                strokeWidth="0.7"
              />
              <text
                x={marginLeft - 5}
                y={y}
                fontSize="6"
                textAnchor="end"
                dominantBaseline="middle"
                fill="#6C8270"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <line
          x1={marginLeft}
          y1={marginTop}
          x2={marginLeft}
          y2={marginTop + chartH}
          stroke="#6C8270"
          strokeWidth="0.8"
        />
        <line
          x1={marginLeft}
          y1={marginTop + chartH}
          x2={marginLeft + chartW}
          y2={marginTop + chartH}
          stroke="#6C8270"
          strokeWidth="0.8"
        />
        <polygon
          points={`${points[0].x},${marginTop + chartH} ${polylinePoints} ${points[points.length - 1].x},${marginTop + chartH}`}
          fill="#50ab72"
          fillOpacity="0.08"
        />
        <polyline
          points={polylinePoints}
          fill="none"
          stroke="#50ab72"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="2.5" fill="#50ab72" />
            {p.responses > 0 && (
              <text
                x={p.x}
                y={p.y - 5}
                fontSize="5"
                textAnchor="middle"
                fill="#50ab72"
                fontWeight="700"
              >
                {p.responses}
              </text>
            )}
            {i % showEveryN === 0 && (
              <text
                x={p.x}
                y={marginTop + chartH + 10}
                fontSize="5.5"
                textAnchor="middle"
                fill="#6C8270"
              >
                {p.date}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

// ============================================================
// OVERVIEW STATS
// ============================================================

interface OverviewStatsProps {
  surveys: Survey[];
}

function OverviewStats({ surveys }: OverviewStatsProps) {
  const totalSurveys = surveys.length;
  const openSurveys = surveys.filter((s) => s.status === 'open').length;
  const closedSurveys = surveys.filter((s) => s.status === 'closed').length;
  const draftSurveys = surveys.filter((s) => s.status === 'draft').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
        <p className="text-sm text-[#6C8270] mb-1">Total Surveys</p>
        <p className="text-3xl font-bold text-[#111827]">{totalSurveys}</p>
        <p className="text-xs text-[#6C8270] mt-1">
          {openSurveys} active, {draftSurveys} drafts
        </p>
      </div>
      <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
        <p className="text-sm text-[#6C8270] mb-1">Open Surveys</p>
        <p className="text-3xl font-bold text-[#50ab72]">{openSurveys}</p>
        <p className="text-xs text-[#6C8270] mt-1">Currently collecting responses</p>
      </div>
      <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
        <p className="text-sm text-[#6C8270] mb-1">Closed Surveys</p>
        <p className="text-3xl font-bold text-[#111827]">{closedSurveys}</p>
        <p className="text-xs text-[#6C8270] mt-1">Completed</p>
      </div>
      <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
        <p className="text-sm text-[#6C8270] mb-1">Draft Surveys</p>
        <p className="text-3xl font-bold text-[#111827]">{draftSurveys}</p>
        <p className="text-xs text-[#6C8270] mt-1">Not yet published</p>
      </div>
    </div>
  );
}

// ============================================================
// SURVEY SELECTOR
// ============================================================

interface SurveySelectorProps {
  surveys: Survey[];
  selectedSurveyId: number | null;
  onSelectSurvey: (surveyId: number | null) => void;
}

function SurveySelector({ surveys, selectedSurveyId, onSelectSurvey }: SurveySelectorProps) {
  return (
    <div className="bg-white border border-[#DAE0DB] rounded-lg p-4 mb-6">
      <label className="block text-sm font-medium text-[#111827] mb-2">
        Select a survey to view detailed analytics:
      </label>
      <div className="flex gap-3">
        <select
          value={selectedSurveyId || ''}
          onChange={(e) => onSelectSurvey(e.target.value ? Number(e.target.value) : null)}
          className="flex-1 px-4 py-2 border border-[#DAE0DB] rounded-lg text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#50ab72]"
        >
          <option value="">-- View all surveys overview --</option>
          {surveys.map((survey) => (
            <option key={survey.form_id} value={survey.form_id}>
              {survey.title} ({survey.status})
            </option>
          ))}
        </select>
        {selectedSurveyId && (
          <button
            onClick={() => onSelectSurvey(null)}
            className="px-4 py-2 text-sm text-[#6C8270] border border-[#DAE0DB] rounded-lg hover:bg-[#F8FCF9] transition-colors"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================
// INDIVIDUAL RESPONSE MODAL
// ============================================================

interface IndividualResponseModalProps {
  response: SurveyResponseWithUser;
  survey: Survey;
  onClose: () => void;
}

function IndividualResponseModal({ response, survey, onClose }: IndividualResponseModalProps) {
  const [elements, setElements] = useState<SurveyElement[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [userMeta, setUserMeta] = useState<{ displayName: string; schoolTags: string[] } | null>(
    null,
  );

  useEffect(() => {
    getSurveyById(survey.form_id)
      .then((data) => {
        const fresh = (data as { survey?: Survey })?.survey ?? (data as unknown as Survey);
        setElements(extractQuestions(fresh?.schema_json));
      })
      .catch(() => setElements([]))
      .finally(() => setLoadingQuestions(false));

    // Only fetch user meta if there's an actual user_id; public respondents have none
    if (response.user_id) {
      resolveUserMeta(response.user_id).then(setUserMeta);
    }
  }, [survey.form_id, response.user_id]);

  const isPublicRespondent = !response.user_id;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DAE0DB]">
          <div>
            <h2 className="text-lg font-bold text-[#111827]">Individual Response</h2>
            <p className="text-sm text-[#6C8270]">
              Submitted{' '}
              {new Date(response.created_at).toLocaleString('en-SG', {
                timeZone: 'Asia/Singapore',
              })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#6C8270] hover:text-[#111827] text-2xl leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-3 bg-[#F8FCF9] border-b border-[#DAE0DB] grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-[#6C8270]">Name</span>
            <p className="font-medium text-[#111827]">
              {isPublicRespondent
                ? 'Public Respondent'
                : userMeta
                  ? userMeta.displayName
                  : `User #${response.user_id}`}
            </p>
            <p className="text-xs text-[#6C8270]">ID: {response.user_id || 'Public'}</p>
          </div>
          <div>
            <span className="text-[#6C8270]">Role</span>
            <p className="font-medium text-[#111827]">{response.role || 'N/A'}</p>
          </div>
          <div className="min-w-0">
            <span className="text-[#6C8270]">Schools</span>
            {isPublicRespondent ? (
              <p className="text-[#6C8270] text-xs mt-1">—</p>
            ) : userMeta ? (
              <div className="mt-1">
                <SchoolTags tags={userMeta.schoolTags} />
              </div>
            ) : (
              <p className="text-[#6C8270] text-xs">Loading…</p>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {loadingQuestions ? (
            <p className="text-[#6C8270] text-sm">Loading questions…</p>
          ) : elements.length === 0 ? (
            <p className="text-[#6C8270]">No questions found in survey schema.</p>
          ) : (
            elements.map((el, idx) => {
              const raw = response.responses[el.id ?? el.name];
              const displayAnswer = resolveAnswerLabel(el, raw);
              return (
                <div
                  key={el.id ?? el.name ?? idx}
                  className="border border-[#DAE0DB] rounded-lg p-4"
                >
                  <p className="text-sm font-medium text-[#6C8270] mb-1">
                    Q{idx + 1} · {el.title}
                  </p>
                  <p className="text-[#111827]">{displayAnswer}</p>
                </div>
              );
            })
          )}
        </div>

        <div className="px-6 py-3 border-t border-[#DAE0DB] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-[#50ab72] text-white rounded-lg hover:bg-[#409960] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ============================================================
// INDIVIDUAL RESPONSES PANEL
// ============================================================

interface IndividualResponsesPanelProps {
  survey: Survey;
  responses: SurveyResponseWithUser[];
}

function IndividualResponsesPanel({ survey, responses }: IndividualResponsesPanelProps) {
  const [selectedResponse, setSelectedResponse] = useState<SurveyResponseWithUser | null>(null);
  const [search, setSearch] = useState('');
  const getMeta = useUserMetas(responses);

  const filtered = responses.filter((r) => {
    const s = search.toLowerCase();
    if (!s) return true;
    const meta = getMeta(r.user_id);
    return (
      String(r.user_id).includes(s) ||
      meta.displayName.toLowerCase().includes(s) ||
      (r.role || '').toLowerCase().includes(s) ||
      meta.schoolTags.some((t) => t.toLowerCase().includes(s))
    );
  });

  return (
    <div className="bg-white border border-[#DAE0DB] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-[#111827]">Individual Responses ({responses.length})</h3>
        <input
          type="text"
          placeholder="Search by name, role, school…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-1.5 text-sm border border-[#DAE0DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#50ab72] w-56"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-[#6C8270] text-sm">No responses match your search.</p>
      ) : (
        <div className="overflow-auto max-h-96">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white z-10">
              <tr className="border-b border-[#DAE0DB]">
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">#</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">Name</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">User ID</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">Role</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">Tags (Schools)</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">Submitted</th>
                <th className="py-2 px-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((response, idx) => {
                const meta = getMeta(response.user_id);
                // getMeta already returns 'Public Respondent' when user_id is null/undefined
                return (
                  <tr
                    key={response.response_id}
                    className="border-b border-[#DAE0DB] hover:bg-[#F8FCF9]"
                  >
                    <td className="py-2 px-3 text-[#6C8270]">{idx + 1}</td>
                    <td className="py-2 px-3 text-[#111827] font-medium">{meta.displayName}</td>
                    <td className="py-2 px-3 text-[#6C8270]">{response.user_id || 'Public'}</td>
                    <td className="py-2 px-3 text-[#111827]">{response.role || 'N/A'}</td>
                    <td className="py-2 px-3">
                      <SchoolTags tags={meta.schoolTags} />
                    </td>
                    <td className="py-2 px-3 text-[#6C8270]">
                      {new Date(response.created_at).toLocaleString('en-SG', {
                        timeZone: 'Asia/Singapore',
                      })}
                    </td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() => setSelectedResponse(response)}
                        className="px-3 py-1 text-xs bg-[#50ab72] text-white rounded-full hover:bg-[#409960] transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedResponse && (
        <IndividualResponseModal
          response={selectedResponse}
          survey={survey}
          onClose={() => setSelectedResponse(null)}
        />
      )}
    </div>
  );
}

// ============================================================
// RECIPIENTS PANEL
// ============================================================

interface RecipientsPanelProps {
  survey: Survey;
}

function RecipientsPanel({ survey }: RecipientsPanelProps) {
  const [recipientIds, setRecipientIds] = useState<number[]>([]);
  const [recipients, setRecipients] = useState<DbUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recipientSchoolNames, setRecipientSchoolNames] = useState<string[]>([]);

  useEffect(() => {
    async function fetchRecipients() {
      try {
        setLoading(true);
        setError(null);

        const surveyData = await getSurveyById(survey.form_id);
        console.log('this is surveydata: ', surveyData);

        const freshSurvey = surveyData as BackendSurvey;

        const recipientSchools = Array.isArray(freshSurvey.recipients)
          ? freshSurvey.recipients
          : [];
        const ids = recipientSchools.map((r) => r.school_id);
        const names = recipientSchools.map((r) => r.school_name);

        setRecipientIds(ids);
        setRecipientSchoolNames(names);

        if (!ids.length) {
          setRecipients([]);
          setLoading(false);
          return;
        }

        const allUsers: DbUser[] = await getAllUsers();

        const matched = allUsers.filter((user) => {
          if (user.school_id != null && ids.includes(user.school_id)) return true;

          if (
            user.child_details?.some((c) => {
              const s = typeof c.school === 'string' ? parseInt(c.school, 10) : c.school;
              return s != null && !isNaN(s) && ids.includes(s);
            })
          ) {
            return true;
          }

          return false;
        });

        setRecipients(matched);
      } catch (err) {
        console.error('Error fetching recipients:', err);
        setError('Failed to load recipients.');
      } finally {
        setLoading(false);
      }
    }

    fetchRecipients();
  }, [survey.form_id]);

  useEffect(() => {
    if (!recipientIds.length) {
      setRecipientSchoolNames([]);
      return;
    }

    if (recipientSchoolNames.length === recipientIds.length) return;

    Promise.all(recipientIds.map(getCachedSchoolName)).then(setRecipientSchoolNames);
  }, [recipientIds, recipientSchoolNames.length]);

  if (loading)
    return (
      <div className="bg-white border border-[#DAE0DB] rounded-lg p-6">
        <h3 className="font-semibold text-[#111827] mb-4">Recipients</h3>
        <p className="text-[#6C8270] text-sm">Loading recipients…</p>
      </div>
    );

  if (error)
    return (
      <div className="bg-white border border-[#DAE0DB] rounded-lg p-6">
        <h3 className="font-semibold text-[#111827] mb-4">Recipients</h3>
        <p className="text-red-500 text-sm">{error}</p>
      </div>
    );

  return (
    <div className="bg-white border border-[#DAE0DB] rounded-lg p-6">
      <h3 className="font-semibold text-[#111827] mb-3">Recipients</h3>

      {recipientIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4 pb-4 border-b border-[#DAE0DB]">
          <span className="text-xs text-[#6C8270] font-medium">Recipient schools:</span>
          {recipientIds.map((id, index) => (
            <span
              key={id}
              className="text-xs px-2 py-0.5 rounded-full bg-[rgba(11,187,7,0.1)] text-[#50ab72] wrap-break-word min-w-0"
            >
              {recipientSchoolNames[index] ?? String(id)}
            </span>
          ))}
        </div>
      )}

      {recipientIds.length === 0 || recipients.length === 0 ? (
        <p className="text-[#6C8270] text-sm">No recipients</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#DAE0DB]">
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">Name</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">Email</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">Role</th>
                <th className="text-left py-2 px-3 text-[#6C8270] font-medium">School(s)</th>
              </tr>
            </thead>
            <tbody>
              {recipients.map((user) => (
                <tr key={user.user_id} className="border-b border-[#DAE0DB] hover:bg-[#F8FCF9]">
                  <td className="py-2 px-3 text-[#111827]">
                    {[user.first_name, user.last_name].filter(Boolean).join(' ') ||
                      `User #${user.user_id}`}
                  </td>
                  <td className="py-2 px-3 text-[#6C8270]">{user.email || '—'}</td>
                  <td className="py-2 px-3 text-[#111827] capitalize">{user.role || '—'}</td>
                  <td className="py-2 px-3 text-[#111827]">
                    {user.child_details
                      ?.map((c) => c.school)
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============================================================
// AVG TIME TO RESPOND CARD
// ============================================================

function AvgTimeToRespondCard({
  survey,
  responses,
}: {
  survey: Survey;
  responses: SurveyResponseWithUser[];
}) {
  const avgHours = getAvgHoursToRespond(survey.created_at ?? '', responses);
  let display = '—',
    subtitle = 'No responses yet';
  if (avgHours !== null) {
    if (avgHours < 1) {
      display = `${Math.round(avgHours * 60)}m`;
      subtitle = 'avg. minutes to respond';
    } else if (avgHours < 48) {
      display = `${avgHours.toFixed(1)}h`;
      subtitle = 'avg. hours to respond';
    } else {
      display = `${(avgHours / 24).toFixed(1)}d`;
      subtitle = 'avg. days to respond';
    }
  }
  return (
    <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
      <p className="text-sm text-[#6C8270] mb-1">Avg. Time to Respond</p>
      <p className="text-3xl font-bold text-[#111827]">{display}</p>
      <p className="text-xs text-[#6C8270] mt-1">{subtitle}</p>
    </div>
  );
}

// ============================================================
// RESPONSE TIMELINE CARD (with Weekly / Monthly / Yearly tabs)
// ============================================================

interface ResponseTimelineCardProps {
  responses: SurveyResponseWithUser[];
}

function ResponseTimelineCard({ responses }: ResponseTimelineCardProps) {
  const [view, setView] = useState<TimelineView>('weekly');

  const timelineData = calculateResponseTimeline(responses, view);

  const viewLabels: Record<TimelineView, string> = {
    weekly: 'Weekly',
    monthly: 'Monthly',
    yearly: 'Yearly',
  };

  return (
    <div className="bg-white border-2 border-[#50ab72] rounded-xl p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h3 className="text-lg font-semibold text-[#111827]">Response Timeline</h3>
        <div className="flex gap-2">
          {(['weekly', 'monthly', 'yearly'] as TimelineView[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1 text-xs rounded-full font-medium transition-colors ${
                view === v
                  ? 'bg-[#50ab72] text-white'
                  : 'border border-[#DAE0DB] text-[#6C8270] hover:bg-[#F8FCF9]'
              }`}
            >
              {viewLabels[v]}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-[#6C8270] mb-4">
        {view === 'weekly' && 'Responses over the last 7 days'}
        {view === 'monthly' && 'Responses over the last 12 months'}
        {view === 'yearly' && 'Responses over the last 5 years'}
      </p>

      <LineChart data={timelineData} />
    </div>
  );
}

// ============================================================
// RESPONSE FILTER PANEL — uses shared component
// ============================================================

const FILTERABLE_TYPES = new Set([
  'radiogroup',
  'checkbox',
  'dropdown',
  'single_choice',
  'multi_select',
  'boolean',
  'rating',
  'scale',
]);

function toFilterableQuestions(questions: SurveyElement[]): FilterableQuestion[] {
  return questions
    .filter((q) => FILTERABLE_TYPES.has(q.type) && q.choices?.length)
    .map((q) => ({
      name: q.name,
      title: q.title,
      choices: (q.choices ?? []).map((c) =>
        typeof c === 'string' ? { text: c, value: c } : { text: c.text, value: c.value },
      ),
    }));
}

// ============================================================
// SURVEY DETAIL VIEW
// ============================================================

interface SurveyDetailViewProps {
  survey: Survey;
  responses: SurveyResponseWithUser[];
}

function SurveyDetailView({ survey, responses }: SurveyDetailViewProps) {
  const [minResponses, setMinResponses] = useState<number>(survey.minResponse || 0);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({});

  useEffect(() => {
    getSurveyById(survey.form_id)
      .then((data) => {
        const fresh =
          (data as { survey?: Record<string, unknown> })?.survey ??
          (data as unknown as Record<string, unknown>);
        const target = (fresh?.min_responses ??
          fresh?.minResponse ??
          survey.minResponse ??
          0) as number;
        setMinResponses(Number(target));
      })
      .catch(() => {
        /* keep default */
      });
  }, [survey.form_id, survey.minResponse]);

  const allQuestions = extractQuestions((survey as unknown as Record<string, unknown>).schema_json);
  const filterableQuestions = toFilterableQuestions(allQuestions);
  const filteredResponses = applyFilters(
    responses.map((r) => ({ ...r, responses: r.responses as Record<string, unknown> })),
    activeFilters,
  ).map((r) => r as SurveyResponseWithUser);

  const totalResponses = filteredResponses.length;
  const completionRate =
    minResponses > 0 ? Math.min(100, Math.round((totalResponses / minResponses) * 100)) : 0;
  const todayResponses = calculateTodayResponses(filteredResponses);
  const handleExport = () => exportToCSV(survey, filteredResponses);

  return (
    <div className="space-y-6">
      <div className="bg-white border-b border-[#DAE0DB] rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0 flex-1 pr-8">
            <h2 className="text-2xl font-bold text-[#111827]">{survey.title}</h2>
            <p className="text-sm text-[#6C8270] mt-1 text-justify">{survey.description}</p>
          </div>
          <div className="flex-shrink-0 flex items-center gap-3">
            <button
              onClick={handleExport}
              className="px-4 py-2 text-sm text-[#6C8270] border border-[#DAE0DB] rounded-lg hover:bg-[#F8FCF9] transition-colors"
            >
              Export CSV
            </button>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                survey.status === 'open'
                  ? 'bg-[#50ab72] text-white'
                  : survey.status === 'closed'
                    ? 'bg-gray-500 text-white'
                    : 'bg-amber-500 text-white'
              }`}
            >
              {survey.status.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <ResponseFilterPanel
        questions={filterableQuestions}
        filters={activeFilters}
        totalCount={responses.length}
        filteredCount={filteredResponses.length}
        onChange={setActiveFilters}
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
          <p className="text-sm text-[#6C8270] mb-1">
            {Object.values(activeFilters).some((v) => v.length)
              ? 'Filtered Responses'
              : 'Total Responses'}
          </p>
          <p className="text-3xl font-bold text-[#111827]">{totalResponses}</p>
          <p className="text-xs text-[#50ab72] mt-1">
            {Object.values(activeFilters).some((v) => v.length)
              ? `of ${responses.length} total`
              : todayResponses > 0
                ? `↑ ${todayResponses} today`
                : 'No new responses today'}
          </p>
        </div>
        <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
          <p className="text-sm text-[#6C8270] mb-1">Target Responses</p>
          <p className="text-3xl font-bold text-[#111827]">{minResponses || '—'}</p>
          <p className="text-xs text-[#6C8270] mt-1">Minimum required</p>
        </div>
        <div className="bg-white border border-[#DAE0DB] rounded-lg p-4">
          <p className="text-sm text-[#6C8270] mb-1">Completion Rate</p>
          <p className="text-3xl font-bold text-[#111827]">
            {minResponses ? `${completionRate}%` : '—'}
          </p>
          <p className="text-xs text-[#6C8270] mt-1">
            {minResponses
              ? totalResponses >= minResponses
                ? 'Target achieved!'
                : 'In progress'
              : 'No target set'}
          </p>
        </div>
        <AvgTimeToRespondCard survey={survey} responses={filteredResponses} />
      </div>

      <ResponseTimelineCard responses={filteredResponses} />

      <RecipientsPanel survey={survey} />
      <IndividualResponsesPanel survey={survey} responses={filteredResponses} />

      <div className="bg-white border border-[#DAE0DB] rounded-lg p-6">
        <h3 className="font-semibold text-[#111827] mb-4">Key Insights</h3>
        <KeyInsights survey={survey} responses={filteredResponses} />
      </div>
    </div>
  );
}

// ============================================================
// KEY INSIGHTS
// ============================================================

interface KeyInsightsProps {
  survey: Survey;
  responses: SurveyResponseWithUser[];
}

const CHART_COLORS = [
  '#69aa56',
  '#60a5fa',
  '#f59e0b',
  '#a78bfa',
  '#f472b6',
  '#34d399',
  '#fb923c',
  '#38bdf8',
  '#e879f9',
  '#86efac',
];

const CHART_TYPES = new Set([
  'radiogroup',
  'checkbox',
  'dropdown',
  'rating',
  'boolean',
  'scale',
  'single_choice',
  'multi_select',
]);

const QUESTION_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  radiogroup: { label: 'Single Choice', color: 'bg-blue-100 text-blue-700' },
  dropdown: { label: 'Dropdown', color: 'bg-blue-100 text-blue-700' },
  single_choice: { label: 'Single Choice', color: 'bg-blue-100 text-blue-700' },
  checkbox: { label: 'Multi Select', color: 'bg-purple-100 text-purple-700' },
  multi_select: { label: 'Multi Select', color: 'bg-purple-100 text-purple-700' },
  rating: { label: 'Rating Scale', color: 'bg-amber-100 text-amber-700' },
  scale: { label: 'Rating Scale', color: 'bg-amber-100 text-amber-700' },
  boolean: { label: 'Yes / No', color: 'bg-teal-100 text-teal-700' },
  text: { label: 'Open Ended', color: 'bg-gray-100 text-gray-600' },
  comment: { label: 'Open Ended', color: 'bg-gray-100 text-gray-600' },
  short_text: { label: 'Open Ended', color: 'bg-gray-100 text-gray-600' },
  long_text: { label: 'Open Ended', color: 'bg-gray-100 text-gray-600' },
};

function QuestionTypeBadge({ type }: { type: string }) {
  const meta = QUESTION_TYPE_LABELS[type] ?? { label: type, color: 'bg-gray-100 text-gray-600' };
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${meta.color}`}>
      {meta.label}
    </span>
  );
}

const MULTI_SELECT_TYPES = new Set(['checkbox', 'multi_select']);

function aggregateQuestion(
  element: SurveyElement,
  responses: SurveyResponseWithUser[],
): { label: string; count: number }[] {
  const counts: Record<string, number> = {};
  const key = element.name;
  const isMulti = MULTI_SELECT_TYPES.has(element.type);

  for (const r of responses) {
    const raw = (r.responses as Record<string, unknown>)?.[key];
    if (raw === undefined || raw === null || raw === '') continue;

    let values: unknown[];
    if (Array.isArray(raw)) {
      values = raw;
    } else if (
      // Handle SurveyJS { values: [...], otherText: "" } shape in aggregation too
      typeof raw === 'object' &&
      raw !== null &&
      'values' in (raw as Record<string, unknown>)
    ) {
      const shaped = raw as { values: unknown[]; otherText?: string };
      values = [...(shaped.values ?? [])];
      if (shaped.otherText) values.push(shaped.otherText);
    } else if (isMulti && typeof raw === 'string') {
      values = raw
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      values = [raw];
    }

    for (const v of values) {
      const label = resolveAnswerLabel(element, v);
      counts[label] = (counts[label] || 0) + 1;
    }
  }

  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

type ChartKind = 'bar' | 'column' | 'pie';

const CHART_KIND_OPTIONS: { value: ChartKind; label: string }[] = [
  { value: 'bar', label: 'Horizontal bar' },
  { value: 'column', label: 'Vertical bar' },
  { value: 'pie', label: 'Pie chart' },
];

function slugify(s: string) {
  return s
    .slice(0, 50)
    .replace(/[^a-z0-9]/gi, '_')
    .replace(/_+/g, '_');
}

function DownloadIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function defaultChartKind(type: string): ChartKind {
  if (['radiogroup', 'dropdown', 'single_choice', 'boolean'].includes(type)) return 'pie';
  if (['rating', 'scale'].includes(type)) return 'column';
  return 'bar';
}

function QuestionCharts({
  survey,
  responses,
}: {
  survey: Survey;
  responses: SurveyResponseWithUser[];
}) {
  const questions = extractQuestions((survey as unknown as Record<string, unknown>).schema_json);
  const [chartKinds, setChartKinds] = useState<Record<string, ChartKind>>(() => {
    const init: Record<string, ChartKind> = {};
    for (const q of questions) init[q.name] = defaultChartKind(q.type);
    return init;
  });

  const [downloading, setDownloading] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

  const LABEL_MAX = 40;
  const truncate = (s: string) => (s.length > LABEL_MAX ? s.slice(0, LABEL_MAX) + '…' : s);

  const downloadCard = useCallback(async (name: string, title: string) => {
    const el = cardRefs.current.get(name);
    if (!el) return;
    setDownloading(name);
    try {
      const dataUrl = await toPng(el, { pixelRatio: 4, backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `${slugify(title)}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(null);
    }
  }, []);

  const downloadReport = useCallback(async () => {
    setDownloading('report');
    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 12;
      let y = margin;
      let first = true;

      for (const q of questions) {
        const el = cardRefs.current.get(q.name);
        if (!el) continue;
        const dataUrl = await toPng(el, { pixelRatio: 4, backgroundColor: '#ffffff' });
        const img = await new Promise<HTMLImageElement>((resolve) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.src = dataUrl;
        });
        const imgW = pageW - 2 * margin;
        const imgH = (img.height / img.width) * imgW;
        if (!first && y + imgH > pageH - margin) {
          pdf.addPage();
          y = margin;
        }
        pdf.addImage(dataUrl, 'PNG', margin, y, imgW, imgH);
        y += imgH + 6;
        first = false;
      }
      pdf.save(`${slugify(survey.title ?? 'report')}_insights.pdf`);
    } finally {
      setDownloading(null);
    }
  }, [questions, survey]);

  if (responses.length === 0 || questions.length === 0) return null;

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-[#111827] text-sm">Response breakdown by question</h4>
        <button
          onClick={downloadReport}
          disabled={downloading === 'report'}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-[#DAE0DB] bg-white text-[#374151] hover:border-[#69aa56] hover:text-[#69aa56] transition-colors disabled:opacity-50"
        >
          <DownloadIcon />
          {downloading === 'report' ? 'Generating…' : 'Download report'}
        </button>
      </div>

      {questions.map((q) => {
        if (!CHART_TYPES.has(q.type)) {
          const textAnswers = responses
            .flatMap((r) => {
              const raw = (r.responses as Record<string, unknown>)?.[q.name];

              if (typeof raw === 'string') return [raw.trim()];
              if (Array.isArray(raw)) {
                return raw.filter((x): x is string => typeof x === 'string').map((x) => x.trim());
              }

              return [];
            })
            .filter(Boolean);
          return (
            <div key={q.name} className="border border-[#DAE0DB] rounded-lg p-4">
              <div className="flex items-start gap-2 mb-3">
                <p className="text-sm font-medium text-[#111827] leading-snug flex-1">{q.title}</p>
                <QuestionTypeBadge type={q.type} />
              </div>
              {textAnswers.length === 0 ? (
                <p className="text-xs text-[#9ca3af]">No responses yet.</p>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                  {textAnswers.map((ans, i) => (
                    <div
                      key={i}
                      className="text-sm text-[#374151] bg-[#F8FCF9] border border-[#DAE0DB] rounded-md px-3 py-2"
                    >
                      {ans}
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-[#9ca3af] mt-2 text-right">
                {textAnswers.length} response{textAnswers.length !== 1 ? 's' : ''}
              </p>
            </div>
          );
        }

        const data = aggregateQuestion(q, responses);
        if (data.length === 0) return null;

        const maxCount = Math.max(...data.map((d) => d.count));
        const kind = chartKinds[q.name] ?? defaultChartKind(q.type);
        const total = responses.length;
        const pctLabel = (count: number) =>
          total > 0 ? `${count} (${((count / total) * 100).toFixed(1)}%)` : String(count);

        return (
          <div
            key={q.name}
            ref={(el) => {
              cardRefs.current.set(q.name, el);
            }}
            className="border border-[#DAE0DB] rounded-lg p-4"
          >
            <div className="flex items-start gap-2 mb-3">
              <p className="text-sm font-medium text-[#111827] leading-snug flex-1">{q.title}</p>
              <QuestionTypeBadge type={q.type} />
              <select
                value={kind}
                onChange={(e) =>
                  setChartKinds((prev) => ({ ...prev, [q.name]: e.target.value as ChartKind }))
                }
                className="text-xs border border-[#DAE0DB] rounded-md px-2 py-1 bg-white text-[#374151] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#69aa56]/30 focus:border-[#69aa56]"
                style={{ minWidth: 120 }}
              >
                {CHART_KIND_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => downloadCard(q.name, q.title ?? q.name)}
                disabled={downloading === q.name}
                title="Download chart"
                className="flex items-center justify-center p-1.5 rounded-md border border-[#DAE0DB] bg-white text-[#6b7280] hover:border-[#69aa56] hover:text-[#69aa56] transition-colors disabled:opacity-50"
              >
                {downloading === q.name ? (
                  <svg
                    className="animate-spin"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10" strokeOpacity=".25" />
                    <path d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                ) : (
                  <DownloadIcon />
                )}
              </button>
            </div>

            {kind === 'bar' && (
              <ResponsiveContainer width="100%" height={Math.max(100, data.length * 32)}>
                <BarChart
                  data={data.map((d) => ({ ...d, shortLabel: truncate(d.label) }))}
                  layout="vertical"
                  margin={{ top: 0, right: 56, left: 8, bottom: 0 }}
                >
                  <XAxis
                    type="number"
                    domain={[0, maxCount]}
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortLabel"
                    width={220}
                    tick={{ fontSize: 12, fill: '#374151' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(105,170,86,0.06)' }}
                    formatter={(value) => [pctLabel(Number(value)), 'Responses']}
                    labelFormatter={(_label, payload) => payload?.[0]?.payload?.label ?? _label}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DAE0DB' }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={22}>
                    {data.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}

            {kind === 'column' && (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={data.map((d) => ({ ...d, shortLabel: truncate(d.label) }))}
                  margin={{ top: 8, right: 16, left: 0, bottom: 120 }}
                >
                  <XAxis
                    dataKey="shortLabel"
                    tick={{ fontSize: 10, fill: '#374151' }}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    domain={[0, maxCount]}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(105,170,86,0.06)' }}
                    formatter={(value) => [pctLabel(Number(value)), 'Responses']}
                    labelFormatter={(_label, payload) => payload?.[0]?.payload?.label ?? _label}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DAE0DB' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                    {data.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}

            {kind === 'pie' && (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                      if ((percent ?? 0) < 0.04) return null;
                      const RADIAN = Math.PI / 180;
                      const r = innerRadius + (outerRadius - innerRadius) * 0.55;
                      const x = cx + r * Math.cos(-(midAngle ?? 0) * RADIAN);
                      const y = cy + r * Math.sin(-(midAngle ?? 0) * RADIAN);
                      return (
                        <text
                          x={x}
                          y={y}
                          fill="white"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={11}
                          fontWeight={600}
                        >{`${((percent ?? 0) * 100).toFixed(0)}%`}</text>
                      );
                    }}
                    labelLine={false}
                  >
                    {data.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [pctLabel(Number(value)), name]}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #DAE0DB' }}
                  />
                  <Legend
                    formatter={(value) => (
                      <span style={{ fontSize: 12, color: '#374151' }}>{truncate(value)}</span>
                    )}
                    wrapperStyle={{ paddingTop: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}

            <div className="flex justify-end mt-1">
              <span className="text-xs text-[#9ca3af]">{total} respondents</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function KeyInsights({ survey, responses }: KeyInsightsProps) {
  const insights = generateKeyInsights(survey, responses);
  return (
    <div>
      <div className="space-y-3">
        {insights.map((insight, i) => (
          <div key={i} className="flex items-start gap-2 text-sm">
            <span className={insight.type === 'warning' ? 'text-amber-600' : 'text-[#50ab72]'}>
              {insight.type === 'warning' ? '!' : '✓'}
            </span>
            <span className="text-[#6C8270]">{insight.message}</span>
          </div>
        ))}
        {insights.length === 0 && (
          <p className="text-[#6C8270]">No insights available yet. Waiting for more responses...</p>
        )}
      </div>
      <QuestionCharts survey={survey} responses={responses} />
    </div>
  );
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function calculateResponseTimeline(
  responses: SurveyResponseWithUser[],
  view: TimelineView = 'weekly',
): Array<{ date: string; responses: number }> {
  if (view === 'weekly') {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });
    return last7Days.map((dateStr) => {
      const count = responses.filter((r) => {
        if (!r.created_at) return false;
        const d = new Date(r.created_at);
        if (isNaN(d.getTime())) return false;
        return d.toISOString().split('T')[0] === dateStr;
      }).length;
      const label = new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'numeric',
        day: 'numeric',
      });
      return { date: label, responses: count };
    });
  }

  if (view === 'monthly') {
    const months = Array.from({ length: 12 }, (_, i) => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - (11 - i));
      return { year: d.getFullYear(), month: d.getMonth() };
    });
    return months.map(({ year, month }) => {
      const count = responses.filter((r) => {
        const d = new Date(r.created_at);
        return d.getFullYear() === year && d.getMonth() === month;
      }).length;
      const label = new Date(year, month, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      return { date: label, responses: count };
    });
  }

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - (4 - i));
  return years.map((year) => {
    const count = responses.filter((r) => new Date(r.created_at).getFullYear() === year).length;
    return { date: String(year), responses: count };
  });
}

function calculateTodayResponses(responses: SurveyResponseWithUser[]): number {
  const today = new Date().toISOString().split('T')[0];
  return responses.filter((r) => {
    if (!r.created_at) return false;
    const d = new Date(r.created_at);
    if (isNaN(d.getTime())) return false;
    return d.toISOString().split('T')[0] === today;
  }).length;
}

function generateKeyInsights(
  survey: Survey,
  responses: SurveyResponseWithUser[],
): Array<{ type: 'success' | 'warning'; message: string }> {
  const insights: Array<{ type: 'success' | 'warning'; message: string }> = [];
  const target =
    ((survey as unknown as Record<string, unknown>)?.min_responses as number) ??
    survey.minResponse ??
    0;
  if (responses.length >= target) {
    insights.push({
      type: 'success',
      message: `Target of ${target} responses achieved! (${responses.length} total)`,
    });
  } else {
    insights.push({
      type: 'warning',
      message: `${target - responses.length} more responses needed to reach target`,
    });
  }
  const orgCounts: Record<string, number> = {};
  responses.forEach((r) => {
    const org = r.organisation || 'Unknown';
    orgCounts[org] = (orgCounts[org] || 0) + 1;
  });
  Object.entries(orgCounts).forEach(([org, count]) => {
    if (count < 3 && responses.length > 10)
      insights.push({
        type: 'warning',
        message: `Low response rate from ${org} (${count} responses)`,
      });
  });
  const todayCount = calculateTodayResponses(responses);
  if (todayCount > 0)
    insights.push({
      type: 'success',
      message: `${todayCount} new ${todayCount === 1 ? 'response' : 'responses'} received today`,
    });
  return insights;
}

function exportToCSV(survey: Survey, responses: SurveyResponseWithUser[]) {
  if (!responses.length) {
    alert('No responses to export');
    return;
  }
  const headers = ['Response ID', 'User ID', 'Name', 'Role', 'Schools', 'Submitted At'];
  const elements = extractQuestions(survey.schema_json);
  elements.forEach((el) => headers.push(el.title));

  const rows = responses.map((response) => {
    const row = [
      response.response_id,
      response.user_id || 'Public',
      response.user_id ? `User #${response.user_id}` : 'Public Respondent',
      response.role || 'N/A',
      response.organisation || 'N/A',
      new Date(response.created_at).toLocaleString('en-SG', { timeZone: 'Asia/Singapore' }),
    ];
    elements.forEach((el) => {
      const answer = response.responses[el.id ?? el.name];
      row.push(Array.isArray(answer) ? answer.join('; ') : answer != null ? String(answer) : '');
    });
    return row;
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${survey.title.replace(/[^a-z0-9]/gi, '_')}_responses.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export function SurveyInsights({ preselectedSurveyId }: { preselectedSurveyId?: number | null }) {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState<number | null>(
    preselectedSurveyId || null,
  );
  const [selectedSurveyDetail, setSelectedSurveyDetail] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponseWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSurveys();
  }, []);

  useEffect(() => {
    if (preselectedSurveyId) setSelectedSurveyId(preselectedSurveyId);
  }, [preselectedSurveyId]);

  async function fetchSurveys() {
    try {
      setLoading(true);
      const data = await getAllSurveys();
      if (Array.isArray(data)) setSurveys(data as unknown as Survey[]);
      else if (
        data &&
        typeof data === 'object' &&
        'surveys' in data &&
        Array.isArray((data as Record<string, unknown>).surveys)
      )
        setSurveys((data as Record<string, unknown>).surveys as unknown as Survey[]);
      else {
        console.error('Unexpected data format:', data);
        setSurveys([]);
      }
    } catch (error) {
      console.error('Error fetching surveys:', error);
      setSurveys([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchResponses(surveyId: number) {
    try {
      const data = await getSurveyResponses(surveyId);
      const rawResponses = Array.isArray(data) ? data : [];

      const validResponses = rawResponses
        .filter((r) => {
          if (!r.created_at) return false;
          const d = new Date(r.created_at);
          return !isNaN(d.getTime());
        })
        .map((r) => ({
          ...r,
          role: r.role || (r as Record<string, unknown>).user_role || null,
        }));

      setResponses(validResponses as SurveyResponseWithUser[]);
    } catch (error) {
      console.error('Error fetching responses:', error);
      setResponses([]);
    }
  }

  useEffect(() => {
    if (selectedSurveyId) fetchResponses(selectedSurveyId);
  }, [selectedSurveyId]);

  useEffect(() => {
    if (!selectedSurveyId) {
      setSelectedSurveyDetail(null);
      return;
    }

    getSurveyById(selectedSurveyId)
      .then((data) => {
        const survey = (data as { survey?: Survey })?.survey ?? (data as unknown as Survey);
        setSelectedSurveyDetail(survey);
      })
      .catch(() => setSelectedSurveyDetail(null));
  }, [selectedSurveyId]);

  const selectedSurvey = surveys?.find((s) => s.form_id === selectedSurveyId);

  if (loading)
    return (
      <main className="min-h-screen bg-[#F8FCF9] w-full flex items-center justify-center">
        <p className="text-[#6C8270]">Loading surveys...</p>
      </main>
    );

  if (!surveys)
    return (
      <main className="min-h-screen bg-[#F8FCF9] w-full flex items-center justify-center">
        <p className="text-[#6C8270]">Error loading surveys. Please try again.</p>
      </main>
    );

  return (
    <main className="min-h-screen bg-[#F8FCF9] w-full">
      <div className="bg-white border-b border-[#DAE0DB]">
        <div className="w-full px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#111827]">Survey Analytics Dashboard</h1>
              <p className="text-sm text-[#6C8270] mt-1">
                View and analyze survey responses across all your surveys
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-6 py-8">
        {!selectedSurveyId ? (
          <>
            <OverviewStats surveys={surveys} />
            <SurveySelector
              surveys={surveys}
              selectedSurveyId={selectedSurveyId}
              onSelectSurvey={setSelectedSurveyId}
            />
            <div className="bg-white border border-[#DAE0DB] rounded-lg p-6">
              <h3 className="font-semibold text-[#111827] mb-4">All Surveys</h3>
              {surveys.length === 0 ? (
                <p className="text-[#6C8270]">No surveys found. Create your first survey!</p>
              ) : (
                <div className="space-y-3">
                  {surveys.map((survey) => (
                    <div
                      key={survey.form_id}
                      className="border border-[#DAE0DB] rounded-lg p-4 hover:bg-[#F8FCF9] cursor-pointer transition-colors"
                      onClick={() => setSelectedSurveyId(survey.form_id)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="font-medium text-[#111827]">{survey.title}</h4>
                              <p className="text-sm text-[#6C8270] mt-1 text-justify">
                                {survey.description}
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium ${
                                survey.status === 'open'
                                  ? 'bg-[#50ab72] text-white'
                                  : survey.status === 'closed'
                                    ? 'bg-gray-500 text-white'
                                    : 'bg-amber-500 text-white'
                              }`}
                            >
                              {survey.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <SurveySelector
              surveys={surveys}
              selectedSurveyId={selectedSurveyId}
              onSelectSurvey={setSelectedSurveyId}
            />
            {selectedSurveyDetail ? (
              <SurveyDetailView
                key={selectedSurveyId}
                survey={selectedSurveyDetail}
                responses={responses}
              />
            ) : selectedSurvey ? (
              <div className="bg-white border border-[#DAE0DB] rounded-lg p-6">
                <p className="text-[#6C8270]">Loading survey details...</p>
              </div>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
