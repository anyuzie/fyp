'use client';

import * as React from 'react';
import { Box, Button, IconButton, TextField, Typography, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import type {
  ChoiceItem,
  SurveyElement,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

type ChoiceLike = string | { value?: unknown; text?: unknown; isOther?: unknown };

type ChoicesElement = SurveyElement & {
  choices?: ChoiceItem[];
  otherPlaceholder?: string;
};

function toChoiceItem(c: ChoiceLike): ChoiceItem {
  if (typeof c === 'string') return c;

  const valueRaw = c.value;
  const textRaw = c.text;

  const value = typeof valueRaw === 'string' ? valueRaw : valueRaw == null ? '' : String(valueRaw);
  const text =
    typeof textRaw === 'string' ? textRaw : textRaw == null ? undefined : String(textRaw);
  const isOther = c.isOther === true;

  return {
    value,
    ...(text ? { text } : {}),
    ...(isOther ? { isOther: true } : {}),
  };
}

function toChoiceLabel(c: ChoiceLike): string {
  if (typeof c === 'string') return c;
  if (typeof c.text === 'string') return c.text;
  if (typeof c.value === 'string') return c.value;
  return String(c.text ?? c.value ?? '');
}

function isOtherChoice(c: ChoiceLike): boolean {
  return typeof c === 'object' && c !== null && c.isOther === true;
}

function isChoiceLike(value: unknown): value is ChoiceLike {
  return typeof value === 'string' || (typeof value === 'object' && value !== null);
}

function isChoiceObject(choice: ChoiceItem): choice is Exclude<ChoiceItem, string> {
  return typeof choice === 'object' && choice !== null;
}

export function ChoicesEdit({ element, onPatch }: QuestionTypeProps) {
  const typedElement = element as ChoicesElement;

  const raw = Array.isArray(typedElement.choices) ? typedElement.choices : [];

  const choicesLike: ChoiceLike[] = raw.filter(isChoiceLike);
  const choices: ChoiceItem[] = choicesLike.map(toChoiceItem);

  const otherIdx = choicesLike.findIndex(isOtherChoice);
  const hasOther = otherIdx !== -1;

  const optionInputsRef = React.useRef<Array<HTMLInputElement | null>>([]);

  const focusOption = (displayIdx: number) => {
    requestAnimationFrame(() => {
      optionInputsRef.current[displayIdx]?.focus();
      optionInputsRef.current[displayIdx]?.select();
    });
  };

  const nonOtherIndices = choicesLike
    .map((choice, idx) => ({ choice, idx }))
    .filter(({ choice }) => !isOtherChoice(choice))
    .map(({ idx }) => idx);

  const setChoiceAt = (idx: number, value: string) => {
    const next = [...choices];

    if (isChoiceObject(next[idx]) && next[idx].isOther) return;

    next[idx] = { value, text: value };
    onPatch({ choices: next });
  };

  const addChoice = (focusNew = false) => {
    const nonOtherChoices = choices.filter((choice) => !(isChoiceObject(choice) && choice.isOther));
    const label = `Option ${nonOtherChoices.length + 1}`;

    const next: ChoiceItem[] = [...nonOtherChoices, { value: label, text: label }];

    if (hasOther) {
      const otherChoice = choices[otherIdx];
      if (otherChoice !== undefined) next.push(otherChoice);
    }

    onPatch({ choices: next });

    if (focusNew) {
      const newDisplayIdx = nonOtherChoices.length;
      focusOption(newDisplayIdx);
    }
  };

  const removeChoiceAt = (idx: number) => {
    const next = choices.filter((_, i) => i !== idx);
    onPatch({ choices: next });
  };

  const addOther = () => {
    if (hasOther) return;

    const next: ChoiceItem[] = [...choices, { value: 'other', text: 'Other', isOther: true }];

    onPatch({
      choices: next,
      otherPlaceholder: 'Please specify',
    });
  };

  const removeOther = () => {
    const next = choices.filter((choice) => !(isChoiceObject(choice) && choice.isOther));
    onPatch({ choices: next });
  };

  const otherPlaceholder =
    typeof typedElement.otherPlaceholder === 'string'
      ? typedElement.otherPlaceholder
      : 'Please specify';

  const setOtherPlaceholder = (value: string) => {
    onPatch({ otherPlaceholder: value });
  };

  return (
    <Box>
      <Typography sx={{ color: 'GrayText', fontSize: 14, fontWeight: 400, mb: 1, mx: 1 }}>
        Choices
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {choicesLike.map((choice, idx) => {
          const isOther = isOtherChoice(choice);

          return (
            <Box
              key={`${element.name}_choice_${idx}`}
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 1,
                alignItems: 'center',
              }}
            >
              {isOther ? (
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    value="Other: "
                    disabled
                    sx={{ width: 140, '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
                  />
                  <TextField
                    value={otherPlaceholder}
                    onChange={(e) => setOtherPlaceholder(e.target.value)}
                    placeholder="Other placeholder"
                    fullWidth
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
                  />
                </Box>
              ) : (
                <TextField
                  value={toChoiceLabel(choice)}
                  onChange={(e) => setChoiceAt(idx, e.target.value)}
                  fullWidth
                  inputRef={(node) => {
                    const displayIdx = nonOtherIndices.indexOf(idx);
                    if (displayIdx !== -1) {
                      optionInputsRef.current[displayIdx] = node;
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    e.preventDefault();

                    const displayIdx = nonOtherIndices.indexOf(idx);
                    if (displayIdx === -1) return;

                    const isLastDisplayed = displayIdx === nonOtherIndices.length - 1;

                    if (!isLastDisplayed) {
                      focusOption(displayIdx + 1);
                    } else {
                      addChoice(true);
                    }
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
                />
              )}

              <Tooltip title={isOther ? 'Remove Other' : 'Delete option'} arrow>
                <IconButton
                  onClick={() => (isOther ? removeOther() : removeChoiceAt(idx))}
                  aria-label={isOther ? 'Remove Other option' : `Delete option ${idx + 1}`}
                  sx={{ borderRadius: 2 }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <Button
          startIcon={<AddIcon />}
          onClick={() => addChoice(true)}
          sx={{ textTransform: 'none' }}
        >
          Add choice
        </Button>

        {!hasOther && (
          <Button onClick={addOther} sx={{ textTransform: 'none' }}>
            Add “Other”
          </Button>
        )}
      </Box>
    </Box>
  );
}
