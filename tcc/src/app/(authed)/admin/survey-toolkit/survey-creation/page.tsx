'use client';

import * as React from 'react';
import { Box, Divider, Typography, Button } from '@mui/material';
import { SurveyDetailsStep } from '@/src/components/features/survey-creation/SurveyDetailsStep';
import { SurveyCreationTopBar } from '@/src/components/features/survey-creation/SurveyCreationTopBar';
import { SURVEY_CREATION_DEFAULTS } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/defaults';
import {
  validateSurveyDetails,
  validateSurveyQuestions,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/validation';
import { hasErrors } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/helpers';
import {
  createSurveyFromForm,
  getSurveyById,
  updateSurvey,
  updateSurveyStatus,
} from '@/src/lib/api/surveys';
import { SurveyCreationContextBar } from '@/src/components/features/survey-creation/SurveyCreationContextBar';
import { useSearchParams } from 'next/navigation';
import { getTemplateById } from '@/src/lib/api/templates';
import { ApiError } from '@/src/lib/api/client';
import type {
  SurveyCreationForm,
  SurveyCreationErrors,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/types';
import { SurveyQuestionsStep } from '@/src/components/features/survey-creation/SurveyQuestionsStep';
import { SurveyPreviewStep } from '@/src/components/features/survey-creation/SurveyPreviewStep';
import { SurveyDesignStep } from '@/src/components/features/survey-creation/design/SurveyDesignStep';
import { SaveTemplateModal } from '@/src/components/features/template/SaveTemplateModal';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Chip,
  IconButton,
  TextField,
} from '@mui/material';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { BRAND } from '@/src/styles/brand';
import { ensureSurveyJSFormat } from '@/src/lib/schema-transformer'; // NEW: Import transformer
import { toTitleCase } from '@/src/lib/utils/text';
import { School } from '@/src/lib/api/types';
import { useSurveyDesign } from '@/src/hooks/useSurveyDesign';
import { useCurrentUser } from '@/src/hooks/useCurrentUser';
import { getSchools } from '@/src/lib/api/schools';

type StepId = 0 | 1 | 2 | 3;

const steps = [
  { label: 'Survey Details', helper: 'Set up the basics' },
  { label: 'Survey Questions', helper: 'Add your survey questions' },
  { label: 'Design', helper: 'Customise the look and feel' },
  { label: 'Preview & Status', helper: 'Review and manage publishing' },
] as const;

export default function SurveyCreationPage() {
  const [activeStep, setActiveStep] = React.useState<StepId>(0);

  const searchParams = useSearchParams();
  const templateIdParam = searchParams.get('templateId');
  const surveyIdParam = searchParams.get('id');

  const [form, setForm] = React.useState<SurveyCreationForm>(SURVEY_CREATION_DEFAULTS);
  const [errors, setErrors] = React.useState<SurveyCreationErrors>({});
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [questionValidationTrigger, setQuestionValidationTrigger] = React.useState(0);

  const designProps = useSurveyDesign();
  const designSettings = designProps.settings;
  const updateDesignSettings = designProps.updateSettings;

  const [saveTemplateOpen, setSaveTemplateOpen] = React.useState(false);

  const [publishOpen, setPublishOpen] = React.useState(false);
  const [shareLink, setShareLink] = React.useState<string>('');

  const { user } = useCurrentUser();
  const [schoolLogo, setSchoolLogo] = React.useState<string | null>(null);

  // Fetch school logo for preview
  React.useEffect(() => {
    if (!user?.school_id) return;

    (async () => {
      try {
        const schools = await getSchools();
        const school = schools.find((s) => s.school_id === user.school_id);
        if (school?.logo_url) {
          setSchoolLogo(school.logo_url);
        }
      } catch (e) {
        console.error('Failed to fetch school logo:', e);
      }
    })();
  }, [user?.school_id]);

  // Load existing survey for editing
  React.useEffect(() => {
    if (!surveyIdParam) return;

    const surveyId = Number(surveyIdParam);
    if (!Number.isFinite(surveyId)) return;

    let cancelled = false;
    setIsLoading(true);

    (async () => {
      try {
        const response = await getSurveyById(surveyId);
        if (cancelled) return;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const surveyData = (response as any).survey || response;

        console.log('Loaded survey for editing:', surveyData);
        console.log('Raw schema_json:', surveyData.schema_json);

        // UPDATED: Transform database schema to SurveyJS format
        const transformedSchema = ensureSurveyJSFormat(surveyData.schema_json);
        console.log('Transformed schema:', transformedSchema);

        // FIX: Normalize schema to add missing 'name' property to pages
        const normalizedSchema = {
          ...transformedSchema,
          pages:
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            transformedSchema.pages?.map((page: any, index: number) => ({
              name: page.name || `page${index + 1}`,
              title: page.title,
              description: page.description,
              imageUrl: page.imageUrl,
              infoOnly: Boolean(page.infoOnly),
              elements: page.elements,
            })) || [],
        };

        // Extract design settings if they exist
        if (normalizedSchema.design) {
          updateDesignSettings(normalizedSchema.design);
        }

        setForm((prev) => ({
          ...prev,
          title: surveyData.title ?? '',
          description: surveyData.description ?? '',
          surveyJson: normalizedSchema, // Use transformed schema
          isDirected: surveyData.survey_type === 'AUTHENTICATED',
          tags: Array.isArray(surveyData.tags) ? surveyData.tags : [],
          recipients:
            surveyData.recipients?.map((school: School) => ({
              id: String(school.school_id),
              label: toTitleCase(school.school_name),
            })) || [],
          sourceTemplate: surveyData.source_template_id
            ? {
                template_id: surveyData.source_template_id,
                title: 'From Template',
              }
            : undefined,
        }));

        setIsEditMode(true);
        setErrors({});
        setQuestionValidationTrigger(0);
        setActiveStep(0);
      } catch (e) {
        console.error('Failed to load survey:', e);
        alert('Failed to load survey for editing');
      } finally {
        setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [surveyIdParam, updateDesignSettings]);

  // Load template for new survey from template
  React.useEffect(() => {
    if (!templateIdParam || surveyIdParam) return;

    const templateId = Number(templateIdParam);
    if (!Number.isFinite(templateId)) return;

    let cancelled = false;

    (async () => {
      try {
        const template = await getTemplateById(templateId);
        if (cancelled) return;

        console.log('Loaded template:', template);

        setForm((prev) => ({
          ...prev,
          title: template.title ?? '',
          description: template.description ?? '',
          surveyJson: template.schema_json,
          sourceTemplate: {
            template_id: template.template_id,
            title: template.title,
          },
        }));

        setErrors({});
        setQuestionValidationTrigger(0);
        setActiveStep(0);
      } catch (e) {
        console.error(e);
        alert('Failed to load template');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [templateIdParam, surveyIdParam]);

  const recipientLabels = React.useMemo(
    () => (form.recipients ?? []).map((r) => r.label),
    [form.recipients],
  );

  const router = useRouter();

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
    } catch {
      // fallback: do nothing
    }
  };

  const handleNext = () => {
    if (activeStep === 0) {
      const nextErrors = validateSurveyDetails(form);
      setErrors(nextErrors);
      if (hasErrors(nextErrors)) return;

      // Sync title/description into surveyJson for preview/design
      setForm((prev) => ({
        ...prev,
        surveyJson: {
          ...prev.surveyJson,
          title: prev.title,
          description: prev.description,
        },
      }));
    }

    if (activeStep === 1) {
      setQuestionValidationTrigger((prev) => prev + 1);
      const questionError = validateSurveyQuestions(form);
      if (questionError) {
        alert(questionError);
        return;
      }
    }

    if (activeStep < 3) setActiveStep((activeStep + 1) as StepId);
  };

  const handleBack = () => {
    if (activeStep > 0) setActiveStep((activeStep - 1) as StepId);
  };

  const handleFinish = async () => {
    const nextErrors = validateSurveyDetails(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setQuestionValidationTrigger((prev) => prev + 1);
    const questionError = validateSurveyQuestions(form);
    if (questionError) {
      alert(questionError);
      return;
    }

    try {
      if (isEditMode && surveyIdParam) {
        const surveyId = Number(surveyIdParam);
        const schemaWithDesign = { ...form.surveyJson, design: designSettings };

        await updateSurvey(surveyId, {
          title: form.title,
          description: form.description,
          minResponse: form.minResponse === '' ? 0 : Number(form.minResponse),
          recipients: form.isDirected ? form.recipients.map((r) => Number(r.id)) : [],
          tags: form.tags,
          schema_json: schemaWithDesign,
          metadata: {
            isDirected: form.isDirected,
          },
        });

        const statusRes = await updateSurveyStatus(surveyId, 'open');

        setShareLink(`${window.location.origin}/surveys/respond/${statusRes.survey.share_token}`);
        setPublishOpen(true);
      } else {
        const formWithDesign = {
          ...form,
          surveyJson: { ...form.surveyJson, design: designSettings },
        };
        const res = await createSurveyFromForm(formWithDesign, 'open');
        setShareLink(res.link);
        setPublishOpen(true);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        alert(err.message);
        return;
      }
      alert(isEditMode ? 'Failed to update and publish survey' : 'Failed to publish survey');
    }
  };

  const handleSaveDraft = async () => {
    try {
      if (isEditMode && surveyIdParam) {
        await updateSurvey(Number(surveyIdParam), {
          title: form.title,
          description: form.description,
          minResponse: form.minResponse === '' ? 0 : Number(form.minResponse),
          recipients: form.isDirected ? form.recipients.map((r) => Number(r.id)) : [],
          tags: form.tags,
          schema_json: { ...form.surveyJson, design: designSettings },
          metadata: {
            isDirected: form.isDirected,
          },
        });
        alert('Draft updated');
      } else {
        const formWithDesign = {
          ...form,
          surveyJson: { ...form.surveyJson, design: designSettings },
        };
        await createSurveyFromForm(formWithDesign, 'draft');
        alert('Draft saved');
      }
    } catch (err) {
      console.error('Save draft failed:', err);
      if (err instanceof ApiError) {
        alert(err.message);
        return;
      }
      alert('Failed to save draft');
    }
  };

  const clearError = (key: keyof SurveyCreationForm) => {
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] w-full bg-neutral-50 flex items-center justify-center">
        <div className="text-center">Loading survey...</div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] w-full bg-neutral-50">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <SurveyCreationContextBar
          sourceTemplate={form.sourceTemplate}
          onDetach={() => {
            setForm((prev) => ({ ...prev, sourceTemplate: undefined }));
          }}
        />

        <SurveyCreationTopBar
          activeStep={activeStep}
          steps={steps}
          onPrev={handleBack}
          onNext={handleNext}
          onSaveDraft={handleSaveDraft}
          onOpenSaveTemplate={() => setSaveTemplateOpen(true)}
        />

        <SaveTemplateModal
          open={saveTemplateOpen}
          onClose={() => setSaveTemplateOpen(false)}
          defaultTitle={form.title.trim() || 'Untitled Template'}
          defaultDescription={form.description?.trim() ?? null}
          schemaJson={form.surveyJson}
        />

        {activeStep === 0 && (
          <SurveyDetailsStep
            form={form}
            setForm={setForm}
            errors={errors}
            clearError={clearError}
          />
        )}

        {activeStep === 1 && (
          <SurveyQuestionsStep
            form={form}
            setForm={setForm}
            validationTrigger={questionValidationTrigger}
          />
        )}

        {activeStep === 2 && (
          <SurveyDesignStep
            designProps={designProps}
            surveyJson={form.surveyJson}
            schoolLogo={schoolLogo}
          />
        )}

        {activeStep === 3 && (
          <SurveyPreviewStep form={form} settings={designSettings} schoolLogo={schoolLogo} />
        )}

        <Divider sx={{ mt: 3 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button
            variant="text"
            onClick={handleBack}
            disabled={activeStep === 0}
            sx={{ borderRadius: 999 }}
          >
            Back
          </Button>

          {activeStep < 3 ? (
            <Button
              variant="contained"
              onClick={handleNext}
              sx={{ borderRadius: 999, px: 3, boxShadow: 'none' }}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleFinish}
              sx={{ borderRadius: 999, px: 3, boxShadow: 'none' }}
            >
              {isEditMode ? 'Update & Publish' : 'Publish'}
            </Button>
          )}
        </Box>
      </div>

      <Dialog
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: `1px solid ${BRAND.border}`,
            boxShadow: '0 18px 60px rgba(0,0,0,0.20)',
            minWidth: { xs: '92vw', sm: 560 },
          },
        }}
      >
        <DialogTitle sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
          <Box
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <CheckCircleRoundedIcon sx={{ color: BRAND.green }} />
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 18, lineHeight: 1.1 }}>
                  Survey is now Open
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 13, color: 'text.secondary' }}>
                  Your link is ready to share with respondents.
                </Typography>
              </Box>
            </Box>
          </Box>
        </DialogTitle>

        <Divider sx={{ borderColor: BRAND.border, mx: 2 }} />

        <DialogContent sx={{ px: 3, py: 2 }}>
          <Box sx={{ display: 'grid', gap: 2 }}>
            <Box sx={{ display: 'grid', gap: 1 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, color: BRAND.muted }}>
                Share link
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                  value={shareLink}
                  fullWidth
                  size="small"
                  InputProps={{ readOnly: true }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
                />
                <IconButton
                  onClick={handleCopyLink}
                  sx={{
                    borderRadius: 2,
                    border: `1px solid ${BRAND.border}`,
                    bgcolor: 'rgba(21, 128, 61, 0.08)',
                    '&:hover': { bgcolor: 'rgba(21, 128, 61, 0.12)' },
                  }}
                  aria-label="Copy link"
                >
                  <ContentCopyRoundedIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gap: 1 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, color: BRAND.muted }}>
                Recipients
              </Typography>

              {form.isDirected ? (
                recipientLabels.length ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {recipientLabels.map((label) => (
                      <Chip
                        key={label}
                        label={label}
                        size="small"
                        sx={{ border: `1px solid ${BRAND.border}`, fontWeight: 600 }}
                      />
                    ))}
                  </Box>
                ) : (
                  <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
                    No recipients selected.
                  </Typography>
                )
              ) : (
                <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
                  Open survey — anyone with the link can respond.
                </Typography>
              )}
            </Box>
          </Box>
        </DialogContent>

        <Divider sx={{ borderColor: BRAND.border, mx: 2 }} />

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            onClick={handleCopyLink}
            variant="outlined"
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              borderColor: BRAND.border,
              color: 'text.primary',
              '&:hover': { borderColor: BRAND.border, bgcolor: 'rgba(0,0,0,0.04)' },
            }}
          >
            Copy link
          </Button>

          <Button
            onClick={() => router.push('/admin/survey-toolkit/surveys')}
            variant="contained"
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              boxShadow: 'none',
              px: 2.5,
              bgcolor: BRAND.green,
              '&:hover': { bgcolor: BRAND.green, boxShadow: 'none' },
            }}
          >
            Done
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
