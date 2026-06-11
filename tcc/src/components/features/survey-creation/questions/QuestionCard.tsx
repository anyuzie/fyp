'use client';

import * as React from 'react';
import {
  Box,
  Card,
  CardContent,
  Checkbox,
  ClickAwayListener,
  FormControlLabel,
  Typography,
} from '@mui/material';
import { keyframes } from '@mui/material/styles';

import { BRAND } from '@/src/styles/brand';
import { QuestionTypeRenderer } from '@/src/components/features/survey-creation/questions/QuestionTypeRenderer';
import { QuestionHeader } from '@/src/components/features/survey-creation/questions/QuestionHeader';
import { QuestionSettingsBar } from '@/src/components/features/survey-creation/questions/QuestionSettingsBar';
import { QuestionLogic } from '@/src/components/features/survey-creation/questions/QuestionLogic';
import type {
  QuestionKind,
  QuestionRailKind,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/questionPalette';
import type {
  SurveyElement,
  SurveyJson,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

type Props = {
  index: number;
  pageName: string;
  element: SurveyElement;
  surveyJson?: SurveyJson;
  titleError?: string;
  startInEdit?: boolean;
  onStartInEditConsumed?: () => void;
  onPatch: (elementName: string, patch: Partial<SurveyElement>) => void;
  onRemove: (elementName: string) => void;
  onChangeKind: (elementName: string, nextKind: QuestionKind) => void;
};

const isRailKind = (k: string): k is QuestionRailKind =>
  k === 'short_text' ||
  k === 'long_text' ||
  k === 'multi_select' ||
  k === 'single_choice' ||
  k === 'number' ||
  k === 'scale' ||
  k === 'date' ||
  k === 'matrix' ||
  k === 'card';

const modeSwapIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.995);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

export function QuestionCard({
  index,
  pageName,
  element,
  surveyJson,
  titleError,
  startInEdit,
  onStartInEditConsumed,
  onPatch,
  onRemove,
  onChangeKind,
}: Props) {
  const elementName = element?.name;
  const [mode, setMode] = React.useState<'edit' | 'preview'>('preview');
  const [railOpen, setRailOpen] = React.useState(false);
  const [editModeError, setEditModeError] = React.useState<string | undefined>(undefined);
  const [logicInteracting, setLogicInteracting] = React.useState(false);

  const kind: QuestionKind = (element.kind ?? 'short_text') as QuestionKind;
  const railValue: QuestionRailKind = isRailKind(kind) ? kind : 'short_text';
  const isPreview = mode === 'preview';
  const showRequiredToggle = kind !== 'card';
  const showQuestionLogic = !(pageName === surveyJson?.pages?.[0]?.name && index === 0);
  const showEditMetaCard = !isPreview && (showRequiredToggle || showQuestionLogic);
  const activeTitleError = editModeError ?? titleError;

  const getExitValidationError = React.useCallback((): string | undefined => {
    const safeTitle = (element.title ?? '').trim();
    const safeDescription = (element.description ?? '').trim();

    if (kind === 'card') {
      if (!safeTitle && !safeDescription) {
        return 'Card requires at least a title or a description.';
      }
      return undefined;
    }

    if (!safeTitle) return 'Question title is required.';
    return undefined;
  }, [element.description, element.title, kind]);

  const tryExitEditMode = React.useCallback(() => {
    if (mode === 'preview') return;
    if (logicInteracting) return;
    const error = getExitValidationError();
    if (error) {
      setEditModeError(error);
      return;
    }
    setEditModeError(undefined);
    setMode('preview');
  }, [getExitValidationError, logicInteracting, mode]);

  React.useEffect(() => {
    setRailOpen(!isPreview);
  }, [isPreview]);

  React.useEffect(() => {
    if (!startInEdit) return;
    setEditModeError(undefined);
    setMode('edit');
    onStartInEditConsumed?.();
  }, [startInEdit, onStartInEditConsumed]);

  if (!elementName) return null;

  return (
    <ClickAwayListener onClickAway={tryExitEditMode}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {/* Rail / Settings Bar */}
        <Box
          sx={{
            overflow: 'hidden',
            maxHeight: isPreview ? 0 : 52,
            opacity: isPreview ? 0 : 1,
            transform: isPreview ? 'translateY(-6px)' : 'translateY(0)',
            mb: isPreview ? 0 : 1,
            transition:
              'max-height 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, transform 280ms ease, margin-bottom 280ms ease',
          }}
        >
          <QuestionSettingsBar
            value={railValue}
            onChange={(nextRailKind) => onChangeKind(elementName, nextRailKind)}
            open={railOpen}
            onOpenChange={setRailOpen}
            onDelete={() => onRemove(elementName)}
          />
        </Box>

        {/* Optional Meta/Settings Card (Required, Logic) */}
        {showEditMetaCard && (
          <Card
            elevation={0}
            sx={{
              mb: 1,
              border: `1px solid ${BRAND.border}`,
              borderRadius: 3,
              animation: `${modeSwapIn} 300ms ease`,
            }}
          >
            <CardContent sx={{ p: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  gap: 2,
                  width: '100%',
                }}
              >
                {showRequiredToggle && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={!!element.isRequired}
                        onChange={(e) => onPatch(elementName, { isRequired: e.target.checked })}
                        sx={{ color: BRAND.border, '&.Mui-checked': { color: BRAND.green } }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>
                        Required
                      </Typography>
                    }
                    sx={{ m: 0 }}
                  />
                )}

                {showQuestionLogic && (
                  <QuestionLogic
                    element={element}
                    surveyJson={surveyJson}
                    onPatch={(patch) => onPatch(elementName, patch)}
                    onInteractionChange={setLogicInteracting}
                  />
                )}
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Main Question Card */}
        <Card
          elevation={0}
          onDoubleClick={() => setMode('edit')}
          sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box
              key={mode}
              sx={{
                animation: `${modeSwapIn} 420ms cubic-bezier(0.22, 1, 0.36, 1)`,
                transformOrigin: 'top center',
              }}
            >
              <QuestionHeader
                mode={mode}
                index={index}
                title={element.title ?? ''}
                description={element.description ?? ''}
                isRequired={!!element.isRequired}
                imageUrl={element.imageUrl as string | undefined}
                titleError={activeTitleError}
                onTitleChange={(v) => {
                  onPatch(elementName, { title: v });
                  if (editModeError) {
                    const nextError =
                      kind === 'card'
                        ? !(v ?? '').trim() && !(element.description ?? '').trim()
                          ? 'Card requires at least a title or a description.'
                          : undefined
                        : !(v ?? '').trim()
                          ? 'Question title is required.'
                          : undefined;
                    setEditModeError(nextError);
                  }
                }}
                onDescriptionChange={(v) => {
                  onPatch(elementName, { description: v });
                  if (editModeError && kind === 'card') {
                    const nextError =
                      !(element.title ?? '').trim() && !(v ?? '').trim()
                        ? 'Card requires at least a title or a description.'
                        : undefined;
                    setEditModeError(nextError);
                  }
                }}
                onImageChange={(url) => onPatch(elementName, { imageUrl: url })}
                onExitEdit={tryExitEditMode}
              />

              <Box sx={{ mt: 2 }}>
                <QuestionTypeRenderer
                  kind={kind}
                  mode={mode}
                  element={element}
                  onPatch={(patch) => onPatch(elementName, patch)}
                />
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </ClickAwayListener>
  );
}
