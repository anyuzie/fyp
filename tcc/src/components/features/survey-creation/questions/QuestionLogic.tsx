'use client';

import * as React from 'react';
import {
  Box,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Select,
  Typography,
  Collapse,
} from '@mui/material';

import { BRAND } from '@/src/styles/brand';
import type {
  SurveyElement,
  SurveyJson,
  SurveyPage,
} from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';

type Props = {
  element: SurveyElement | SurveyPage;
  surveyJson?: SurveyJson;
  isSection?: boolean;
  onPatch: (patch: Partial<SurveyElement | SurveyPage>) => void;
  onInteractionChange?: (isInteracting: boolean) => void;
};

// Simple parser for standard SurveyJS visibleIf: "{questionName} = 'Value'" or "{questionName} anyof ['Value 1', 'Value 2']"
function parseVisibleIf(visibleIf?: string) {
  if (!visibleIf) return { enabled: false, targetName: '', value: [] as string[] };

  const anyOfMatch = visibleIf.match(/^\{([^}]+)\}\s*anyof\s*\[(.*)\]$/);
  if (anyOfMatch) {
    const valsPart = anyOfMatch[2];
    const valueArray = valsPart.match(/'([^']+)'/g)?.map((s) => s.slice(1, -1)) || [];
    return { enabled: true, targetName: anyOfMatch[1], value: valueArray };
  }

  // Very simple parsing for "{name} = 'val'"
  const match = visibleIf.match(/^\{([^}]+)\}\s*=\s*'([^']+)'$/);
  if (match) {
    return { enabled: true, targetName: match[1], value: [match[2]] };
  }
  return { enabled: true, targetName: '', value: [] as string[] }; // Fallback
}

function buildVisibleIf(targetName: string, values: string[]) {
  if (!targetName || !values || values.length === 0) return undefined;
  if (values.length === 1) {
    return `{${targetName}} = '${values[0]}'`;
  }
  const valString = values.map((v) => `'${v}'`).join(', ');
  return `{${targetName}} anyof [${valString}]`;
}

export function QuestionLogic({
  element,
  surveyJson,
  isSection,
  onPatch,
  onInteractionChange,
}: Props) {
  const { enabled, targetName, value } = parseVisibleIf(element.visibleIf as string);
  const [targetMenuOpen, setTargetMenuOpen] = React.useState(false);
  const [valueMenuOpen, setValueMenuOpen] = React.useState(false);

  // Gather available questions (all questions BEFORE this one, or BEFORE this section)
  const availableQuestions = React.useMemo(() => {
    if (!surveyJson?.pages) return [];
    const qs: Array<{ name: string; title: string; choices?: unknown[] }> = [];
    let foundSelf = false;

    for (const page of surveyJson.pages) {
      if (isSection && page.name === element.name) {
        foundSelf = true;
        break;
      }

      if (!page.elements) continue;
      for (const el of page.elements) {
        if (!isSection && el.name === element.name) {
          foundSelf = true;
          break; // Stop taking questions after/including itself
        }
        // Only allow logic based on questions that have choices for simplicity
        if (el.kind === 'single_choice' || el.kind === 'multi_select') {
          qs.push({
            name: el.name,
            title: el.title || 'Untitled question',
            choices: el.choices,
          });
        }
      }
      if (foundSelf) break;
    }
    return qs;
  }, [surveyJson, element.name, isSection]);

  const handleToggle = (checked: boolean) => {
    if (!checked) {
      onPatch({ visibleIf: undefined });
    } else {
      // Pick first available question and its first choice as default
      const firstQ = availableQuestions[0];
      if (firstQ && Array.isArray(firstQ.choices) && firstQ.choices.length > 0) {
        const firstChoice =
          typeof firstQ.choices[0] === 'string'
            ? firstQ.choices[0]
            : (firstQ.choices[0] as { value?: string })?.value || '';
        onPatch({ visibleIf: buildVisibleIf(firstQ.name, [firstChoice]) });
      } else {
        onPatch({ visibleIf: "{some_question} = 'value'" }); // dummy fallback
      }
    }
  };

  const handleTargetChange = (newTargetName: string) => {
    const q = availableQuestions.find((q) => q.name === newTargetName);
    let newVal = '';
    if (q && Array.isArray(q.choices) && q.choices.length > 0) {
      newVal =
        typeof q.choices[0] === 'string'
          ? q.choices[0]
          : (q.choices[0] as { value?: string })?.value || '';
    }
    onPatch({ visibleIf: buildVisibleIf(newTargetName, newVal ? [newVal] : []) });
  };

  const handleValueChange = (newVals: string[] | string) => {
    const valArray = Array.isArray(newVals) ? newVals : [newVals];
    onPatch({ visibleIf: buildVisibleIf(targetName, valArray) });
  };

  const selectedQuestion = availableQuestions.find((q) => q.name === targetName);
  const isInteracting = targetMenuOpen || valueMenuOpen;

  React.useEffect(() => {
    onInteractionChange?.(isInteracting);
  }, [isInteracting, onInteractionChange]);

  return (
    <Box>
      <FormControlLabel
        control={
          <Checkbox
            size="small"
            checked={enabled}
            onChange={(e) => handleToggle(e.target.checked)}
            sx={{ color: BRAND.border, '&.Mui-checked': { color: BRAND.green } }}
          />
        }
        label={
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>
            {isSection ? 'Conditional Section' : 'Conditional Question'}
          </Typography>
        }
        sx={{ m: 0 }}
      />

      <Collapse in={enabled}>
        <Box
          sx={{
            gap: 2,
            mt: 1,
            pt: 1,
            px: 2,
            bgcolor: 'rgba(0,0,0,0.02)',
            borderRadius: 2,
            border: `1px solid ${BRAND.border}`,
            width: '100%',
            maxWidth: '100%',
          }}
        >
          <Typography sx={{ py: 1, fontSize: 14, fontWeight: 500 }}>
            Show this question if
          </Typography>

          <Select
            fullWidth
            size="small"
            value={targetName || ''}
            onChange={(e) => handleTargetChange(e.target.value)}
            onOpen={() => setTargetMenuOpen(true)}
            onClose={() => setTargetMenuOpen(false)}
            displayEmpty
            sx={{ minWidth: 200, bgcolor: 'background.paper' }}
          >
            <MenuItem value="" disabled>
              Select a question
            </MenuItem>
            {availableQuestions.map((q) => (
              <MenuItem key={q.name} value={q.name}>
                {q.title}
              </MenuItem>
            ))}
          </Select>

          <Typography sx={{ py: 1, fontSize: 14, fontWeight: 500 }}>is</Typography>

          <Select
            fullWidth
            size="small"
            multiple
            value={value || []}
            onChange={(e) => handleValueChange(e.target.value as string[])}
            onOpen={() => setValueMenuOpen(true)}
            onClose={() => setValueMenuOpen(false)}
            displayEmpty
            disabled={!selectedQuestion}
            sx={{ mb: 2, minWidth: 200, bgcolor: 'background.paper' }}
            renderValue={(selected) => {
              const arr = selected as string[];
              if (arr.length === 0) {
                return <em>Select options</em>;
              }
              // Map values to display labels if possible
              const labels = arr.map((val) => {
                const choice = selectedQuestion?.choices?.find((c: unknown) => {
                  if (typeof c === 'string') return c === val;
                  return (c as { value: string }).value === val;
                });
                if (!choice) return val;
                return typeof choice === 'string'
                  ? choice
                  : (choice as { text?: string; value: string }).text ||
                      (choice as { value: string }).value;
              });
              return labels.join(', ');
            }}
          >
            {selectedQuestion?.choices?.map((choice: unknown, i: number) => {
              const val = typeof choice === 'string' ? choice : (choice as { value: string }).value;
              const text =
                typeof choice === 'string'
                  ? choice
                  : (choice as { text?: string; value: string }).text ||
                    (choice as { value: string }).value;
              return (
                <MenuItem key={i} value={val}>
                  <Checkbox checked={(value || []).indexOf(val) > -1} sx={{ p: 0.5, mr: 1 }} />
                  {text}
                </MenuItem>
              );
            })}
          </Select>
        </Box>
      </Collapse>
    </Box>
  );
}
