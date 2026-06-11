'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { getSurveyById } from '@/src/lib/api/surveys';
import { getSurveyResponses } from '@/src/lib/api/responses';
import { toTitleCase } from '@/src/lib/utils/text';
import { BRAND } from '@/src/styles/brand';

export type SurveyStatus = 'open' | 'ready' | 'closed' | 'draft';

export interface Survey {
  id: string;
  name: string;
  creationDate: string;
  tags: string[];
  recipients: string[];
  completedCount: number;
  totalCount: number;
  status: SurveyStatus;
  survey_type: 'AUTHENTICATED' | 'PUBLIC';
  recipientLogos?: string[];
}

interface SurveyListProps {
  surveys: Survey[];
  maxLabelsToShow?: number;
  onNewSurvey?: () => void;
  onUseTemplate?: () => void;
  onMakeTemplate?: (survey: Survey) => void;
  onDashboard?: (survey: Survey) => void;
  onView?: (survey: Survey) => void;
  onEdit?: (survey: Survey) => void;
  onDelete?: (survey: Survey) => void;
  onStatusChange?: (survey: Survey, newStatus: 'open' | 'closed' | 'ready') => Promise<void>;
  // ViewToggle props
  activeView?: 'published' | 'drafts';
  onViewChange?: (view: 'published' | 'drafts') => void;
  publishedCount?: number;
  draftsCount?: number;
  // Pin-to-simulator props
  pinnedSurveyId?: string | null;
  onPinSurvey?: (survey: Survey) => void;
}

const statusStyles: Record<SurveyStatus, string> = {
  open: 'bg-amber-100 text-amber-700',
  ready: 'bg-[rgba(11,187,7,0.2)] text-[#50ab72]',
  closed: 'bg-[#F8FCF9] text-[#6C8270]',
  draft: 'bg-blue-100 text-blue-700',
};

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function useDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return { isOpen, setIsOpen, ref };
}

// ============================================================
// TOAST NOTIFICATION SYSTEM
// ============================================================
type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

let toastListeners: ((toast: Toast) => void)[] = [];

function emitToast(toast: Omit<Toast, 'id'>) {
  const id = Math.random().toString(36).slice(2);
  toastListeners.forEach((fn) => fn({ ...toast, id }));
}

export function showToast(toast: Omit<Toast, 'id'>) {
  emitToast(toast);
}

function ToastIcon({ type }: { type: ToastType }) {
  if (type === 'success') {
    return (
      <svg className="w-5 h-5 text-[#50ab72]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    );
  }
  if (type === 'error') {
    return (
      <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.5}
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2.5}
        d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20A10 10 0 0012 2z"
      />
    </svg>
  );
}

const toastIconBg: Record<ToastType, string> = {
  success: 'bg-[rgba(11,187,7,0.1)]',
  error: 'bg-red-50',
  info: 'bg-blue-50',
};

const toastBorderAccent: Record<ToastType, string> = {
  success: 'border-l-[#50ab72]',
  error: 'border-l-red-400',
  info: 'border-l-blue-400',
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<(Toast & { exiting: boolean })[]>([]);

  useEffect(() => {
    function handleToast(toast: Toast) {
      setToasts((prev) => [...prev, { ...toast, exiting: false }]);
      setTimeout(() => {
        setToasts((prev) => prev.map((t) => (t.id === toast.id ? { ...t, exiting: true } : t)));
      }, 3500);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 4000);
    }
    toastListeners.push(handleToast);
    return () => {
      toastListeners = toastListeners.filter((fn) => fn !== handleToast);
    };
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 400);
  };

  if (toasts.length === 0) return null;

  return (
    <>
      <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(12px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
        @keyframes toast-out {
          from { opacity: 1; transform: translateY(0) scale(1); }
          to   { opacity: 0; transform: translateY(8px) scale(0.96); }
        }
        .toast-enter { animation: toast-in  0.3s cubic-bezier(0.16,1,0.3,1) forwards; }
        .toast-exit  { animation: toast-out 0.4s cubic-bezier(0.4,0,1,1)    forwards; }
      `}</style>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              pointer-events-auto
              flex items-start gap-3
              bg-white border border-[#DAE0DB] border-l-4 ${toastBorderAccent[toast.type]}
              rounded-xl shadow-xl
              px-4 py-3.5
              min-w-[300px] max-w-[380px]
              ${toast.exiting ? 'toast-exit' : 'toast-enter'}
            `}
          >
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-lg ${toastIconBg[toast.type]} flex items-center justify-center mt-0.5`}
            >
              <ToastIcon type={toast.type} />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="text-sm font-semibold text-[#111827] leading-tight">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-[#6C8270] mt-0.5 leading-snug">{toast.message}</p>
              )}
            </div>
            <button
              onClick={() => dismiss(toast.id)}
              className="flex-shrink-0 p-1 text-[#6C8270] hover:text-[#111827] hover:bg-[#F8FCF9] rounded-md transition-colors mt-0.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

// ============================================================
// HOOK: Fetch live response count for a single survey
// ============================================================
function useLiveResponseCount(surveyId: string, fallback: number) {
  const [count, setCount] = useState<number>(fallback);

  useEffect(() => {
    const numericId = parseInt(surveyId, 10);
    if (isNaN(numericId)) return;
    getSurveyResponses(numericId)
      .then((data) => {
        setCount(Array.isArray(data) ? data.length : 0);
      })
      .catch(() => {});
  }, [surveyId]);

  return count;
}

// ============================================================
// AUTO-READY CHECK HOOK
// ============================================================
function useAutoReadyCheck(
  survey: Survey,
  liveCount: number,
  onStatusChange?: (survey: Survey, newStatus: 'open' | 'closed' | 'ready') => Promise<void>,
) {
  const checkedRef = useRef(false);

  useEffect(() => {
    if (survey.status !== 'open' || checkedRef.current || !onStatusChange) return;
    checkedRef.current = true;

    const statusChangeFn = onStatusChange;
    const surveySnapshot = survey;

    async function check() {
      try {
        const numericId = parseInt(surveySnapshot.id, 10);
        if (isNaN(numericId)) return;
        const data = await getSurveyById(numericId);
        const freshSurvey = (data as { survey?: Record<string, unknown> })?.survey ?? data;
        const minResponses = Number((freshSurvey as Record<string, unknown>)?.min_responses ?? 0);
        if (minResponses <= 0) return;
        if (liveCount >= minResponses) {
          await statusChangeFn(surveySnapshot, 'ready');
        }
      } catch (err) {
        console.error('Auto-ready check failed:', err);
      }
    }

    check();
  }, [survey.id, survey.status, liveCount]); // eslint-disable-line react-hooks/exhaustive-deps
}

// ============================================================
// SURVEY CARD
// ============================================================
function SurveyCard({
  survey,
  maxLabelsToShow,
  onDashboard,
  onView,
  onEdit,
  onDelete,
  onMakeTemplate,
  onStatusChange,
  isPinned,
  onPinSurvey,
}: {
  survey: Survey;
  maxLabelsToShow: number;
  onDashboard?: (survey: Survey) => void;
  onView?: (survey: Survey) => void;
  onEdit?: (survey: Survey) => void;
  onDelete?: (survey: Survey) => void;
  onMakeTemplate?: (survey: Survey) => void;
  onStatusChange?: (survey: Survey, newStatus: 'open' | 'closed' | 'ready') => Promise<void>;
  isPinned?: boolean;
  onPinSurvey?: (survey: Survey) => void;
}) {
  const { isOpen, setIsOpen, ref } = useDropdown();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const liveCount = useLiveResponseCount(survey.id, survey.completedCount);
  useAutoReadyCheck(survey, liveCount, onStatusChange);

  const visibleTags = (survey.tags ?? []).slice(0, maxLabelsToShow);
  const remainingTags = (survey.tags ?? []).length - maxLabelsToShow;

  const visibleRecipients = (survey.recipients ?? []).slice(0, maxLabelsToShow);
  const remainingRecipients = (survey.recipients ?? []).length - maxLabelsToShow;

  const isDraft = survey.status === 'draft';
  const isPublished = !isDraft;
  const isPublicSurvey = survey.survey_type === 'PUBLIC';

  console.log('survey hahahaha', survey);
  const surveyTypeLabel = survey.survey_type === 'PUBLIC' ? 'Public' : 'Directed';

  const handleCardClick = useCallback(() => {
    if (isDraft) {
      onEdit?.(survey);
    } else {
      onView?.(survey);
    }
  }, [isDraft, onEdit, onView, survey]);

  const handleStatusUpdate = async (newStatus: 'open' | 'closed' | 'ready') => {
    if (!onStatusChange) return;
    try {
      setIsUpdatingStatus(true);
      await onStatusChange(survey, newStatus);
      setIsOpen(false);
      if (newStatus === 'closed') {
        showToast({
          type: 'success',
          title: 'Survey closed',
          message: `"${survey.name}" is now closed and no longer accepting responses.`,
        });
      } else if (newStatus === 'open') {
        showToast({
          type: 'success',
          title: 'Survey published',
          message: `"${survey.name}" is now live and accepting responses.`,
        });
      } else if (newStatus === 'ready') {
        showToast({
          type: 'info',
          title: 'Survey marked as ready',
          message: `"${survey.name}" has enough responses and is ready for review.`,
        });
      }
    } catch (error) {
      console.error('Error updating status:', error);
      showToast({
        type: 'error',
        title: 'Failed to update survey',
        message: 'Something went wrong. Please try again.',
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleShareSurvey = async () => {
    try {
      setIsSharing(true);
      const numericId = parseInt(survey.id, 10);
      if (isNaN(numericId)) throw new Error('Invalid survey id');
      const freshSurvey = await getSurveyById(numericId);
      if (!freshSurvey.share_token) throw new Error('Missing share token');
      const shareableLink =
        typeof window !== 'undefined'
          ? `${window.location.origin}/surveys/respond/${freshSurvey.share_token}`
          : `/surveys/respond/${freshSurvey.share_token}`;
      await navigator.clipboard.writeText(shareableLink);
      showToast({
        type: 'success',
        title: 'Survey link copied',
        message: `"${survey.name}" link has been copied to your clipboard.`,
      });
      setIsOpen(false);
    } catch (error) {
      console.error('Error sharing survey:', error);
      showToast({
        type: 'error',
        title: 'Failed to copy survey link',
        message: 'Something went wrong. Please try again.',
      });
    } finally {
      setIsSharing(false);
    }
  };

  const getAvailableStatuses = (): Array<'open' | 'closed'> => {
    if (survey.status === 'draft') return ['open'];
    if (survey.status === 'open') return ['closed'];
    if (survey.status === 'ready') return ['closed'];
    return [];
  };

  const availableStatuses = getAvailableStatuses();

  return (
    <div
      className="flex items-center justify-between px-4 py-4 bg-white border border-[#DAE0DB] rounded-lg hover:border-[#6C8270] hover:shadow-sm transition-all cursor-pointer"
      style={
        isPinned
          ? { borderColor: '#f59e0b', boxShadow: '0 0 0 2px rgba(245,158,11,0.12)' }
          : undefined
      }
      onClick={handleCardClick}
    >
      {/* Left section */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="flex-shrink-0 w-10 h-10 bg-[rgba(11,187,7,0.1)] rounded-lg flex items-center justify-center overflow-hidden">
          {survey.recipientLogos && survey.recipientLogos.length > 0 ? (
            <Image
              src={survey.recipientLogos[0]}
              alt="School Logo"
              width={40}
              height={40}
              className="w-full h-full object-contain p-0.5"
            />
          ) : (
            <svg
              className="w-5 h-5 text-[#50ab72]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          )}
        </div>

        <div className="flex flex-col gap-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-medium text-[#111827]">{survey.name}</h3>
            {/* Pinned badge */}
            {isPinned && (
              <span
                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold"
                style={{
                  background: 'rgba(245,158,11,0.12)',
                  color: '#b45309',
                  border: '1px solid rgba(245,158,11,0.3)',
                }}
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                Linked to simulator
              </span>
            )}
            {(survey.tags?.length ?? 0) > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap mt-1">
                {visibleTags.map((tag, index) => (
                  <span
                    key={`${tag}-${index}`}
                    className="text-xs px-2 py-0.5 rounded bg-[rgba(11,187,7,0.1)] text-[#50ab72]"
                  >
                    {tag}
                  </span>
                ))}
                {remainingTags > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded bg-[#F8FCF9] text-[#6C8270]">
                    +{remainingTags} others
                  </span>
                )}
              </div>
            )}
            {isDraft && <span className="text-xs text-[#6C8270] italic">Click to edit</span>}
          </div>

          <p className="text-sm text-[#6C8270]">{formatDate(survey.creationDate)}</p>
          <div className="flex flex-wrap gap-4 mt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <svg
                className="w-4 h-4 text-[#6C8270] flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 21a9 9 0 100-18 9 9 0 000 18zm0 0c2.5-2.5 4-5.5 4-9s-1.5-6.5-4-9m0 18c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9m-9 9h18"
                />
              </svg>
              <span className="text-xs font-semibold text-[#6C8270] mr-1">Type:</span>
              <span
                className="text-xs px-2 py-0.5 rounded border"
                style={
                  survey.survey_type === 'PUBLIC'
                    ? {
                        backgroundColor: BRAND.greenHover,
                        color: BRAND.green,
                        borderColor: 'transparent',
                      }
                    : {
                        backgroundColor: BRAND.surface,
                        color: BRAND.muted,
                        borderColor: BRAND.border,
                      }
                }
              >
                {surveyTypeLabel}
              </span>
            </div>

            {(survey.recipients?.length ?? 0) > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <svg
                  className="w-4 h-4 text-[#6C8270] flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 21h18M5 21V7a2 2 0 012-2h10a2 2 0 012 2v14M9 9h.01M9 12h.01M9 15h.01M12 9h.01M12 12h.01M12 15h.01M15 9h.01M15 12h.01M15 15h.01"
                  />
                </svg>
                <span className="text-xs font-semibold text-[#6C8270] mr-1">Recipients:</span>
                {visibleRecipients.map((r, idx) => {
                  const label = toTitleCase(r);
                  return (
                    <span
                      key={`${r}-${idx}`}
                      className="text-xs px-2 py-0.5 rounded bg-[rgba(133,146,133,0.1)] text-[#7e7e7e]"
                      title={label}
                    >
                      {label}
                    </span>
                  );
                })}
                {remainingRecipients > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded bg-[rgba(133,146,133,0.1)] text-[#7e7e7e]">
                    +{remainingRecipients} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-6 flex-shrink-0">
        <div className="text-right">
          <p className="text-sm font-medium text-[#111827]">
            {survey.survey_type === 'PUBLIC' ? liveCount : `${liveCount} / ${survey.totalCount}`}
          </p>
          <p className="text-xs text-[#6C8270]">responses</p>
        </div>

        <span className={`text-xs px-2 py-1 rounded capitalize ${statusStyles[survey.status]}`}>
          {survey.status}
        </span>

        {/* ── PIN / STAR BUTTON — only for PUBLIC surveys ── */}
        {isPublicSurvey && !survey.status.includes('closed') && onPinSurvey && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPinSurvey(survey);
            }}
            title={
              isPinned
                ? 'Currently linked to the carbon simulator — click to unlink'
                : 'Link this survey to the carbon simulator'
            }
            className="p-2 rounded-md transition-all"
            style={{
              color: isPinned ? '#f59e0b' : '#6C8270',
              background: isPinned ? 'rgba(245,158,11,0.1)' : 'transparent',
              border: isPinned ? '1px solid rgba(245,158,11,0.3)' : '1px solid transparent',
            }}
            onMouseEnter={(e) => {
              if (!isPinned) {
                (e.currentTarget as HTMLButtonElement).style.background = '#fffbeb';
                (e.currentTarget as HTMLButtonElement).style.color = '#f59e0b';
              }
            }}
            onMouseLeave={(e) => {
              if (!isPinned) {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                (e.currentTarget as HTMLButtonElement).style.color = '#6C8270';
              }
            }}
          >
            {isPinned ? (
              // Filled star — currently pinned
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ) : (
              // Outline star — not pinned
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            )}
          </button>
        )}

        {/* Action dropdown */}
        <div className="relative" ref={ref} onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-[#6C8270] hover:text-[#111827] hover:bg-[#F8FCF9] rounded-md"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-1 w-44 bg-white border border-[#DAE0DB] rounded-lg shadow-lg z-10">
              <button
                onClick={() => {
                  onDashboard?.(survey);
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2 rounded-t-lg"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  />
                </svg>
                Dashboard
              </button>

              {isPublished && onView && (
                <button
                  onClick={() => {
                    onView(survey);
                    setIsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  View Survey
                </button>
              )}

              {isPublished && (
                <button
                  onClick={handleShareSurvey}
                  disabled={isSharing}
                  className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
                    />
                  </svg>
                  {isSharing ? 'Copying link...' : 'Share Survey'}
                </button>
              )}

              {isPublished && onMakeTemplate && (
                <button
                  onClick={() => {
                    onMakeTemplate(survey);
                    setIsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10m-9 4h6m-8 6h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  Make Template
                </button>
              )}

              {isDraft && (
                <button
                  onClick={() => {
                    onEdit?.(survey);
                    setIsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                  Edit
                </button>
              )}

              {availableStatuses.length > 0 && onStatusChange && (
                <button
                  onClick={() => handleStatusUpdate(availableStatuses[0])}
                  disabled={isUpdatingStatus}
                  className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                    />
                  </svg>
                  {isUpdatingStatus
                    ? 'Updating...'
                    : survey.status === 'draft'
                      ? 'Publish'
                      : 'Close Survey'}
                </button>
              )}

              <button
                onClick={() => {
                  onDelete?.(survey);
                  setIsOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 rounded-b-lg"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SURVEY LIST
// ============================================================
export function SurveyList({
  surveys,
  maxLabelsToShow = 2,
  onNewSurvey,
  onUseTemplate,
  onMakeTemplate,
  onDashboard,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  activeView,
  onViewChange,
  publishedCount,
  draftsCount,
  pinnedSurveyId,
  onPinSurvey,
}: SurveyListProps) {
  const { isOpen, setIsOpen, ref } = useDropdown();

  return (
    <>
      <ToastContainer />

      <div className="w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-[#111827]">Survey List</h1>
            <p className="text-sm text-[#6C8270] mt-0.5">
              {surveys.length} {surveys.length === 1 ? 'survey' : 'surveys'} total
            </p>
          </div>

          {/* New Survey Dropdown */}
          <div className="relative" ref={ref}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-[#50ab72] hover:bg-[#50ab72]/90 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              New Survey
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {isOpen && (
              <div className="absolute right-0 mt-1 w-44 bg-white border border-[#DAE0DB] rounded-lg shadow-lg z-10">
                <button
                  onClick={() => {
                    onNewSurvey?.();
                    setIsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2 rounded-t-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  New Survey
                </button>
                <button
                  onClick={() => {
                    onUseTemplate?.();
                    setIsOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FCF9] flex items-center gap-2 rounded-b-lg"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  Use Templates
                </button>
              </div>
            )}
          </div>
        </div>

        {/* View Toggle */}
        {activeView &&
          onViewChange &&
          publishedCount !== undefined &&
          draftsCount !== undefined && (
            <div className="flex justify-center mb-6">
              <div className="inline-flex items-center bg-white border border-[#DAE0DB] rounded-full p-1.5 shadow-sm">
                <button
                  onClick={() => onViewChange('published')}
                  className={`
                  px-5 py-2.5 text-sm font-medium rounded-full transition-all
                  ${
                    activeView === 'published'
                      ? 'bg-[#50ab72] text-white shadow-md'
                      : 'text-[#6C8270] hover:text-[#111827] hover:bg-[#F8FCF9]'
                  }
                `}
                >
                  Published
                  <span
                    className={`
                  ml-2 text-xs px-2.5 py-0.5 rounded-full font-semibold
                  ${
                    activeView === 'published'
                      ? 'bg-[#50ab72]/80 text-white'
                      : 'bg-[#F8FCF9] text-[#6C8270]'
                  }
                `}
                  >
                    {publishedCount}
                  </span>
                </button>
                <button
                  onClick={() => onViewChange('drafts')}
                  className={`
                  px-5 py-2.5 text-sm font-medium rounded-full transition-all
                  ${
                    activeView === 'drafts'
                      ? 'bg-[#50ab72] text-white shadow-md'
                      : 'text-[#6C8270] hover:text-[#111827] hover:bg-[#F8FCF9]'
                  }
                `}
                >
                  Drafts
                  <span
                    className={`
                  ml-2 text-xs px-2.5 py-0.5 rounded-full font-semibold
                  ${
                    activeView === 'drafts'
                      ? 'bg-[#50ab72]/80 text-white'
                      : 'bg-[#F8FCF9] text-[#6C8270]'
                  }
                `}
                  >
                    {draftsCount}
                  </span>
                </button>
              </div>
            </div>
          )}

        {/* Survey List */}
        <div className="flex flex-col gap-3">
          {surveys.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white border border-[#DAE0DB] rounded-lg">
              <svg
                className="w-12 h-12 text-[#DAE0DB] mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-[#6C8270] font-medium">No surveys found</p>
              <p className="text-sm text-[#6C8270]/70 mt-1">Create a new survey to get started</p>
            </div>
          ) : (
            surveys.map((survey) => (
              <SurveyCard
                key={survey.id}
                survey={survey}
                maxLabelsToShow={maxLabelsToShow}
                onDashboard={onDashboard}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
                onMakeTemplate={onMakeTemplate}
                onStatusChange={onStatusChange}
                isPinned={pinnedSurveyId === survey.id}
                onPinSurvey={onPinSurvey}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
}
