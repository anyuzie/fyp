'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { MetricConfig } from '@/src/lib/api/surveys';
import type { SurveyResponseRow } from '@/src/lib/api/types';
import { BRAND } from '@/src/styles/brand';

function RollingNumber({ value, suffix = '' }: { value: string; suffix?: string }) {
  const numericValue = parseFloat(value.replace(/,/g, ''));
  const [displayValue, setDisplayValue] = useState(isNaN(numericValue) ? 0 : numericValue);
  const startValueRef = useRef(displayValue);
  const isFloat = value.includes('.');

  useEffect(() => {
    if (isNaN(numericValue)) return;
    const start = startValueRef.current;
    const end = numericValue;
    const duration = 1000;
    const startTime = performance.now();
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const next = start + (end - start) * easeProgress;
      setDisplayValue(next);
      startValueRef.current = next;
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [numericValue]);

  if (isNaN(numericValue)) return <span>{value}</span>;
  return (
    <span>
      {isFloat ? displayValue.toFixed(1) : Math.floor(displayValue).toLocaleString()}
      {suffix}
    </span>
  );
}

// ── Shared helper so we're not sprinkling `as Record<string, unknown>` everywhere ──
function getResponseField(responses: SurveyResponseRow['responses'], key: string): unknown {
  return (responses as Record<string, unknown>)?.[key];
}

/**
 * Safely converts an answer value to a plain string.
 * Handles objects of the shape { label, value } or { text } that come from
 * rich multi-select widgets, as well as primitives and arrays.
 */
function extractAnswerItems(a: unknown): unknown[] {
  if (a == null) return [];
  if (Array.isArray(a)) return a.flatMap(extractAnswerItems);
  if (typeof a === 'object') {
    const obj = a as Record<string, unknown>;
    if (Array.isArray(obj.values)) {
      const vals = [...obj.values];
      if (typeof obj.otherText === 'string' && obj.otherText.trim() !== '') {
        vals.push(obj.otherText.trim());
      }
      return vals.flatMap(extractAnswerItems);
    }
  }
  return [a];
}

function answerToString(a: unknown): string {
  if (a == null) return '';
  if (typeof a === 'string') return a;
  if (typeof a === 'number' || typeof a === 'boolean') return String(a);
  if (Array.isArray(a)) return a.map(answerToString).join(', ');
  if (typeof a === 'object') {
    const obj = a as Record<string, unknown>;
    // Common shapes returned by survey widgets
    if (typeof obj.label === 'string') return obj.label;
    if (typeof obj.text === 'string') return obj.text;
    if (typeof obj.value === 'string') return obj.value;
    if (typeof obj.name === 'string') return obj.name;
    // Last resort — at least produce something readable
    return JSON.stringify(a);
  }
  return String(a);
}

export function computeMetricValue(metric: MetricConfig, responses: SurveyResponseRow[]): string {
  switch (metric.type) {
    case 'total_volume':
      return `${responses.length}`;

    case 'avg_scale': {
      if (!metric.questionName) return '0';
      const nums = responses
        .map((r) => {
          const raw = getResponseField(r.responses, metric.questionName!);
          return typeof raw === 'number' ? raw : parseFloat(String(raw ?? ''));
        })
        .filter((n) => isFinite(n));
      if (nums.length === 0) return '0';
      return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
    }

    case 'pct_choice': {
      if (!metric.questionName || responses.length === 0) return '0';
      const targets = metric.choiceValues?.length
        ? metric.choiceValues
        : metric.choiceValue
          ? [metric.choiceValue]
          : [];
      if (targets.length === 0) return '0';
      const matchCount = responses.filter((r) => {
        const raw = getResponseField(r.responses, metric.questionName!);
        const answers = extractAnswerItems(raw);
        return answers.some((a) => targets.includes(answerToString(a).trim()));
      }).length;
      return ((matchCount / responses.length) * 100).toFixed(1);
    }

    case 'option_count': {
      if (!metric.questionName || responses.length === 0) return '0';
      const targets = metric.choiceValues?.length
        ? metric.choiceValues
        : metric.choiceValue
          ? [metric.choiceValue]
          : [];
      if (targets.length === 0) return '0';
      return `${
        responses.filter((r) => {
          const raw = getResponseField(r.responses, metric.questionName!);
          const answers = extractAnswerItems(raw);
          return answers.some((a) => targets.includes(answerToString(a).trim()));
        }).length
      }`;
    }

    default:
      return '0';
  }
}

function UserAnswerBadge({
  metric,
  userAnswers,
}: {
  metric: MetricConfig;
  userAnswers: Record<string, unknown>;
}) {
  if (!metric.questionName) return null;
  const raw = userAnswers[metric.questionName];
  if (raw == null) return null;
  const answers = extractAnswerItems(raw);
  if (answers.length === 0) return null;

  if (metric.type === 'avg_scale') {
    const userVal = parseFloat(answerToString(answers[0]));
    if (!isFinite(userVal)) return null;
    return (
      <div
        style={{
          marginTop: 10,
          fontSize: 22,
          fontWeight: 800,
          color: BRAND.green,
          letterSpacing: '-0.5px',
        }}
      >
        {userVal}
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.5)',
            marginLeft: 4,
            textTransform: 'uppercase',
          }}
        >
          your score
        </span>
      </div>
    );
  }

  if (metric.type === 'pct_choice' || metric.type === 'option_count') {
    const targets = metric.choiceValues?.length
      ? metric.choiceValues
      : metric.choiceValue
        ? [metric.choiceValue]
        : [];
    const matched = answers.some((a) => targets.includes(answerToString(a).trim()));
    // Use answerToString so objects display as their label, not [object Object]
    const answerLabel = answers.map(answerToString).join(', ');
    return (
      <div
        style={{
          marginTop: 10,
          padding: '5px 10px',
          borderRadius: 6,
          display: 'inline-block',
          background: matched ? 'rgba(5,150,105,0.25)' : 'rgba(255,255,255,0.07)',
          border: `1px solid ${matched ? 'rgba(5,150,105,0.5)' : 'rgba(255,255,255,0.1)'}`,
        }}
      >
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            textTransform: 'uppercase',
            color: matched ? BRAND.green : 'rgba(255,255,255,0.35)',
            letterSpacing: '0.05em',
            marginBottom: 2,
          }}
        >
          {matched ? '★ your pick' : 'you picked'}
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: matched ? '#fff' : 'rgba(255,255,255,0.4)',
          }}
        >
          {answerLabel}
        </div>
      </div>
    );
  }

  return null;
}

interface StatBarProps {
  metrics: MetricConfig[];
  responses: SurveyResponseRow[];
  loading?: boolean;
  compact?: boolean;
  userAnswers?: Record<string, unknown> | null;
}

export function StatBar({ metrics, responses, loading, compact, userAnswers }: StatBarProps) {
  if (metrics.length === 0) return null;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: compact
          ? 'repeat(auto-fit, minmax(140px, 1fr))'
          : `repeat(${metrics.length}, 1fr)`,
        gap: '1px',
        width: '100%',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: compact ? 0 : 12,
        overflow: 'hidden',
        border: compact ? 'none' : '1px solid rgba(255,255,255,0.1)',
      }}
      className="stat-bar-grid"
    >
      <style jsx>{`
        @media (max-width: 640px) {
          .stat-bar-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
      {metrics.map((metric) => {
        const valueStr = loading ? '0' : computeMetricValue(metric, responses);
        return (
          <div
            key={metric.id}
            style={{
              padding: compact ? '20px 16px' : '28px 24px',
              backgroundColor: '#111827',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            <div
              style={{
                fontSize: compact ? 24 : 42,
                fontWeight: 800,
                color: userAnswers ? 'rgba(255,255,255,0.55)' : '#ffffff',
                letterSpacing: '-1px',
                transition: 'color 0.3s',
              }}
            >
              <RollingNumber value={valueStr} suffix={metric.suffix} />
            </div>
            <div
              style={{
                fontSize: 11,
                color: 'rgba(255,255,255,0.4)',
                marginTop: 2,
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              {metric.label}
            </div>
            {userAnswers && <UserAnswerBadge metric={metric} userAnswers={userAnswers} />}
          </div>
        );
      })}
    </div>
  );
}
