'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { me } from '@/src/lib/api/auth';
import {
  listDashboards,
  mapDashboards,
  saveDashboard,
  deleteDashboard,
} from '@/src/lib/api/dashboards';
import { ApiError } from '@/src/lib/api/client';
import DashboardGrid from '../../../../../components/features/Dashboard/DashboardGrid';
import DashboardTabs from '../../../../../components/features/Dashboard/DashboardTabs';
import CreateDashboardModal from '../../../../../components/features/Dashboard/CreateDashboardModal';
import EditDashboardModal from '../../../../../components/features/Dashboard/EditDashboardModal';
import { Dashboard, DashboardLayoutType } from '../../../../../types/dashboard';
import { getSurveyResponses } from '@/src/lib/api/responses';
import { getSurveyById } from '@/src/lib/api/surveys';
import dynamic from 'next/dynamic';
import Button from '@mui/material/Button';
import {
  ResponseFilterPanel,
  applyFilters,
  type ActiveFilters,
  type FilterableQuestion,
} from '../../../../../components/features/Dashboard/ResponseFilterPanel';
import {
  addPdfHeader,
  getDateRange,
  type PdfMeta,
} from '../../../../../components/features/Dashboard/pdfUtils';

const PivotTableV2 = dynamic(
  () => import('../../../../../components/features/visualisation/pivotTableV2'),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-500 font-medium">Initializing Visualization Engine...</p>
      </div>
    ),
  },
);

export default function VisualisationPage() {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [activeDashboardId, setActiveDashboardId] = useState<string>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isExploring, setIsExploring] = useState(false);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const [liveData, setLiveData] = useState<{ responses: Record<string, unknown> }[]>([]);
  const [liveSchema, setLiveSchema] = useState<{ fields: { id: string; label: string }[] } | null>(
    null,
  );
  const [filterableQuestions, setFilterableQuestions] = useState<FilterableQuestion[]>([]);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({});
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [surveyNames, setSurveyNames] = useState<string[]>([]);
  const [zoom, setZoom] = useState(0.85);
  const cardRefsMap = useRef<Map<number, HTMLDivElement>>(new Map());
  const pdfMetaRef = useRef<PdfMeta>({});

  const handleCardRef = useCallback((index: number, el: HTMLDivElement | null) => {
    if (el) cardRefsMap.current.set(index, el);
    else cardRefsMap.current.delete(index);
  }, []);

  const handleDownloadDashboardPDF = useCallback(async () => {
    const cards = Array.from(cardRefsMap.current.entries())
      .sort(([a], [b]) => a - b)
      .map(([, el]) => el)
      .filter((el) => el.querySelector('.pvtTable, .js-plotly-plot, canvas, svg'));

    if (cards.length === 0) return;
    setDownloadingPDF(true);

    try {
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 10;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        // Hide toolbar inside the card
        const toolbar =
          card.querySelector<HTMLElement>('[data-toolbar]') ??
          card.querySelector<HTMLElement>('.absolute.top-2.right-2');
        if (toolbar) toolbar.style.display = 'none';
        // Force landscape dimensions and unconstrain height so nothing is clipped
        const prevWidth = card.style.width;
        const prevMinWidth = card.style.minWidth;
        const prevHeight = card.style.height;
        const prevMaxHeight = card.style.maxHeight;
        const prevOverflow = card.style.overflow;
        card.style.width = '1200px';
        card.style.minWidth = '1200px';
        card.style.height = 'auto';
        card.style.maxHeight = 'none';
        card.style.overflow = 'visible';
        window.dispatchEvent(new Event('resize'));
        await new Promise((r) => setTimeout(r, 400));
        const dataUrl = await toPng(card, { pixelRatio: 4, backgroundColor: '#ffffff' });
        card.style.width = prevWidth;
        card.style.minWidth = prevMinWidth;
        card.style.height = prevHeight;
        card.style.maxHeight = prevMaxHeight;
        card.style.overflow = prevOverflow;
        if (toolbar) toolbar.style.display = '';

        const img = await new Promise<HTMLImageElement>((resolve) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.src = dataUrl;
        });

        if (i > 0) pdf.addPage();

        // Extract chart title from the card's heading element
        const titleEl = card.querySelector<HTMLElement>('h2, h3, [data-chart-title]');
        const chartTitle = titleEl?.textContent?.trim() ?? `Chart ${i + 1}`;
        const headerBottom = addPdfHeader(pdf, chartTitle, pdfMetaRef.current, {
          current: i + 1,
          total: cards.length,
        });

        const availW = pageW - margin * 2;
        const availH = pageH - headerBottom - margin;
        const scale = Math.min(availW / img.width, availH / img.height);
        const imgW = img.width * scale;
        const imgH = img.height * scale;
        const x = margin + (availW - imgW) / 2;
        const y = headerBottom + (availH - imgH) / 2;
        pdf.addImage(dataUrl, 'PNG', x, y, imgW, imgH);
      }

      const dash = dashboards.find((d) => d.id === activeDashboardId);
      const name = dash?.name ?? 'dashboard';
      pdf.save(`${name.replace(/[^a-z0-9]/gi, '_')}.pdf`);
    } finally {
      setDownloadingPDF(false);
    }
  }, [dashboards, activeDashboardId]);

  // Fetch user session then load dashboards
  // Fetch user session then load dashboards
  useEffect(() => {
    const initData = async () => {
      try {
        const user = await me();
        setUserEmail(user.email);
        const rows = await listDashboards(user.email);
        const mapped = mapDashboards(rows);
        setDashboards(mapped);
        if (mapped.length > 0) setActiveDashboardId(mapped[0].id);
      } catch (err) {
        console.error('Initialization failed:', err);
      }
    };
    initData();
  }, []);

  // NEW: Fetch Data for the Active Dashboard
  useEffect(() => {
    const fetchDashboardData = async () => {
      const activeDash = dashboards.find((d) => d.id === activeDashboardId);
      if (!activeDash || activeDash.surveyIds.length === 0) {
        setLiveData([]);
        setLiveSchema(null);
        setFilterableQuestions([]);
        setActiveFilters({});
        return;
      }

      try {
        // Fetch All selected surveys to get schemas and responses
        const data = await Promise.all(
          activeDash.surveyIds.map(async (id) => {
            const [surveyRes, responses] = await Promise.all([
              getSurveyById(Number(id)),
              getSurveyResponses(Number(id)),
            ]);
            return { survey: surveyRes, responses };
          }),
        );

        // Combine Schemas (Questions)
        const combinedFields: { id: string; label: string }[] = [];
        const combinedFilterable: FilterableQuestion[] = [];
        const allResponses: { responses: Record<string, unknown> }[] = [];
        const seenQuestionIds = new Set<string>();

        const FILTERABLE_Q_TYPES = new Set([
          'radiogroup',
          'checkbox',
          'dropdown',
          'single_choice',
          'multi_select',
          'boolean',
          'rating',
          'scale',
        ]);

        data.forEach(({ survey, responses }) => {
          const schema = survey.schema_json as {
            questions?: Record<string, unknown>[];
            pages?: { elements?: Record<string, unknown>[] }[];
          };
          if (!schema) return;

          const extractQuestions = (elements: Record<string, unknown>[]) => {
            elements.forEach((q) => {
              const qId = String(q.id || q.name);
              const qText = String(q.question || q.title || q.name);
              const qType = String(q.type || '');

              // Filter out open-ended questions for quantitative focus
              if (
                activeDash.questionIds.includes(qId) &&
                !seenQuestionIds.has(qId) &&
                qType !== 'text' &&
                qType !== 'comment' &&
                qType !== 'commentbox'
              ) {
                combinedFields.push({ id: qId, label: qText });
                seenQuestionIds.add(qId);

                // Collect choices for filterable types
                if (FILTERABLE_Q_TYPES.has(qType)) {
                  const rawChoices = q.choices as
                    | Array<{ text?: string; value?: string } | string>
                    | undefined;
                  const choices = (rawChoices ?? [])
                    .map((c) =>
                      typeof c === 'string'
                        ? { text: c, value: c }
                        : {
                            text: String(c.text ?? c.value ?? ''),
                            value: String(c.value ?? c.text ?? ''),
                          },
                    )
                    .filter((c) => c.value);
                  if (choices.length > 0) {
                    combinedFilterable.push({ name: qText, title: qText, choices });
                  }
                }
              }
            });
          };

          // Handle legacy format
          if (Array.isArray(schema.questions)) {
            extractQuestions(schema.questions);
          }

          // Handle SurveyJS format
          if (Array.isArray(schema.pages)) {
            schema.pages.forEach((page) => {
              if (Array.isArray(page.elements)) {
                extractQuestions(page.elements);
              }
            });
          }
          allResponses.push(...(responses as { responses: Record<string, unknown> }[]));
        });

        setLiveSchema({ fields: combinedFields });
        setFilterableQuestions(combinedFilterable);
        setActiveFilters({});
        setLiveData(allResponses);
        setSurveyNames(data.map(({ survey }) => (survey as { title?: string }).title ?? 'Survey'));
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      }
    };

    fetchDashboardData();
  }, [activeDashboardId, dashboards]);

  // Apply filters to raw response data
  const filteredLiveData = React.useMemo(
    () => applyFilters(liveData, activeFilters),
    [liveData, activeFilters],
  );

  // Build PDF metadata (survey names, date range, active filters)
  const pdfMeta = React.useMemo<PdfMeta>(() => {
    const activeFilterEntries = Object.entries(activeFilters).filter(([, v]) => v.length > 0);
    return {
      surveyNames,
      responseCount: filteredLiveData.length,
      dateRange: getDateRange(filteredLiveData as { created_at?: string }[]),
      filters: activeFilterEntries.map(([question, values]) => ({ question, values })),
    };
  }, [surveyNames, filteredLiveData, activeFilters]);
  // Keep ref in sync so the PDF callback always has fresh metadata
  pdfMetaRef.current = pdfMeta;

  // Flatten live survey responses using the live schema
  const flatData = React.useMemo(() => {
    if (!filteredLiveData?.length || !liveSchema?.fields?.length) return [];

    return filteredLiveData.map((r) => {
      const row: Record<string, unknown> = {};
      liveSchema.fields.forEach((f) => {
        const val = (r.responses as Record<string, unknown>)?.[f.id];
        row[f.label] = val !== undefined ? val : null;
      });
      return row;
    });
  }, [filteredLiveData, liveSchema]);

  // Get Active Dashboard
  const activeDashboard = dashboards.find((d) => d.id === activeDashboardId);
  const widgets = activeDashboard?.widgets || [];

  // --- Actions ---

  const handleCreateDashboard = (
    name: string,
    description: string,
    layout: DashboardLayoutType,
    surveyIds: string[],
    questionIds: string[],
  ) => {
    const newDashboard: Dashboard = {
      id: `dash-${Date.now()}`,
      name,
      description,
      layoutType: layout,
      widgets: [],
      surveyIds,
      questionIds,
    };
    setDashboards((prev) => {
      const newDashboards = [...prev, newDashboard];
      // If this is the first dashboard, make it active
      if (prev.length === 0) {
        setActiveDashboardId(newDashboard.id);
      }
      return newDashboards;
    });
    setActiveDashboardId(newDashboard.id);

    setIsCreateModalOpen(false);
  };

  const handleEditDashboard = async (
    name: string,
    description: string,
    layout: DashboardLayoutType,
    surveyIds: string[],
    questionIds: string[],
  ) => {
    if (!activeDashboardId || !activeDashboard || !userEmail) return;

    // Optimistic update
    setDashboards((prev) =>
      prev.map((d) => {
        if (d.id !== activeDashboardId) return d;
        return {
          ...d,
          name,
          description,
          layoutType: layout,
          surveyIds,
          questionIds,
        };
      }),
    );

    const isNew = activeDashboard.id.startsWith('dash-');
    const payload = {
      dashboard_id: isNew ? undefined : Number(activeDashboard.id),
      email: userEmail,
      name,
      description,
      layoutType: layout,
      widgets: activeDashboard.widgets,
      surveyIds,
      questionIds,
    };

    setIsSaving(true);
    try {
      const updated = await saveDashboard(payload);

      if (isNew) {
        setDashboards((prev) =>
          prev.map((d) =>
            d.id === activeDashboard.id ? { ...d, id: String(updated.dashboard_id) } : d,
          ),
        );
        setActiveDashboardId(String(updated.dashboard_id));
      }

      showNotification('success', 'Dashboard details saved successfully!');
    } catch (err) {
      if (err instanceof ApiError) {
        showNotification('error', err.message);
      } else {
        showNotification('error', 'A network error occurred while saving.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const getCleanPivotState = (state: Record<string, unknown>) => {
    return {
      rows: (state.rows as string[]) || [],
      cols: (state.cols as string[]) || [],
      vals: (state.vals as string[]) || [],
      aggregatorName: (state.aggregatorName as string) || 'Count',
      rendererName: (state.rendererName as string) || 'Grouped Column Chart',
      valueFilter: (state.valueFilter as Record<string, boolean>) || {},
      ...(state.customTitle ? { customTitle: state.customTitle as string } : {}),
      // We explicitly exclude: aggregators, rendererOptions (Plotly layout),
      // and internal library metadata to keep the database small.
    };
  };

  /**
   * Writes a widget into the given slot. Shared by both paths so the
   * save/state logic stays in one place.
   */
  const writeWidget = (index: number, pivotState: Record<string, unknown>) => {
    if (!activeDashboardId) return;

    const cleanedPivotState = getCleanPivotState(pivotState);

    setDashboards((prev) =>
      prev.map((d) => {
        if (d.id !== activeDashboardId) return d;

        const newWidgets = [...d.widgets];
        newWidgets[index] = {
          id: newWidgets[index]?.id ?? `widget-${Date.now()}`,
          questionId: cleanedPivotState.rows[0] ?? '',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          chartType: cleanedPivotState.rendererName as any,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          aggregation: cleanedPivotState.aggregatorName as any,
          pivotState: cleanedPivotState,
        };

        return { ...d, widgets: newWidgets };
      }),
    );
  };

  /** AI path: called directly from DashboardCell with completed pivotState */
  const handleApplyWidget = (index: number, pivotState: Record<string, unknown>) => {
    writeWidget(index, pivotState);
  };

  /** Manual path: opens the full-screen PivotTable editor */
  const handleManualWidget = (index: number) => {
    setActiveSlot(index);
    setIsExploring(true);
  };

  /** Called when the user saves from the full-screen PivotTable editor */
  const handleSaveFromPivot = (pivotState: unknown) => {
    if (activeSlot === null) return;
    writeWidget(activeSlot, pivotState as Record<string, unknown>);
    setIsExploring(false);
    setActiveSlot(null);
  };

  const handleSaveDashboard = async () => {
    if (!activeDashboard || !userEmail) return;

    setIsSaving(true);
    try {
      const isNew = activeDashboard.id.startsWith('dash-');

      const payload = {
        dashboard_id: isNew ? undefined : Number(activeDashboard.id),
        email: userEmail,
        name: activeDashboard.name,
        description: activeDashboard.description,
        layoutType: activeDashboard.layoutType,
        widgets: activeDashboard.widgets,
        surveyIds: activeDashboard.surveyIds,
        questionIds: activeDashboard.questionIds,
      };

      const updated = await saveDashboard(payload);

      // update id if newly created
      if (isNew) {
        setDashboards((prev) =>
          prev.map((d) =>
            d.id === activeDashboard.id ? { ...d, id: String(updated.dashboard_id) } : d,
          ),
        );
        setActiveDashboardId(String(updated.dashboard_id));
      }

      showNotification('success', 'Changes saved successfully!');
    } catch (err) {
      if (err instanceof ApiError) {
        showNotification('error', err.message);
      } else {
        showNotification('error', 'A network error occurred while saving.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteDashboard = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete dashboard "${name}"?`)) return;

    // If it's a saved dashboard (numeric ID converted to string, so check if it's NOT starting with 'dash-')
    const isSaved = !id.startsWith('dash-');

    if (isSaved) {
      try {
        await deleteDashboard(Number(id));
        showNotification('success', 'Dashboard deleted successfully');
      } catch (err) {
        console.error(err);
        showNotification('error', 'Failed to delete dashboard');
        return;
      }
    } else {
      showNotification('success', 'Draft dashboard removed');
    }

    // Update state
    setDashboards((prev) => {
      const remaining = prev.filter((d) => d.id !== id);
      if (activeDashboardId === id && remaining.length > 0) {
        setActiveDashboardId(remaining[0].id);
      } else if (remaining.length === 0) {
        setActiveDashboardId('');
      }
      return remaining;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="w-full">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              Dashboard Builder
            </h1>
            <p className="text-gray-500 mt-2">
              Design your insights by adding and configuring widgets.
            </p>
          </div>
        </div>

        {/* Dashboard Tabs Navigation */}
        <DashboardTabs
          dashboards={dashboards}
          activeDashboardId={activeDashboardId}
          onSwitchDashboard={setActiveDashboardId}
          onAddDashboard={() => setIsCreateModalOpen(true)}
          onDeleteDashboard={handleDeleteDashboard}
        />

        {activeDashboard && (
          <div className="mb-6 flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-gray-200 pb-6">
            <div className="flex items-start gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{activeDashboard.name}</h2>
                {activeDashboard.description && (
                  <p className="text-gray-500 mt-1 max-w-2xl">{activeDashboard.description}</p>
                )}
              </div>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors focus:outline-none"
                title="Edit Dashboard Details"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-3">
              {/* Zoom controls */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-1 py-1">
                <button
                  onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(1)))}
                  className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white hover:shadow text-gray-600 font-bold transition-all text-lg leading-none"
                  title="Zoom out"
                >
                  −
                </button>
                <span className="text-xs font-semibold text-gray-600 w-10 text-center select-none">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(1)))}
                  className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white hover:shadow text-gray-600 font-bold transition-all text-lg leading-none"
                  title="Zoom in"
                >
                  +
                </button>
                <button
                  onClick={() => setZoom(1)}
                  className="text-[10px] font-medium text-gray-400 hover:text-gray-700 px-1 transition-colors"
                  title="Reset zoom"
                >
                  ↺
                </button>
              </div>
              <button
                onClick={handleDownloadDashboardPDF}
                disabled={downloadingPDF || !activeDashboard}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 text-sm font-medium transition-colors disabled:opacity-50"
              >
                {downloadingPDF ? (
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
                {downloadingPDF ? 'Generating…' : 'Download PDF'}
              </button>
              <Button
                variant="contained"
                onClick={handleSaveDashboard}
                disabled={isSaving}
                sx={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: '8px',
                  px: 2,
                  py: 1,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                  '&:hover': {
                    backgroundColor: '#4338ca',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                  },
                  '&.Mui-disabled': {
                    backgroundColor: '#c7d2fe',
                    color: '#ffffff',
                  },
                }}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        )}

        {dashboards.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-16 text-center animate-in fade-in zoom-in-95 duration-500">
            <div className="mx-auto w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
              <span className="text-3xl text-indigo-600">+</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Dashboards Yet</h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              Create your first dashboard to start visualizing your data with customizable layouts
              and charts.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5"
            >
              Create Dashboard
            </button>
          </div>
        ) : (
          <>
            {isExploring ? (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
                <div className="bg-white p-8 rounded-2xl shadow-xl max-h-[95vh] overflow-y-auto w-fit animate-in zoom-in-95 duration-300">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                      Configure Widget for Slot {activeSlot! + 1}
                    </h2>
                    <p className="text-sm text-gray-500">
                      Drag and drop attributes to build your visualization.
                    </p>
                  </div>
                  <PivotTableV2
                    data={flatData}
                    onSave={handleSaveFromPivot}
                    onCancel={() => setIsExploring(false)}
                    initialState={activeSlot !== null ? widgets[activeSlot]?.pivotState : undefined}
                  />
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in duration-700">
                {activeDashboard && (
                  <>
                    {filterableQuestions.length > 0 && (
                      <div className="mb-4">
                        <ResponseFilterPanel
                          questions={filterableQuestions}
                          filters={activeFilters}
                          totalCount={liveData.length}
                          filteredCount={filteredLiveData.length}
                          onChange={setActiveFilters}
                        />
                      </div>
                    )}
                    <DashboardGrid
                      widgets={widgets}
                      onApplyWidget={handleApplyWidget}
                      onManualWidget={handleManualWidget}
                      surveySchema={liveSchema ?? { fields: [] }}
                      surveyResponses={filteredLiveData}
                      layoutType={activeDashboard.layoutType}
                      onCardRef={handleCardRef}
                      pdfMeta={pdfMeta}
                      zoom={zoom}
                    />
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Dashboard Modal */}
      <CreateDashboardModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateDashboard}
      />

      {/* Edit Dashboard Modal */}
      <EditDashboardModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onEdit={handleEditDashboard}
        dashboard={activeDashboard || null}
      />

      {/* Notification Toast */}
      {notification && (
        <div
          className={`fixed bottom-8 right-8 z-[100] animate-in fade-in slide-in-from-right-8 duration-300`}
        >
          <div
            className={`${
              notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            } text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 min-w-[320px]`}
          >
            {notification.type === 'success' ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            )}
            <div>
              <p className="font-bold">{notification.type === 'success' ? 'Success' : 'Error'}</p>
              <p className="text-sm opacity-90">{notification.message}</p>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="ml-auto opacity-70 hover:opacity-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
