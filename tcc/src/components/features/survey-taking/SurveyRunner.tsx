'use client';

import * as React from 'react';
import { Box, Button, Container, Stack } from '@mui/material';

import { BRAND } from '@/src/styles/brand';
import { SurveyDetails } from '@/src/components/features/survey-creation/parent-view/SurveyDetails';
import { SurveyProgress } from '@/src/components/features/survey-creation/parent-view/SurveyProgress';
import { SurveySection } from '@/src/components/features/survey-creation/parent-view/SurveySection';

import type { JsonObject, JsonValue } from '@/src/lib/api/types';
import { mapDesignToButtonStyle, mapDesignToContainerStyle } from '@/src/utils/designStyleMapper';

import {
  getRenderableSections,
  pruneHiddenAnswers,
  type RenderableSurveySectionData,
} from '@/src/components/features/survey-creation/questions/question-types/answerHelpers';

import {
  validateRequiredQuestion,
  validateSection,
  validateAllSections,
  findFirstErrorSectionIndex,
} from '@/src/components/features/survey-creation/validation/SurveyValidator';

import type {
  SurveyElement,
  SurveySectionData,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

import { SurveyRunnerProps } from './types';

type NormalizedSurveySectionData = Omit<SurveySectionData, 'elements'> & {
  elements: SurveyElement[];
};

function normalizeSectionForValidation(
  section: SurveySectionData | RenderableSurveySectionData,
): NormalizedSurveySectionData {
  return {
    ...section,
    elements: Array.isArray(section.elements) ? section.elements : [],
  };
}

function normalizeSectionsForValidation(
  sections: Array<SurveySectionData | RenderableSurveySectionData>,
): NormalizedSurveySectionData[] {
  return sections.map(normalizeSectionForValidation);
}

export default function SurveyRunner({
  data,
  onSubmit,
  onSubmitted,
  startLabel = 'Start Survey',
  nextLabel = 'Next Section',
  submitLabel = 'Submit Survey',
  backgroundMode = 'surface',
  initialAnswers = {},
  successView,
}: SurveyRunnerProps) {
  const [step, setStep] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, JsonValue>>(initialAnswers);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [showErrors, setShowErrors] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const renderableSections = React.useMemo(
    () => getRenderableSections(data.sections, answers),
    [data.sections, answers],
  );

  const sectionNavItems = React.useMemo(
    () => renderableSections.map((s) => ({ id: s.id, title: s.title })),
    [renderableSections],
  );

  const currentSection = step > 0 ? renderableSections[step - 1] : null;
  const isLastSection = step > 0 && step === renderableSections.length;

  React.useEffect(() => {
    const maxAllowedStep = renderableSections.length;
    if (step > maxAllowedStep) {
      setStep(maxAllowedStep);
    }
  }, [renderableSections, step]);

  const handleChangeAnswer = React.useCallback(
    (questionId: string, value: JsonValue) => {
      setAnswers((prev) => {
        const nextAnswers = { ...prev, [questionId]: value };
        const prunedAnswers = pruneHiddenAnswers(data.sections, nextAnswers);

        setErrors((prevErrors) => {
          const nextErrors = { ...prevErrors };

          for (const key of Object.keys(nextErrors)) {
            if (!(key in prunedAnswers)) {
              delete nextErrors[key];
            }
          }

          const element =
            data.sections
              .flatMap((s) => (Array.isArray(s.elements) ? s.elements : []))
              .find((el) => el.name === questionId) ?? null;

          if (element && questionId in prunedAnswers) {
            const msg = validateRequiredQuestion(element, prunedAnswers[questionId]);
            if (!msg) {
              delete nextErrors[questionId];
            }
          } else {
            delete nextErrors[questionId];
          }

          return nextErrors;
        });

        return prunedAnswers;
      });
    },
    [data.sections],
  );

  const handleNext = () => {
    if (step === 0) {
      if (renderableSections.length > 0) {
        setStep(1);
      }
      return;
    }

    const current = renderableSections[step - 1];
    if (!current) return;

    const sectionErrors = validateSection(normalizeSectionForValidation(current), answers);

    if (Object.keys(sectionErrors).length > 0) {
      setShowErrors(true);
      setErrors((prev) => ({ ...prev, ...sectionErrors }));
      return;
    }

    if (step < renderableSections.length) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleSelectSection = (sectionIndex: number) => {
    if (sectionIndex >= 0 && sectionIndex < renderableSections.length) {
      setStep(sectionIndex + 1);
    }
  };

  const handleSubmit = async () => {
    const normalizedSections = normalizeSectionsForValidation(renderableSections);
    const allErrors = validateAllSections(normalizedSections, answers);

    if (Object.keys(allErrors).length > 0) {
      setShowErrors(true);
      setErrors(allErrors);

      const firstIdx = findFirstErrorSectionIndex(normalizedSections, allErrors);
      if (firstIdx >= 0) setStep(firstIdx + 1);

      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      await onSubmit({
        form_id: data.formId,
        responses: answers as JsonObject,
      });

      setIsSubmitted(true);
      onSubmitted?.(answers as JsonObject);
    } catch (e) {
      console.error('Submit failed:', e);
      setSubmitError(e instanceof Error ? e.message : 'Failed to submit survey');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted && successView) {
    return <>{successView}</>;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        pb: 4,
        ...(data.design ? mapDesignToContainerStyle(data.design) : {}),
        ...(backgroundMode === 'surface' && !data.design ? { backgroundColor: BRAND.surface } : {}),
        ...(backgroundMode === 'transparent' && !data.design
          ? { backgroundColor: 'transparent' }
          : {}),
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {data.design?.bannerImageUrl && (
        <Box
          sx={{
            width: '100%',
            height: data.design.bannerHeight || 180,
            overflow: 'hidden',
          }}
        >
          <Box
            component="img"
            src={data.design.bannerImageUrl}
            alt="Survey Banner"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
            }}
          />
        </Box>
      )}

      <Container maxWidth="md" sx={{ pt: 4 }}>
        <Stack spacing={3}>
          <SurveyProgress
            step={step}
            sectionCount={renderableSections.length}
            sections={sectionNavItems}
            onSelectSection={handleSelectSection}
            logoUrl={data.logoUrl || data.design?.logoUrl}
            design={data.design}
          />

          {step === 0 ? (
            <SurveyDetails
              title={data.title}
              description={data.description}
              logoUrl={data.logoUrl || data.design?.logoUrl}
              design={data.design}
            />
          ) : currentSection ? (
            <SurveySection
              section={currentSection}
              answers={answers}
              onChangeAnswer={handleChangeAnswer}
              errors={errors}
              showErrors={showErrors}
              design={data.design}
            />
          ) : null}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
              pt: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={handlePrevious}
              disabled={step === 0}
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600,
                borderColor: BRAND.border,
                color: BRAND.text,
                '&:hover': {
                  borderColor: BRAND.muted,
                  backgroundColor: BRAND.surface,
                },
                '&:disabled': {
                  borderColor: BRAND.border,
                  color: BRAND.muted,
                },
              }}
            >
              Previous
            </Button>

            {submitError ? (
              <Box sx={{ color: 'error.main', fontSize: 13 }}>{submitError}</Box>
            ) : null}

            {isLastSection ? (
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={isSubmitting}
                sx={
                  data.design
                    ? mapDesignToButtonStyle(data.design)
                    : {
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                        backgroundColor: BRAND.green,
                        '&:hover': { backgroundColor: BRAND.green, opacity: 0.9 },
                        '&:disabled': { opacity: 0.6 },
                      }
                }
              >
                {isSubmitting ? 'Submitting...' : submitLabel}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={step === 0 && renderableSections.length === 0}
                sx={
                  data.design
                    ? mapDesignToButtonStyle(data.design)
                    : {
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                        backgroundColor: BRAND.green,
                        '&:hover': {
                          backgroundColor: BRAND.green,
                          opacity: 0.9,
                        },
                      }
                }
              >
                {step === 0 ? startLabel : nextLabel}
              </Button>
            )}
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
