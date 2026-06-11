'use client';

import * as React from 'react';
import { Typography } from '@mui/material';
import type { SurveyDesignSettings } from '@/src/types/design';
import type {
  ChoiceItem,
  SurveyElement,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import type { JsonValue } from '@/src/lib/api/types';
import { SurveySectionData } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

export function FieldError({ msg, design }: { msg?: string; design?: SurveyDesignSettings }) {
  if (!msg) return null;

  return (
    <Typography
      sx={{
        color: 'error.main',
        mt: 0.75,
        fontFamily: design ? `'${design.questionFontFamily}', sans-serif` : 'inherit',
        fontSize: design ? `${Math.max(12, design.questionFontSize - 4)}px` : 12,
      }}
    >
      {msg}
    </Typography>
  );
}

export function clampDateToMinMax(raw: string, min?: string, max?: string) {
  if (!raw) return raw;
  if (min && raw < min) return min;
  if (max && raw > max) return max;
  return raw;
}

export type NormalizedChoice = {
  value: string;
  label: string;
  isOther?: boolean;
};

export function normalizeChoice(c: ChoiceItem): NormalizedChoice {
  if (typeof c === 'string') {
    return { value: c, label: c };
  }

  const value = c.value;
  const label = c.text ?? c.value;
  const isOther = c.isOther === true;

  return {
    value,
    label,
    ...(isOther ? { isOther: true } : {}),
  };
}

export function getChoices(element: SurveyElement): NormalizedChoice[] {
  const raw = Array.isArray(element.choices) ? element.choices : [];
  return raw.map(normalizeChoice).filter((c) => c.label.trim() !== '');
}

export function isOtherChoice(choice: NormalizedChoice) {
  return choice.isOther === true || choice.value === 'other';
}

export function getPlaceholder(element: SurveyElement, fallback = 'Your answer') {
  return typeof element.placeholder === 'string'
    ? element.placeholder
    : typeof element.numberPlaceholder === 'string'
      ? element.numberPlaceholder
      : fallback;
}

type ParsedVisibleIf = {
  enabled: boolean;
  targetName: string;
  values: string[];
  operator: 'equals' | 'anyof' | null;
};

export function parseVisibleIf(visibleIf?: string): ParsedVisibleIf {
  if (!visibleIf) {
    return { enabled: false, targetName: '', values: [], operator: null };
  }

  const anyOfMatch = visibleIf.match(/^\{([^}]+)\}\s*anyof\s*\[(.*)\]$/);
  if (anyOfMatch) {
    const valsPart = anyOfMatch[2];
    const values = valsPart.match(/'([^']+)'/g)?.map((s) => s.slice(1, -1)) || [];
    return {
      enabled: true,
      targetName: anyOfMatch[1],
      values,
      operator: 'anyof',
    };
  }

  const equalsMatch = visibleIf.match(/^\{([^}]+)\}\s*=\s*'([^']+)'$/);
  if (equalsMatch) {
    return {
      enabled: true,
      targetName: equalsMatch[1],
      values: [equalsMatch[2]],
      operator: 'equals',
    };
  }

  return { enabled: false, targetName: '', values: [], operator: null };
}

function extractComparableValues(answer: JsonValue): string[] {
  if (typeof answer === 'string') {
    return answer.trim() ? [answer] : [];
  }

  if (Array.isArray(answer)) {
    return answer.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
  }

  if (answer && typeof answer === 'object') {
    const maybeSingle = (answer as { value?: unknown }).value;
    if (typeof maybeSingle === 'string' && maybeSingle.trim()) {
      return [maybeSingle];
    }

    const maybeMulti = (answer as { values?: unknown }).values;
    if (Array.isArray(maybeMulti)) {
      return maybeMulti.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
    }
  }

  return [];
}

export function evaluateVisibleIf(
  visibleIf: string | undefined,
  answers: Record<string, JsonValue>,
): boolean {
  const parsed = parseVisibleIf(visibleIf);

  if (!parsed.enabled) return true;

  const targetAnswer = answers[parsed.targetName];
  const actualValues = extractComparableValues(targetAnswer);

  if (parsed.operator === 'equals') {
    return parsed.values.length > 0 && actualValues.includes(parsed.values[0]);
  }

  if (parsed.operator === 'anyof') {
    return parsed.values.some((expected) => actualValues.includes(expected));
  }

  return true;
}

export type RenderableSurveySectionData = Omit<SurveySectionData, 'elements'> & {
  elements: SurveyElement[];
};

export function isElementVisible(
  element: SurveyElement,
  answers: Record<string, JsonValue>,
): boolean {
  return evaluateVisibleIf(
    typeof element.visibleIf === 'string' ? element.visibleIf : undefined,
    answers,
  );
}

export function isSectionVisible(
  section: SurveySectionData,
  answers: Record<string, JsonValue>,
): boolean {
  return evaluateVisibleIf(
    typeof section.visibleIf === 'string' ? section.visibleIf : undefined,
    answers,
  );
}

export function getRenderableSections(
  sections: SurveySectionData[],
  answers: Record<string, JsonValue>,
): RenderableSurveySectionData[] {
  return sections.flatMap((section) => {
    if (!isSectionVisible(section, answers)) return [];

    const rawElements = Array.isArray(section.elements) ? section.elements : [];
    const visibleElements = rawElements.filter((element) => isElementVisible(element, answers));

    const shouldRenderSection = section.infoOnly === true || visibleElements.length > 0;

    if (!shouldRenderSection) return [];

    return [
      {
        ...section,
        elements: visibleElements,
      },
    ];
  });
}

export function pruneHiddenAnswers(
  sections: SurveySectionData[],
  answers: Record<string, JsonValue>,
): Record<string, JsonValue> {
  const visibleQuestionNames = new Set(
    getRenderableSections(sections, answers)
      .flatMap((section) => section.elements)
      .map((element) => element.name)
      .filter((name): name is string => typeof name === 'string' && name.trim().length > 0),
  );

  return Object.fromEntries(
    Object.entries(answers).filter(([questionId]) => visibleQuestionNames.has(questionId)),
  );
}
