'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ParentSurveyList } from '@/src/components/features/survey-creation/parent-view/ParentSurveyList';
import type { ParentSurvey, ParentSurveyStats } from '@/src/types/parentSurveyTypes';
import { getParentSurveys } from '@/src/lib/api/surveys';
import type { SurveySummary } from '@/src/lib/api/surveys';
import { getSession } from '@/src/lib/api/auth';
import { FadeIn } from '@/src/components/layouts/FadeIn';

const COMPLETED_KEY = 'parent_completed_surveys';

/** Returns { [form_id]: response_id } from localStorage */
function getStoredCompletions(): Record<string, number> {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    // Handle legacy array format (old code stored array of form_ids)
    if (Array.isArray(parsed)) return {};
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

export default function ParentDashboardPage() {
  const router = useRouter();

  const [surveys, setSurveys] = useState<ParentSurvey[]>([]);
  const [stats, setStats] = useState<ParentSurveyStats>({ total: 0, toDo: 0, completed: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchParentId = async () => {
      try {
        const session = await getSession();
        if (!session.existingUser) {
          router.push('/login');
          return;
        }
        const id = session.user.user_id;
        if (!id || isNaN(id)) throw new Error('Invalid parent ID');
      } catch (err) {
        console.error('Failed to fetch parent ID:', err);
        setError(`Authentication error: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setIsLoading(false);
      }
    };
    fetchParentId();
  }, [router]);

  useEffect(() => {
    const fetchSurveys = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await getParentSurveys();

        if (!response || !Array.isArray(response) || response.length === 0) {
          setSurveys([]);
          setStats({ total: 0, toDo: 0, completed: 0 });
          return;
        }

        const completions = getStoredCompletions();

        const transformedSurveys: ParentSurvey[] = response.map((survey: SurveySummary) => {
          const formIdKey = String(survey.form_id);
          const storedResponseId = completions[formIdKey];
          const isCompleted = Boolean(survey.has_responded || storedResponseId);

          return {
            id: String(survey.form_id),
            token: survey.share_token,
            name: survey.title,
            description: survey.description,
            status: isCompleted ? 'completed' : ('to_do' as const),
            responseId: storedResponseId ? String(storedResponseId) : undefined,
            schoolLogo: survey.school_logo ?? null,
          };
        });

        setSurveys(transformedSurveys);
        const toDo = transformedSurveys.filter((s) => s.status === 'to_do').length;
        const completed = transformedSurveys.filter((s) => s.status === 'completed').length;
        setStats({ total: transformedSurveys.length, toDo, completed });
      } catch (err) {
        console.error('Failed to fetch parent surveys:', err);
        const message = err instanceof Error ? err.message : 'Unknown error';
        if (message.toLowerCase().includes('401') || message.toLowerCase().includes('unauth')) {
          router.push('/login');
          return;
        }
        setError(`Failed to load surveys: ${message}`);
        setSurveys([]);
        setStats({ total: 0, toDo: 0, completed: 0 });
      } finally {
        setIsLoading(false);
      }
    };
    fetchSurveys();
  }, [router]);

  const handleStartSurvey = (token: string) => router.push(`/surveys/respond/${token}`);
  const handleViewResults = (responseId: string) =>
    router.push(`/parent/surveys/results/${responseId}`);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4" />
          <p className="text-gray-600">Loading surveys...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <FadeIn delay={0}>
      <ParentSurveyList
        surveys={surveys}
        stats={stats}
        onStartSurvey={handleStartSurvey}
        onViewResults={handleViewResults}
      />
    </FadeIn>
  );
}
