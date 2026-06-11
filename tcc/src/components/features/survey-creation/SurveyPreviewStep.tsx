'use client';

import * as React from 'react';
import { Box, Card, CardContent, Chip, Divider, Typography, Tooltip } from '@mui/material';
import type { SurveyCreationForm } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/types';
import { BRAND } from '@/src/styles/brand';
import type {
  SurveyPage,
  SurveyElement,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
import {
  getContentCardParagraph,
  isContentCardElement,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

import { QuestionHeader } from '@/src/components/features/survey-creation/questions/QuestionHeader';
import { QuestionTypeRenderer } from '@/src/components/features/survey-creation/questions/QuestionTypeRenderer';
import type { QuestionKind } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/questionPalette';

import { SurveyDesignSettings } from '@/src/types/design';
import { DesignPreview } from '@/src/components/features/survey-creation/design/DesignPreview';

type Props = {
  form: SurveyCreationForm;
  settings?: SurveyDesignSettings;
  schoolLogo?: string | null;
};

/** ---------- tag helpers ---------- */

function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((t): string => {
      // Runtime guard because raw is unknown JSON
      if (typeof t === 'string') return t.trim();

      if (t && typeof t === 'object') {
        const obj = t as Record<string, unknown>;
        const label = typeof obj.label === 'string' ? obj.label : undefined;
        const name = typeof obj.name === 'string' ? obj.name : undefined;
        return String(label ?? name ?? '').trim();
      }

      return '';
    })
    .filter((s) => s.length > 0);
}

/** ---------- question preview helpers ---------- */

const ALL_KINDS: readonly QuestionKind[] = [
  'short_text',
  'long_text',
  'multi_select',
  'single_choice',
  'number',
  'scale',
  'date',
  'matrix',
] as const;

function isQuestionKind(v: unknown): v is QuestionKind {
  return typeof v === 'string' && (ALL_KINDS as readonly string[]).includes(v);
}

/**
 * SurveyElement sometimes comes from JSON and may not strictly match TS at runtime.
 * Use `unknown` -> safe extraction.
 */
function getElementKind(element: SurveyElement): QuestionKind {
  const candidate = (element as unknown as { kind?: unknown }).kind;
  return isQuestionKind(candidate) ? candidate : 'short_text';
}

function getIsRequired(element: SurveyElement): boolean {
  const candidate = (element as unknown as { isRequired?: unknown }).isRequired;
  return typeof candidate === 'boolean' ? candidate : false;
}

function getConditionQuestionTitle(visibleIf: unknown, pages: SurveyPage[]): string | null {
  if (typeof visibleIf !== 'string' || !visibleIf) return null;
  const match = visibleIf.match(/^\{([^}]+)\}/);
  if (!match) return null;
  const targetName = match[1];

  for (const page of pages) {
    if (!page.elements) continue;
    for (const el of page.elements) {
      if (el.name === targetName) {
        return el.title?.trim() || 'Untitled question';
      }
    }
  }
  return null;
}

/** ---------- survey components ---------- */
/** ---------- Survey Summary (read only) ---------- */
function SurveySummaryCard({ form }: { form: SurveyCreationForm }) {
  // form.tags may or may not exist in the type; treat as unknown safely
  const rawTags = (form as unknown as { tags?: unknown }).tags;
  const tags = React.useMemo(() => normalizeTags(rawTags), [rawTags]);

  return (
    <Card elevation={0} sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography sx={{ fontWeight: 900, fontSize: 18, mb: 2 }}>Survey Summary</Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            columnGap: 6,
            rowGap: 3,
            alignItems: 'start',
          }}
        >
          {/* LEFT: tags */}
          <Box sx={{ display: 'grid', gap: 2 }}>
            <Box sx={{ display: 'grid', gap: 0.75 }}>
              <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Tags:</Typography>

              {tags.length ? (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                  {tags.map((t) => (
                    <Chip
                      key={t}
                      label={t}
                      size="medium"
                      sx={{
                        border: `1px solid ${BRAND.border}`,
                        bgcolor: `${BRAND.greenHover}`,
                        fontSize: 16,
                      }}
                    />
                  ))}
                </Box>
              ) : (
                <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>—</Typography>
              )}
            </Box>
          </Box>

          {/* RIGHT: Minimum Responses */}
          <Box sx={{ display: 'grid', gap: 0.75 }}>
            <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
              Minimum Responses:
            </Typography>
            <Typography sx={{ fontSize: 16 }}>
              {form.minResponse === '' || form.minResponse == null ? '—' : form.minResponse}
            </Typography>
          </Box>

          {/* Survey Mode */}
          <Box sx={{ display: 'grid', gap: 0.75 }}>
            <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Survey Mode:</Typography>
            <Typography sx={{ fontSize: 16 }}>{form.isDirected ? 'Directed' : 'Public'}</Typography>
          </Box>

          {/* Recipients (only when directed) */}
          {form.isDirected ? (
            <Box sx={{ display: 'grid', gap: 0.75 }}>
              <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Recipients:</Typography>

              {(form.recipients ?? []).length ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {(form.recipients ?? []).map((r) => (
                    <Chip
                      key={r.id}
                      label={r.label}
                      size="medium"
                      sx={{
                        border: `1px solid ${BRAND.border}`,
                        bgcolor: BRAND.greenHover,
                        fontSize: 16,
                      }}
                    />
                  ))}
                </Box>
              ) : (
                <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
                  No recipients selected.
                </Typography>
              )}
            </Box>
          ) : null}
        </Box>
      </CardContent>
    </Card>
  );
}

/** ---------- Survey Intro ---------- */
function SurveyIntroCard({ form }: { form: SurveyCreationForm }) {
  const title = (form.title ?? '').trim();
  const desc = (form.description ?? '').trim();

  return (
    <Card elevation={0} sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          <Box sx={{ display: 'grid', gap: 0.5 }}>
            <Typography sx={{ fontSize: 18, fontWeight: 800 }}>
              {title || 'No Title Yet!'}
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gap: 0.5 }}>
            {desc ? (
              <Typography
                sx={{
                  fontSize: 15,
                  color: 'text.primary',
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.6,
                }}
              >
                {desc}
              </Typography>
            ) : (
              <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>—</Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

/** ---------- question preview ---------- */
function SurveyQuestionPreviewCard({
  index,
  element,
  pages,
}: {
  index: number;
  element: SurveyElement;
  pages: SurveyPage[];
}) {
  const kind = getElementKind(element);
  const isRequired = getIsRequired(element);
  const conditionTitle = getConditionQuestionTitle(element.visibleIf, pages);
  const hasLogic = Boolean(conditionTitle);

  return (
    <Card
      elevation={0}
      sx={{
        border: `1px solid ${BRAND.border}`,
        borderRadius: 3,
        bgcolor: 'rgba(0,0,0,0.01)',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <QuestionHeader
              mode="preview"
              index={index}
              title={element.title ?? ''}
              description={element.description ?? ''}
              isRequired={isRequired}
            />
          </Box>
          {hasLogic && (
            <Tooltip title="This question has conditional display logic" placement="top">
              <Chip
                label={`Conditional - ${conditionTitle}`}
                size="small"
                sx={{
                  bgcolor: BRAND.greenHover,
                  color: BRAND.green,
                  fontWeight: 600,
                  border: `1px solid ${BRAND.green}`,
                  fontSize: '0.7rem',
                  ml: 2,
                }}
              />
            </Tooltip>
          )}
        </Box>

        <Box sx={{ mt: 2 }}>
          <QuestionTypeRenderer kind={kind} mode="preview" element={element} onPatch={() => {}} />
        </Box>
      </CardContent>
    </Card>
  );
}

function SurveyContentCardPreview({ element }: { element: SurveyElement }) {
  const title = element.title?.trim() || '';
  const paragraph = getContentCardParagraph(element).trim();

  return (
    <Card
      elevation={0}
      sx={{
        border: `1px solid ${BRAND.border}`,
        borderRadius: 3,
      }}
    >
      <CardContent sx={{ p: 3 }}>
        {title ? <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{title}</Typography> : null}
        {paragraph ? (
          <Typography
            sx={{
              mt: title ? 1 : 0,
              fontSize: 14,
              color: 'text.primary',
              whiteSpace: 'pre-wrap',
              lineHeight: 1.7,
            }}
          >
            {paragraph}
          </Typography>
        ) : null}
        {!title && !paragraph ? (
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
            No content added yet.
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}

// function PreviewText({ text }: { text?: string }) {
//   const value = (text ?? '').trim();
//   return (
//     <Typography sx={{ fontSize: 14, color: value ? 'text.primary' : 'text.secondary' }}>
//       {value || '—'}
//     </Typography>
//   );
// }

// function PreviewNumber({ value }: { value: number | '' }) {
//   return <Typography sx={{ fontSize: 14 }}>{value === '' ? '—' : value}</Typography>;
// }

// function PreviewDetailsCard({ form }: Props) {
//   return (
//     <Card elevation={0} sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}>
//       <CardContent sx={{ p: 3 }}>
//         <Typography sx={{ fontWeight: 800, fontSize: 16, mb: 2 }}>Survey details</Typography>

//         <Box sx={{ display: 'grid', gap: 2 }}>
//           <PreviewField label="Title">
//             <Typography sx={{ fontSize: 22, fontWeight: 800 }}>
//               {form.title?.trim() || 'Untitled survey'}
//             </Typography>
//           </PreviewField>

//           <PreviewField label="Type">
//             <Chip
//               label={form.isDirected ? 'Directed' : 'Open'}
//               size="small"
//               sx={{
//                 bgcolor: form.isDirected ? BRAND.greenSoft : 'rgba(0,0,0,0.06)',
//                 border: `1px solid ${BRAND.border}`,
//                 fontWeight: 700,
//               }}
//             />
//           </PreviewField>

//           <PreviewField label="Recipients">
//             {form.isDirected ? (
//               form.recipients?.length ? (
//                 <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
//                   {form.recipients.map((r) => (
//                     <Chip
//                       key={r.id}
//                       label={r.label}
//                       size="small"
//                       sx={{ border: `1px solid ${BRAND.border}` }}
//                     />
//                   ))}
//                 </Box>
//               ) : (
//                 <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
//                   No recipients selected.
//                 </Typography>
//               )
//             ) : (
//               <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
//                 Not applicable for Open surveys.
//               </Typography>
//             )}
//           </PreviewField>

//           <PreviewField label="Minimum responses">
//             <PreviewNumber value={form.minResponse} />
//           </PreviewField>

//           <PreviewField label="Description">
//             <PreviewText text={form.description} />
//           </PreviewField>
//         </Box>
//       </CardContent>
//     </Card>
//   );
// }

function PreviewSectionCard({
  section,
  index,
  pages,
}: {
  section: SurveyPage;
  index: number;
  pages: SurveyPage[];
}) {
  const elements: SurveyElement[] = section.elements ?? [];
  const isInfoOnly = Boolean(section.infoOnly);
  const conditionTitle = getConditionQuestionTitle(section.visibleIf, pages);
  const hasLogic = Boolean(conditionTitle);

  return (
    <Card elevation={0} sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box
          sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography sx={{ fontWeight: 800, fontSize: 16 }}>
              Section {index + 1}: {section.title?.trim() || 'Untitled'}
            </Typography>
            {isInfoOnly && (
              <Chip
                label="Info only"
                size="small"
                sx={{
                  bgcolor: BRAND.greenHover,
                  color: BRAND.green,
                  fontWeight: 700,
                  border: `1px solid ${BRAND.green}`,
                  fontSize: '0.7rem',
                  ml: 2,
                }}
              />
            )}
            {hasLogic && (
              <Tooltip title="This section has conditional display logic" placement="top">
                <Chip
                  label={`Conditional - ${conditionTitle}`}
                  size="small"
                  sx={{
                    bgcolor: BRAND.greenHover,
                    color: BRAND.green,
                    fontWeight: 600,
                    border: `1px solid ${BRAND.green}`,
                    fontSize: '0.7rem',
                    ml: 2,
                  }}
                />
              </Tooltip>
            )}
          </Box>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', fontWeight: 700 }}>
            {elements.filter((el) => !isContentCardElement(el)).length} question
            {elements.filter((el) => !isContentCardElement(el)).length === 1 ? '' : 's'}
          </Typography>
        </Box>

        {section.description?.trim() ? (
          <Typography sx={{ mt: 1, fontSize: 14, color: 'text.secondary' }}>
            {section.description}
          </Typography>
        ) : null}

        <Divider sx={{ my: 2, borderColor: BRAND.border }} />

        {elements.length === 0 ? (
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
            {isInfoOnly
              ? 'This section displays extra information and does not collect responses.'
              : 'No questions in this section.'}
          </Typography>
        ) : (
          <Box sx={{ display: 'grid', gap: 2 }}>
            {elements.map((el, qIdx) =>
              isContentCardElement(el) ? (
                <SurveyContentCardPreview key={el.name ?? `${index}-${qIdx}`} element={el} />
              ) : (
                <SurveyQuestionPreviewCard
                  key={el.name ?? `${index}-${qIdx}`}
                  index={qIdx}
                  element={el}
                  pages={pages}
                />
              ),
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

/** ---------- main preview step ---------- */

export function SurveyPreviewStep({ form, settings, schoolLogo }: Props) {
  const pages: SurveyPage[] = form.surveyJson?.pages ?? [];

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <SurveySummaryCard form={form} />

      {settings ? (
        <Box sx={{ mt: 2 }}>
          <DesignPreview
            settings={settings}
            surveyJson={form.surveyJson}
            interactive
            schoolLogo={schoolLogo}
          />
        </Box>
      ) : (
        <>
          <SurveyIntroCard form={form} />

          {pages.length === 0 ? (
            <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>No sections yet.</Typography>
          ) : (
            <Box sx={{ display: 'grid', gap: 2 }}>
              {pages.map((p, i) => (
                <PreviewSectionCard key={p.name ?? String(i)} section={p} index={i} pages={pages} />
              ))}
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
