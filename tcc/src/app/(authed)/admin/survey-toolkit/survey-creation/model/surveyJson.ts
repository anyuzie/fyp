// src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson.ts
import { createElementFromKind } from './surveyElementFactory';
import type { QuestionKind } from '@/src/types/question';
import type { SurveyDesignSettings } from '@/src/types/design';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export type JsonObject = { [k: string]: JsonValue };

export type ChoiceItem =
  | string
  | {
      value: string;
      text?: string;
      isOther?: boolean;
    };

export type NumericValidator = {
  type: 'numeric';
  minValue?: number;
  maxValue?: number;
} & JsonObject;

export type SurveyValidator = NumericValidator | (JsonObject & { type?: string });

export type SurveyElement = {
  name: string;
  type?: string;
  kind?: string;
  displayVariant?: 'card';

  title?: string;
  description?: string;
  content?: string;
  isRequired?: boolean;

  choices?: ChoiceItem[];
  otherPlaceholder?: string;

  // number
  unit?: string;
  numberPlaceholder?: string;

  // rating
  rateMin?: number;
  rateMax?: number;
  rateStep?: number;
  minRateDescription?: string;
  maxRateDescription?: string;

  // date
  inputType?: string;
  min?: string;
  max?: string;

  // matrix (SurveyJS matrix)
  rows?: number | ChoiceItem[];
  columns?: ChoiceItem[];

  validators?: SurveyValidator[];

  [k: string]: JsonValue | undefined;
};

export type SurveyElementPatch = Partial<SurveyElement>;

export type SurveySectionData = {
  id: string;
  title: string;
  description?: string;
  infoOnly?: boolean;
  visibleIf?: string;
  elements?: SurveyElement[];
};

export type SurveyPage = {
  name: string;
  title?: string;
  description?: string;
  infoOnly?: boolean;
  elements?: SurveyElement[];
} & JsonObject;

export type SurveyJson = {
  pages?: SurveyPage[];
  design?: SurveyDesignSettings;
} & JsonObject;

const uid = () => crypto.randomUUID();

export function updateSurveyJson<T extends object>(prev: T, recipe: (draft: T) => void): T {
  // Node/modern browsers support structuredClone; Next.js client does too in modern environments
  const next = structuredClone(prev);
  recipe(next);
  return next;
}

export function addPage(
  prev: SurveyJson,
  title?: string,
  options?: { infoOnly?: boolean },
): SurveyJson {
  return updateSurveyJson(prev, (draft) => {
    draft.pages ??= [];
    const n = draft.pages.length + 1;
    draft.pages.push({
      name: uid(),
      title: title ?? `Section ${n}`,
      description: '',
      infoOnly: Boolean(options?.infoOnly),
      elements: [],
    });
  });
}

export function updatePage(
  prev: SurveyJson,
  pageName: string,
  patch: Partial<SurveyPage>,
): SurveyJson {
  return updateSurveyJson(prev, (draft) => {
    const page = (draft.pages ?? []).find((p) => p.name === pageName);
    if (!page) return;
    Object.assign(page, patch);
  });
}

export function addElementByKind(
  prev: SurveyJson,
  pageName: string,
  kind: QuestionKind,
): SurveyJson {
  return updateSurveyJson(prev, (draft) => {
    const page = (draft.pages ?? []).find((p) => p.name === pageName);
    if (!page) return;
    page.elements ??= [];
    page.elements.push(createElementFromKind(kind) as SurveyElement);
  });
}

export function isContentCardElement(element: SurveyElement): boolean {
  return (
    element.displayVariant === 'card' || element.kind === 'text_card' || element.kind === 'card'
  );
}

export function getContentCardParagraph(element: SurveyElement): string {
  if (typeof element.content === 'string') return element.content;
  if (typeof element.description === 'string') return element.description;
  return '';
}

export function isContentCardValid(element: SurveyElement): boolean {
  const title = typeof element.title === 'string' ? element.title.trim() : '';
  const paragraph = getContentCardParagraph(element).trim();
  return Boolean(title || paragraph);
}

export function createContentCardElement(): SurveyElement {
  const id = crypto.randomUUID();
  return {
    type: 'html',
    kind: 'card',
    displayVariant: 'card',
    name: `card_${id.slice(0, 8)}`,
    title: 'Information card',
    description: '',
    content: '',
    isRequired: false,
  };
}

export function addContentCard(prev: SurveyJson, pageName: string): SurveyJson {
  return updateSurveyJson(prev, (draft) => {
    const page = (draft.pages ?? []).find((p) => p.name === pageName);
    if (!page) return;
    page.elements ??= [];
    page.elements.push(createContentCardElement());
  });
}

export function updateElement(
  prev: SurveyJson,
  pageName: string,
  elementName: string,
  patch: Partial<SurveyElement>,
): SurveyJson {
  return updateSurveyJson(prev, (draft) => {
    const page = (draft.pages ?? []).find((p) => p.name === pageName);
    const el = (page?.elements ?? []).find((e) => e.name === elementName);
    if (!el) return;
    Object.assign(el, patch);
  });
}

export function removeElement(prev: SurveyJson, pageName: string, elementName: string): SurveyJson {
  return updateSurveyJson(prev, (draft) => {
    const page = (draft.pages ?? []).find((p) => p.name === pageName);
    if (!page?.elements) return;
    page.elements = page.elements.filter((e) => e.name !== elementName);
  });
}

export function changeElementKind(
  prev: SurveyJson,
  pageName: string,
  elementName: string,
  nextKind: QuestionKind,
): SurveyJson {
  return updateSurveyJson(prev, (draft) => {
    const page = (draft.pages ?? []).find((p) => p.name === pageName);
    if (!page?.elements) return;

    const idx = page.elements.findIndex((e) => e.name === elementName);
    if (idx < 0) return;

    const old = page.elements[idx];
    const replacement = createElementFromKind(nextKind) as SurveyElement;

    // preserve stable identity + common fields
    replacement.name = old.name;
    replacement.title = old.title ?? replacement.title;
    replacement.description = old.description ?? replacement.description;
    replacement.isRequired = Boolean(old.isRequired);
    replacement.imageUrl = old.imageUrl;
    replacement.choices = old.choices ?? replacement.choices;
    replacement.validators = old.validators ?? replacement.validators;

    page.elements[idx] = replacement;
  });
}

export function removePage(surveyJson: SurveyJson, pageName: string): SurveyJson {
  const pages = Array.isArray(surveyJson.pages) ? surveyJson.pages : [];
  const nextPages = pages.filter((p) => p.name !== pageName);
  return { ...surveyJson, pages: nextPages };
}
