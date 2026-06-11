'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardActionArea,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import { SurveyContainer } from '@/src/components/features/survey-embed/SurveyContainer';
import { BRAND } from '@/src/styles/brand';
import { getPublicSurveys, getSurveyByToken, type SurveySummary } from '@/src/lib/api/surveys';
import { getPublicSurveyResponses } from '@/src/lib/api/responses';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import dynamic from 'next/dynamic';
import { Tabs, Tab } from '@mui/material';

const PivotTableV2 = dynamic(() => import('@/src/components/features/visualisation/pivotTableV2'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-xl h-[500px]">
      <CircularProgress />
    </div>
  ),
});

// This page is designed to be embedded in an iframe on external sites.
export default function SurveyPortalPage() {
  const [loading, setLoading] = useState(true);
  const [surveys, setSurveys] = useState<SurveySummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedToken, setSelectedToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [responses, setResponses] = useState<Record<string, unknown>[]>([]);
  const [isLoadingResponses, setIsLoadingResponses] = useState(false);
  const [chartableQuestions, setChartableQuestions] = useState<
    { id: string; title: string; type: string }[]
  >([]);
  const [isSurveyCompleted, setIsSurveyCompleted] = useState(false);

  // In a real scenario, we might want to restrict allowedOrigins via props or env,
  // but for a public portal, we generally allow embedding (or rely on X-Frame-Options/CSP header config in next.config.js).
  // For the inner SurveyContainer, we pass window.location.ancestorOrigins or similiar if needed,
  // but typically we'll just allow all or the specific parent.
  // For now, we pass '*' or empty to imply broad access, handled by the container logic.
  const allowedOrigins: string[] = [];

  useEffect(() => {
    getPublicSurveys()
      .then((data) => {
        setSurveys(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError('Failed to load available surveys.');
        setLoading(false);
      });
  }, []);

  const handleSelectSurvey = (token: string, id: number) => {
    setSelectedToken(token);
    setSelectedId(id);
    setActiveTab(0); // Reset to "Take Survey" by default
  };

  const selectedSurvey = surveys.find((s) => s.share_token === selectedToken);

  useEffect(() => {
    if (activeTab === 1 && selectedToken && selectedId && selectedSurvey) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoadingResponses(true);
      Promise.all([getSurveyByToken(selectedToken), getPublicSurveyResponses(selectedId)])
        .then(([surveyData, responsesData]) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const schema = surveyData.schema_json as any;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let elements: any[] = [];

          if (schema && Array.isArray(schema.questions)) {
            elements = schema.questions;
          } else if (schema && Array.isArray(schema.pages)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            schema.pages.forEach((p: any) => {
              if (Array.isArray(p.elements)) {
                elements = elements.concat(p.elements);
              }
            });
          }

          // Extract only graphable questions (choices, scales, etc)
          const validTypes = [
            'multi_select',
            'single_choice',
            'scale',
            'checkbox',
            'radiogroup',
            'rating',
            'dropdown',
            'boolean',
          ];
          const extractedChartable: { id: string; title: string; type: string }[] = [];

          elements.forEach((q) => {
            const qType = q.type || q.kind;
            if (validTypes.includes(qType)) {
              const qId = q.name || q.id;
              const qTitle = q.title || q.name || q.question || qId || 'Unknown Question';
              if (!extractedChartable.find((x) => x.title === qTitle)) {
                extractedChartable.push({ id: qId, title: qTitle, type: qType });
              }
            }
          });
          setChartableQuestions(extractedChartable);

          // Format data based on survey schema
          const formattedData = responsesData.map((r) => {
            const row: Record<string, unknown> = {};

            elements.forEach((q) => {
              // Extract the actual answer from the nested object if it's there
              const qId = q.name || q.id;
              let answer = r.responses[qId];

              // Handle SurveyJS complex answer objects (like "other" selections)
              if (answer && typeof answer === 'object' && !Array.isArray(answer)) {
                if ('otherText' in answer && answer.otherText) {
                  answer = answer.otherText;
                } else if ('value' in answer) {
                  answer = answer.value;
                } else {
                  // Fallback: stringify the object if we don't know how to extract the value
                  answer = JSON.stringify(answer);
                }
              }

              // Handle SurveyJS array answers (like checkboxes)
              if (Array.isArray(answer)) {
                answer = answer.join(', ');
              }

              const qTitle = q.title || q.name || q.question || qId || 'Unknown Question';
              // Always assign *something* to ensure the column exists, even if the user skipped the question
              row[qTitle] = answer !== undefined && answer !== null ? answer : 'N/A';
            });
            return row;
          });
          setResponses(formattedData);
        })
        .catch((err: unknown) => {
          console.error('Failed to load responses or survey schema:', err);
        })
        .finally(() => {
          setIsLoadingResponses(false);
        });
    }
  }, [activeTab, selectedToken, selectedId, selectedSurvey]);

  const handleBack = () => {
    setSelectedToken(null);
    setSelectedId(null);
    setActiveTab(0);
    setResponses([]);
    setChartableQuestions([]);
    setIsSurveyCompleted(false);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '300px',
          bgcolor: 'transparent',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2, bgcolor: 'transparent' }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        bgcolor: 'transparent',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header - Minimalist for embed */}
      {!selectedToken && (
        <Box sx={{ mb: 3, textAlign: 'center', pt: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.text }}>
            Available Surveys
          </Typography>
        </Box>
      )}

      {/* List View */}
      {!selectedToken ? (
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {surveys.length === 0 ? (
            <Alert severity="info">No surveys currently available.</Alert>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {surveys.map((survey) => (
                <Card
                  key={survey.form_id}
                  sx={{
                    borderRadius: 2,
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    '&:hover': {
                      borderColor: BRAND.green,
                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <CardActionArea
                    onClick={() => handleSelectSurvey(survey.share_token, survey.form_id)}
                    sx={{ p: 2 }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600, color: BRAND.text, mb: 0.5 }}
                    >
                      {survey.title}
                    </Typography>
                    {survey.description && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {survey.description}
                      </Typography>
                    )}
                  </CardActionArea>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      ) : (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Box
            sx={{
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={handleBack}
              size="small"
              sx={{ color: 'text.secondary', textTransform: 'none' }}
            >
              Back to list
            </Button>
            <Tabs
              value={activeTab}
              onChange={(_, newValue) => setActiveTab(newValue)}
              aria-label="survey portal tabs"
            >
              <Tab label="Survey" id="survey-tab-0" />
              <Tab
                label={!isSurveyCompleted ? '' : 'View Results'}
                id="survey-tab-1"
                disabled={!isSurveyCompleted}
              />
            </Tabs>
          </Box>

          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              bgcolor: 'white',
              borderRadius: 2,
              border: activeTab === 0 ? '1px solid #eee' : 'none',
              position: 'relative',
              overflow: 'auto',
            }}
          >
            {activeTab === 0 ? (
              <SurveyContainer
                surveyToken={String(selectedToken)}
                allowedOrigins={allowedOrigins}
                onSurveyCompleted={() => setIsSurveyCompleted(true)}
              />
            ) : (
              <Box sx={{ height: '100%', minHeight: '600px', p: 2, bgcolor: '#f9fafb' }}>
                {isLoadingResponses ? (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      height: '100%',
                    }}
                  >
                    <CircularProgress />
                  </Box>
                ) : responses.length === 0 ? (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    No responses have been submitted for this survey yet.
                  </Alert>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {/* Display Total Responses at the top */}
                    <Box sx={{ px: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: BRAND.text }}>
                        There {responses.length === 1 ? 'is' : 'are'} {responses.length} completed
                        response{responses.length === 1 ? '' : 's'}!
                      </Typography>
                    </Box>

                    {chartableQuestions.length === 0 ? (
                      <Alert severity="warning" sx={{ mt: 2 }}>
                        This survey does not have any multiple choice or scale questions to
                        visualize.
                      </Alert>
                    ) : (
                      chartableQuestions.map((cq) => (
                        <div
                          key={cq.title}
                          className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-4"
                        >
                          <Typography
                            variant="h6"
                            sx={{ mb: 2, fontWeight: 600, color: BRAND.text }}
                          >
                            {cq.title}
                          </Typography>
                          <div className="h-[400px] w-full">
                            <PivotTableV2
                              data={responses}
                              readOnly={true}
                              initialState={{
                                rendererName: 'Grouped Column Chart',
                                aggregatorName: 'Count',
                                rows: [cq.title], // Plot the question's answers on the axis
                              }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
}
