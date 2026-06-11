'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SurveyList, showToast, type Survey } from '@/src/components/ui/surveyList';
import { SurveyTemplateList } from '@/src/components/features/template/SurveyTemplateList';
import { SaveTemplateModal } from '@/src/components/features/template/SaveTemplateModal';
import type { Dayjs } from 'dayjs';
import {
  UniversalFilter,
  type FilterConfig,
  type FilterValues,
} from '../../../../../components/shared/UniversalFilter';
import {
  getAllSurveys,
  getSurveyById,
  deleteSurvey,
  updateSurveyStatus,
  mapBackendSurveyToSurveyListItem,
  pinSurvey,
} from '@/src/lib/api/surveys';
import { toTitleCase } from '@/src/lib/utils/text';
import type { SurveyJson } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import { ensureSurveyJSFormat } from '@/src/lib/schema-transformer';
// type ApiSurvey = {
//   form_id: string | number;
//   title: string;
//   description: string;
//   created_at?: string;
//   recipients?: Array<{
//     school_id: number;
//     school_name: string;
//     logo_url: string | null;
//   }>;
//   status: ApiSurveyStatus;
//   tags?: string[];
//   min_responses?: number;
//   survey_type?: string;
export default function SurveyListPage() {
  const router = useRouter();

  const [filterValues, setFilterValues] = useState<FilterValues>({
    name: '',
    recipients: [],
    status: [],
    tags: [],
    creationDate: { start: null, end: null },
  });

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isSaveTemplateOpen, setIsSaveTemplateOpen] = useState(false);
  const [templateSeed, setTemplateSeed] = useState<{
    title: string;
    description: string | null;
    schemaJson: SurveyJson;
  } | null>(null);
  const [activeView, setActiveView] = useState<'published' | 'drafts'>('published');

  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [pinnedSurveyId, setPinnedSurveyId] = useState<string | null>(null);

  const publishedSurveys = useMemo(
    () => surveys.filter((survey) => survey.status !== 'draft'),
    [surveys],
  );

  const draftSurveys = useMemo(
    () => surveys.filter((survey) => survey.status === 'draft'),
    [surveys],
  );

  const tabSurveys = useMemo(
    () => (activeView === 'published' ? publishedSurveys : draftSurveys),
    [activeView, publishedSurveys, draftSurveys],
  );

  const uniqueTags = useMemo(() => {
    const set = new Set<string>();
    for (const s of tabSurveys) {
      for (const t of s.tags ?? []) set.add(t);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tabSurveys]);

  const uniqueRecipients = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of tabSurveys) {
      for (const r of s.recipients ?? []) {
        const normalized = r.trim().toLowerCase();
        if (!normalized) continue;
        if (!map.has(normalized)) map.set(normalized, toTitleCase(normalized));
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [tabSurveys]);

  const publishedStatusOptions = useMemo(
    () => [
      { value: 'open', label: 'Open' },
      { value: 'ready', label: 'Ready' },
      { value: 'closed', label: 'Closed' },
    ],
    [],
  );

  const surveyFilters: FilterConfig[] = useMemo(() => {
    const base: FilterConfig[] = [
      { field: 'name', label: 'Survey Name', type: 'text', placeholder: 'Search by survey name' },
      {
        field: 'recipients',
        label: 'Recipients (Schools)',
        type: 'checkbox',
        options: uniqueRecipients.map((r) => ({ value: r, label: r })),
      },
      {
        field: 'tags',
        label: 'Tags',
        type: 'checkbox',
        options: uniqueTags.map((t) => ({ value: t, label: t })),
      },
      { field: 'creationDate', label: 'Creation Date', type: 'dateRange' },
    ];

    if (activeView === 'published') {
      base.splice(1, 0, {
        field: 'status',
        label: 'Status',
        type: 'checkbox',
        options: publishedStatusOptions,
      });
    }

    return base;
  }, [uniqueRecipients, uniqueTags, activeView, publishedStatusOptions]);

  useEffect(() => {
    const fetchSurveys = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await getAllSurveys();
        const apiSurveys = Array.isArray(response) ? response : [];
        const mappedSurveys = apiSurveys.map(mapBackendSurveyToSurveyListItem);

        const currentlyPinned = mappedSurveys.find((s) => s.isPinned);
        if (currentlyPinned) {
          setPinnedSurveyId(currentlyPinned.id);
        }

        console.log('these are the surveys', mappedSurveys);
        setSurveys(mappedSurveys.length === 0 ? [] : mappedSurveys);
      } catch (err) {
        console.error('Error fetching surveys:', err);
        setError('Failed to load surveys. Please try again.');
        setSurveys([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSurveys();
  }, []);

  useEffect(() => {
    setFilterValues((prev) => ({ ...prev, recipients: [], status: [], tags: [] }));
  }, [activeView]);

  const filteredSurveys = useMemo(() => {
    const surveysToFilter = activeView === 'published' ? publishedSurveys : draftSurveys;
    return surveysToFilter.filter((survey) => {
      if (
        filterValues.name &&
        !survey.name.toLowerCase().includes((filterValues.name as string).toLowerCase())
      )
        return false;

      const selectedStatuses = (filterValues.status as string[]) ?? [];
      if (activeView === 'published' && selectedStatuses.length > 0) {
        if (!selectedStatuses.includes(survey.status)) return false;
      }

      const selectedTags = (filterValues.tags as string[]) ?? [];
      if (selectedTags.length > 0) {
        const surveyTags = (survey.tags ?? []).map((t) => t.toLowerCase());
        if (!selectedTags.some((t) => surveyTags.includes(t.toLowerCase()))) return false;
      }

      const selectedRecipients = (filterValues.recipients as string[]) ?? [];
      if (selectedRecipients.length > 0) {
        const surveyRecipients = (survey.recipients ?? []).map((t) => t.toLowerCase());
        if (!selectedRecipients.some((t) => surveyRecipients.includes(t.toLowerCase())))
          return false;
      }

      if (filterValues.creationDate) {
        const dateRange = filterValues.creationDate as { start: Dayjs | null; end: Dayjs | null };
        if (dateRange.start || dateRange.end) {
          const surveyDate = new Date(survey.creationDate);
          if (dateRange.start && surveyDate < new Date(dateRange.start.format('YYYY-MM-DD')))
            return false;
          if (dateRange.end) {
            const endDate = new Date(dateRange.end.format('YYYY-MM-DD'));
            endDate.setHours(23, 59, 59, 999);
            if (surveyDate > endDate) return false;
          }
        }
      }

      return true;
    });
  }, [filterValues, activeView, publishedSurveys, draftSurveys]);

  // ── Pin handler ────────────────────────────────────────────────────────────
  const handlePinSurvey = async (survey: Survey) => {
    if (pinnedSurveyId === survey.id) {
      // Unpin if already pinned
      try {
        await pinSurvey(Number(survey.id), 'unpin');
        setPinnedSurveyId(null);
        showToast({
          type: 'info',
          title: 'Survey unlinked',
          message: `"${survey.name}" is no longer linked to the carbon simulator.`,
        });
      } catch (err) {
        console.error('Error unpinning survey:', err);
        showToast({
          type: 'error',
          title: 'Failed to unlink survey',
          message: 'Something went wrong. Please try again.',
        });
      }
      return;
    }

    try {
      await pinSurvey(Number(survey.id), 'pin');
      setPinnedSurveyId(survey.id);
      showToast({
        type: 'success',
        title: 'Survey linked to simulator',
        message: `"${survey.name}" will now appear as the survey button on the carbon calculator.`,
      });
    } catch (err) {
      console.error('Error pinning survey:', err);
      showToast({
        type: 'error',
        title: 'Failed to link survey',
        message: 'Something went wrong. Please try again.',
      });
    }
  };

  // ── Existing handlers ──────────────────────────────────────────────────────
  const handleDelete = async (survey: Survey) => {
    if (!confirm(`Are you sure you want to delete "${survey.name}"?`)) return;
    try {
      await deleteSurvey(Number(survey.id));
      setSurveys((prev) => prev.filter((s) => s.id !== survey.id));
      // If the deleted survey was pinned, clear the pin too
      if (pinnedSurveyId === survey.id) {
        setPinnedSurveyId(null);
      }
    } catch (err) {
      console.error('Error deleting survey:', err);
      alert('Failed to delete survey. Please try again.');
    }
  };

  const handleEdit = (survey: Survey) => {
    router.push(`/admin/survey-toolkit/survey-creation?id=${survey.id}`);
  };

  const handleView = (survey: Survey) => {
    router.push(`/admin/survey-toolkit/surveys/${survey.id}`);
  };

  const handleDashboard = (survey: Survey) => {
    router.push(`/admin/dashboard?id=${survey.id}`);
  };

  const handleMakeTemplate = async (survey: Survey) => {
    try {
      const fullSurvey = await getSurveyById(Number(survey.id));
      const normalizedSchema = ensureSurveyJSFormat(fullSurvey.schema_json) as SurveyJson;
      setTemplateSeed({
        title: survey.name,
        description: 'description' in fullSurvey ? (fullSurvey.description ?? null) : null,
        schemaJson: normalizedSchema,
      });
      setIsSaveTemplateOpen(true);
    } catch (err) {
      console.error('Error loading survey for template creation:', err);
      showToast({
        type: 'error',
        title: 'Failed to prepare template',
        message: 'Could not load the full survey schema. Please try again.',
      });
    }
  };

  const handleStatusChange = async (survey: Survey, newStatus: 'open' | 'closed' | 'ready') => {
    try {
      if (survey.status === 'draft' && newStatus !== 'open') {
        alert('Drafts can only be published (changed to Open status)');
        return;
      }
      if (survey.status === 'open' && newStatus !== 'closed' && newStatus !== 'ready') {
        alert('Open surveys can only be closed or marked as ready');
        return;
      }
      if (survey.status === 'closed') {
        alert('Closed surveys cannot be reopened');
        return;
      }

      if (newStatus === 'open' || newStatus === 'closed') {
        const response = await updateSurveyStatus(Number(survey.id), newStatus);
        console.log('Status update response:', response);
      }

      setSurveys((prev) => prev.map((s) => (s.id === survey.id ? { ...s, status: newStatus } : s)));

      if (newStatus !== 'ready') {
        const actionText =
          survey.status === 'draft' && newStatus === 'open' ? 'published' : 'closed';
        alert(`Survey ${actionText} successfully!`);
      }

      if (survey.status === 'draft' && newStatus === 'open') {
        setActiveView('published');
      }
    } catch (err) {
      console.error('Error updating survey status:', err);
      throw err;
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="text-center">Loading surveys...</div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="text-center text-red-600">{error}</div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex justify-end mb-6">
          <UniversalFilter
            filters={surveyFilters}
            values={filterValues}
            onChange={setFilterValues}
            onClear={() =>
              setFilterValues({
                name: '',
                recipients: [],
                status: [],
                tags: [],
                creationDate: { start: null, end: null },
              })
            }
          />
        </div>

        <SurveyList
          surveys={filteredSurveys}
          maxLabelsToShow={2}
          onUseTemplate={() => setIsTemplateModalOpen(true)}
          onNewSurvey={() => router.push('/admin/survey-toolkit/survey-creation')}
          onDashboard={handleDashboard}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onMakeTemplate={handleMakeTemplate}
          onStatusChange={handleStatusChange}
          activeView={activeView}
          onViewChange={setActiveView}
          publishedCount={publishedSurveys.length}
          draftsCount={draftSurveys.length}
          pinnedSurveyId={pinnedSurveyId}
          onPinSurvey={handlePinSurvey}
        />

        <SurveyTemplateList
          isOpen={isTemplateModalOpen}
          onClose={() => setIsTemplateModalOpen(false)}
          onSelectTemplate={(t) => {
            router.push(`/admin/survey-toolkit/survey-creation?templateId=${t.raw.template_id}`);
          }}
        />

        {templateSeed && (
          <SaveTemplateModal
            open={isSaveTemplateOpen}
            onClose={() => {
              setIsSaveTemplateOpen(false);
              setTemplateSeed(null);
            }}
            defaultTitle={templateSeed.title}
            defaultDescription={templateSeed.description}
            schemaJson={templateSeed.schemaJson}
          />
        )}
      </div>
    </main>
  );
}
