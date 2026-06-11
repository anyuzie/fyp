'use client';

import React, { useState, useEffect, useRef } from 'react';
import { getSurveyByToken } from '@/src/lib/api/surveys';
import { getPublicSurveyResponses } from '@/src/lib/api/responses';
import { BRAND } from '@/src/styles/brand';
import { StatBar } from '@/src/app/(authed)/admin/survey-toolkit/insights-builder/StatBar';
import type { BackendSurvey, MetricConfig } from '@/src/lib/api/surveys';
import type { SurveyResponseRow } from '@/src/lib/api/types';

export const SURVEY_ANSWERED_EVENT = 'simulator:survey_answered';

interface SurveyResultsPanelProps {
  pinnedSurvey: { surveyId: string; shareToken: string; metadata?: Record<string, unknown> } | null;
}

function getOrdinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

export function SurveyResultsPanel({ pinnedSurvey }: SurveyResultsPanelProps) {
  const [survey, setSurvey] = useState<BackendSurvey | null>(null);
  const [responses, setResponses] = useState<SurveyResponseRow[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSurveyModal, setShowSurveyModal] = useState(false);
  const [isNewSubmission, setIsNewSubmission] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const insightsConfig = survey?.metadata?.insights_config as
    | { metrics: MetricConfig[] }
    | undefined;
  const hasMetricsToDisplay = insightsConfig?.metrics && insightsConfig.metrics.length > 0;

  // 1. Initial load
  useEffect(() => {
    if (!pinnedSurvey?.shareToken) return;
    setLoading(true);
    (async () => {
      try {
        const [surveyData, responseData] = await Promise.all([
          getSurveyByToken(pinnedSurvey.shareToken),
          getPublicSurveyResponses(Number(pinnedSurvey.surveyId)),
        ]);
        const actual = (
          'survey' in surveyData ? (surveyData as { survey: BackendSurvey }).survey : surveyData
        ) as BackendSurvey;
        setSurvey(actual);
        setResponses(Array.isArray(responseData) ? responseData : []);
      } catch (e) {
        console.error('Failed to load initial survey results', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [pinnedSurvey]);

  // Keep a ref so polling closure always has the latest surveyId
  const pinnedSurveyRef = useRef(pinnedSurvey);
  useEffect(() => {
    pinnedSurveyRef.current = pinnedSurvey;
  }, [pinnedSurvey]);

  // 2. Listen for submission events
  useEffect(() => {
    if (!pinnedSurvey) return;

    const handleAnswers = (answers: Record<string, unknown>) => {
      // Step 1: close the modal immediately so the banner slot is visible
      setShowSurveyModal(false);

      // Step 2: tiny delay so React flushes the modal unmount first — this
      // guarantees the celebration banner mounts fresh and its CSS animation
      // always fires rather than updating an already-mounted node.
      setTimeout(() => {
        setUserAnswers(answers);
        setIsNewSubmission(true);
        setCelebrationKey((k) => k + 1);
      }, 50);

      // Step 3: poll until we see the new row land in the DB
      setResponses((current) => {
        const prevCount = current.length;
        let attempts = 0;

        const poll = async () => {
          attempts++;
          try {
            const surveyId = pinnedSurveyRef.current?.surveyId;
            if (!surveyId) return;
            const rows = await getPublicSurveyResponses(Number(surveyId));
            const updated = Array.isArray(rows) ? rows : [];
            if (updated.length > prevCount || attempts >= 5) {
              setResponses(updated);
            } else {
              setTimeout(poll, 800);
            }
          } catch (err) {
            console.error('Refresh failed', err);
          }
        };

        setTimeout(poll, 500);
        return current;
      });
    };

    // SurveyContainer (inside the modal iframe) calls window.parent.postMessage
    // which lands here since this page IS the parent of that iframe.
    const messageHandler = (event: MessageEvent) => {
      if (event.data?.type === 'survey_submitted') {
        handleAnswers((event.data.answers ?? {}) as Record<string, unknown>);
      } else if (event.data?.type === 'SURVEY_COMPLETED' && event.data?.answers) {
        handleAnswers(event.data.answers as Record<string, unknown>);
      }
    };

    // Also handle the CustomEvent path (direct embed, no modal)
    const customEventHandler = (e: Event) => {
      handleAnswers(((e as CustomEvent).detail ?? {}) as Record<string, unknown>);
    };

    window.addEventListener('message', messageHandler);
    window.addEventListener(SURVEY_ANSWERED_EVENT, customEventHandler);
    return () => {
      window.removeEventListener('message', messageHandler);
      window.removeEventListener(SURVEY_ANSWERED_EVENT, customEventHandler);
    };
  }, [pinnedSurvey]);

  if (!pinnedSurvey) return null;

  return (
    <>
      <style jsx global>{`
        @keyframes celebratePop {
          0% {
            transform: scale(0.9);
            opacity: 0;
          }
          50% {
            transform: scale(1.02);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .celebration-banner {
          animation: celebratePop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
      `}</style>

      {/* Modal unmounts fully when closed — the iframe inside it (SurveyContainer)
          posts window.parent.postMessage on SURVEY_COMPLETED, which we catch above
          and close the modal before showing the banner */}
      {showSurveyModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '90vw',
              maxWidth: 850,
              height: '85vh',
              background: BRAND.bg,
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
            }}
          >
            <button
              onClick={() => setShowSurveyModal(false)}
              style={{
                position: 'absolute',
                top: 20,
                right: 20,
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.5)',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                zIndex: 10,
                fontWeight: 'bold',
              }}
            >
              ✕
            </button>
            <iframe
              src={`/surveys/respond/${pinnedSurvey.shareToken}?embedded=true`}
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="Carbon Survey"
            />
          </div>
        </div>
      )}

      <div style={{ fontFamily: "'Inter', sans-serif", color: '#111827' }}>
        <div
          style={{
            background: BRAND.bg,
            borderRadius: 16,
            border: `1px solid ${BRAND.border}`,
            overflow: 'hidden',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
          }}
        >
          <div
            style={{
              padding: '24px',
              borderBottom: `1px solid ${BRAND.border}`,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div style={{ minWidth: '200px', flex: '1 1 auto' }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
                {survey?.title ?? 'Community Results'}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: BRAND.muted }}>
                {isNewSubmission
                  ? 'Stats updated with your input'
                  : 'Contribute to see the community average'}
              </p>
            </div>
            {!userAnswers && (
              <button
                onClick={() => setShowSurveyModal(true)}
                style={{
                  padding: '10px 20px',
                  borderRadius: 10,
                  background: BRAND.green,
                  color: 'white',
                  fontSize: 14,
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                  whiteSpace: 'nowrap',
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                Share more details with us
              </button>
            )}
          </div>

          {/* key= forces a full DOM remount each time so the CSS animation
              always fires fresh — never just patches an existing element */}
          {isNewSubmission && (
            <div
              key={celebrationKey}
              className="celebration-banner"
              style={{
                background: BRAND.green,
                color: 'white',
                padding: '20px 24px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '28px', marginBottom: '8px' }}>🚀</div>
              <div style={{ fontSize: '20px', fontWeight: 800 }}>
                You&apos;re the {responses.length}
                {getOrdinal(responses.length)} respondent!
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9, marginTop: '4px' }}>
                Your answers are highlighted below.
              </div>
            </div>
          )}

          <div style={{ position: 'relative' }}>
            {loading ? (
              <div style={{ padding: '60px 24px', textAlign: 'center', color: BRAND.muted }}>
                Calculating results...
              </div>
            ) : hasMetricsToDisplay ? (
              <StatBar
                metrics={insightsConfig!.metrics}
                responses={responses}
                userAnswers={userAnswers}
                compact={true}
              />
            ) : (
              <div
                style={{
                  padding: '60px 24px',
                  textAlign: 'center',
                  color: BRAND.muted,
                  fontSize: 14,
                }}
              >
                The community results are currently being processed.
              </div>
            )}
          </div>

          <div
            style={{
              padding: '12px 24px',
              background: BRAND.surface,
              borderTop: `1px solid ${BRAND.border}`,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: 11, color: BRAND.muted, fontWeight: 500 }}>
              LIVE UPDATES ACTIVE
            </span>
            {userAnswers && (
              <span
                style={{
                  fontSize: 11,
                  color: BRAND.greenDark,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span style={{ fontSize: 14 }}>✓</span> YOUR CONTRIBUTION INCLUDED
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
