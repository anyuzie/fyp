'use client';

import { useState, useEffect } from 'react';
import { EcoMap, type SharedRoute } from '@/src/components/features/simulator/Map';
import { InsightsPanel, type RouteOption } from '@/src/components/features/simulator/InsightsPanel';
import { SurveyResultsPanel } from '@/src/components/features/simulator/SurveyResultsPanel';
import { getStarredSurvey } from '@/src/lib/api/surveys';
import { getSharedRoutes, type SharedRouteRecord } from '@/src/lib/api/sharedRoutes';

export default function EmissionSimulator() {
  const [insightRoutes, setInsightRoutes] = useState<RouteOption[]>([]);
  const [sharedRoute, setSharedRoute] = useState<SharedRoute | null>(null);
  const [pinnedSurvey, setPinnedSurvey] = useState<{
    surveyId: string;
    shareToken: string;
  } | null>(null);
  const [allSharedRoutes, setAllSharedRoutes] = useState<SharedRouteRecord[] | null>(null);

  useEffect(() => {
    async function fetchPinnedSurvey() {
      try {
        const survey = await getStarredSurvey();
        // Check both share_token and form_id (backend uses form_id for the ID)
        if (survey?.share_token && survey?.form_id) {
          setPinnedSurvey({
            surveyId: String(survey.form_id),
            shareToken: survey.share_token,
          });
        }
      } catch (err: unknown) {
        // 404 just means no survey is starred — hide the panel silently
        if (
          err &&
          typeof err === 'object' &&
          'status' in err &&
          (err as { status: number }).status === 404
        ) {
          return;
        }
        console.error('Failed to fetch pinned survey', err);
      }
    }
    fetchPinnedSurvey();
  }, []);

  useEffect(() => {
    async function fetchRoutes() {
      try {
        const routes = await getSharedRoutes();
        setAllSharedRoutes(routes);
      } catch (err) {
        console.error('Failed to fetch shared routes', err);
      }
    }
    fetchRoutes();
  }, []);

  useEffect(() => {
    const sendHeight = () => {
      const height = document.documentElement.scrollHeight;
      window.parent.postMessage({ type: 'iframeResize', height }, '*');
    };

    const observer = new ResizeObserver(sendHeight);
    observer.observe(document.documentElement);
    sendHeight();

    return () => observer.disconnect();
  }, []);

  return (
    <main
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#f9fafb',
        fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          backgroundColor: '#fff',
          borderBottom: '1px solid #e5e7eb',
          padding: '40px 0 32px',
          textAlign: 'center',
        }}
      >
        <h1
          style={{
            margin: '0 0 6px',
            fontSize: 'clamp(24px, 3.5vw, 38px)',
            fontWeight: 800,
            color: '#111827',
            letterSpacing: '-0.5px',
          }}
        >
          Carbon Emission Simulator
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: '#9ca3af', letterSpacing: '0.01em' }}>
          ever wondered how your daily school commute impacts the environment?
        </p>
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: 1100,
          margin: '0 auto',
          padding: '36px 24px 60px',
          boxSizing: 'border-box' as const,
          display: 'flex',
          flexDirection: 'column' as const,
          gap: 20,
        }}
      >
        <EcoMap onRoutesChange={setInsightRoutes} onShareRoute={setSharedRoute} />

        <InsightsPanel
          routes={insightRoutes}
          sharedRoute={sharedRoute}
          allSharedRoutes={allSharedRoutes?.map((r) => ({
            distanceKm: Number(r.distance_km),
            emissionsG: Number(r.emissions_g),
            mode: r.mode,
          }))}
        />

        {/* The Results Panel will only show if a survey is Starred/Armed in the admin toolkit */}
        {pinnedSurvey && <SurveyResultsPanel pinnedSurvey={pinnedSurvey} />}
      </div>
    </main>
  );
}
