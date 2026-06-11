'use client';

import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, TextField, Stack, Alert, CircularProgress } from '@mui/material';
import { SurveyIframe } from './SurveyIframe';
import { SurveyMessage, SurveyContainerProps } from '@/src/types/survey-embed';
import { BRAND } from '@/src/styles/brand';

export function SurveyContainer({
  surveyToken,
  allowedOrigins,
  optInSubmitUrl = '/bff/sustainability/opt-ins',
  submitOptIn,
  iframeTitle,
  sandbox,
  allow,
  referrerPolicy,
  onSurveyCompleted,
}: SurveyContainerProps) {
  const [iframeHeight, setIframeHeight] = useState<number | string>('100%');
  const [isReady, setIsReady] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [responseId, setResponseId] = useState<string | null>(null);

  const [showOptInForm, setShowOptInForm] = useState(false);
  const [optInFinished, setOptInFinished] = useState(false);
  const [optInLoading, setOptInLoading] = useState(false);
  const [optInError, setOptInError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (allowedOrigins.length > 0 && !allowedOrigins.includes(event.origin)) return;
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;

      const data = event.data as SurveyMessage & { answers?: Record<string, unknown> };
      const isRelevant = surveyToken ? String(data.surveyToken) === String(surveyToken) : true;

      if (data.type === 'SURVEY_READY' && isRelevant) {
        setIsReady(true);
      } else if (data.type === 'SURVEY_HEIGHT' && isRelevant) {
        if (data.height) setIframeHeight(data.height + 50);
      } else if (data.type === 'SURVEY_COMPLETED' && isRelevant) {
        setResponseId(data.responseId);
        setIsCompleted(true);

        // Forward answers to parent/simulator so results panel updates immediately
        if (window.parent !== window) {
          window.parent.postMessage(
            {
              type: 'survey_submitted',
              answers: data.answers ?? {},
            },
            '*',
          );
        }
        window.dispatchEvent(
          new CustomEvent('simulator:survey_answered', { detail: data.answers ?? {} }),
        );

        if (onSurveyCompleted) onSurveyCompleted();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [surveyToken, allowedOrigins, onSurveyCompleted]);

  const handleOptInYes = () => setShowOptInForm(true);
  const handleOptInNo = () => setOptInFinished(true);

  const handleOptInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setOptInLoading(true);
    setOptInError(null);

    try {
      if (submitOptIn) {
        await submitOptIn({ surveyToken, responseId: responseId!, name, email });
      } else {
        const res = await fetch(optInSubmitUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ surveyToken, responseId, name, email }),
        });
        if (!res.ok) throw new Error('Failed to submit');
      }
      setOptInFinished(true);
    } catch {
      setOptInError('Something went wrong. Please try again.');
    } finally {
      setOptInLoading(false);
    }
  };

  // --- Render ---

  if (optInFinished) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '600px',
          width: '100%',
          p: 3,
        }}
      >
        <Box
          sx={{
            p: 10,
            maxWidth: 850,
            width: '100%',
            bgcolor: BRAND.surface,
            borderRadius: 4,
            border: `1px solid ${BRAND.border}`,
            boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
            textAlign: 'center',
          }}
        >
          <Typography
            variant="h3"
            sx={{ mb: 2, fontWeight: 800, color: BRAND.green, letterSpacing: '-0.02em' }}
          >
            Thank You!
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
            We appreciate your time and your commitment to sustainability.
          </Typography>
        </Box>
      </Box>
    );
  }

  if (isCompleted) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '600px',
          width: '100%',
          p: 3,
        }}
      >
        <Box
          sx={{
            p: { xs: 4, md: 8 },
            maxWidth: 850,
            width: '100%',
            bgcolor: BRAND.surface,
            borderRadius: 4,
            border: `1px solid ${BRAND.border}`,
            boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {!showOptInForm ? (
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 800, color: BRAND.green, letterSpacing: '-0.01em' }}
              >
                Survey Complete!
              </Typography>
              <Typography
                variant="h5"
                sx={{ mb: 5, fontWeight: 600, lineHeight: 1.4, color: 'text.primary' }}
              >
                Would you like to receive
                <br />
                additional sustainability-related materials?
              </Typography>
              <Stack direction="row" spacing={3} justifyContent="center">
                <Button
                  variant="outlined"
                  onClick={handleOptInNo}
                  sx={{
                    minWidth: 140,
                    height: 48,
                    borderRadius: 2.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    borderWidth: 2,
                    '&:hover': { borderWidth: 2 },
                  }}
                >
                  No, thanks
                </Button>
                <Button
                  variant="contained"
                  onClick={handleOptInYes}
                  sx={{
                    minWidth: 140,
                    height: 48,
                    borderRadius: 2.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    bgcolor: BRAND.green,
                    '&:hover': { bgcolor: BRAND.green, opacity: 0.9 },
                  }}
                >
                  Yes, please!
                </Button>
              </Stack>
            </Box>
          ) : (
            <form onSubmit={handleOptInSubmit}>
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h5" sx={{ mb: 1, fontWeight: 700, color: BRAND.green }}>
                  Stay Connected
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 400 }}>
                  Please provide your details to receive updates.
                </Typography>
              </Box>
              <Stack spacing={3}>
                <TextField
                  label="Full Name"
                  fullWidth
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  variant="outlined"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  variant="outlined"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
                {optInError && (
                  <Alert severity="error" sx={{ borderRadius: 2 }}>
                    {optInError}
                  </Alert>
                )}
                <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 2 }}>
                  <Button
                    variant="text"
                    onClick={() => setShowOptInForm(false)}
                    disabled={optInLoading}
                    sx={{ minWidth: 100, fontWeight: 600 }}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={optInLoading}
                    sx={{
                      minWidth: 180,
                      height: 48,
                      bgcolor: BRAND.green,
                      borderRadius: 2,
                      fontSize: '0.95rem',
                      fontWeight: 600,
                    }}
                  >
                    {optInLoading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      'Get Materials'
                    )}
                  </Button>
                </Stack>
              </Stack>
            </form>
          )}
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
      {!isReady && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: BRAND.bg,
          }}
        >
          <CircularProgress />
        </Box>
      )}
      <SurveyIframe
        iframeRef={iframeRef}
        src={`/surveys/respond/${surveyToken}`}
        height={iframeHeight}
        title={iframeTitle}
        sandbox={sandbox}
        allow={allow}
        referrerPolicy={referrerPolicy}
      />
    </Box>
  );
}
