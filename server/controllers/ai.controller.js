// ---------------------------------------------------------------------------
// Model config
// ---------------------------------------------------------------------------
//
// Step 1 — ANALYST:  Gemini 2.0 Flash Lite  (free tier: 30 RPM)
// Step 2 — FORMATTER: Gemini 2.0 Flash Lite (free tier: 30 RPM)
// ---------------------------------------------------------------------------

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const ANALYST_MODEL = 'gemma-3-1b-it';
const FORMATTER_MODEL = 'gemini-3.1-flash-lite-preview';

const AGGREGATORS = [
  'Count',
  'Count Unique Values',
  'List Unique Values',
  'Sum',
  'Integer Sum',
  'Average',
  'Median',
  'Sample Variance',
  'Sample Standard Deviation',
  'Minimum',
  'Maximum',
  'First',
  'Last',
  'Sum over Sum',
  '80% Upper Bound',
  '80% Lower Bound',
  'Sum as Fraction of Total',
  'Sum as Fraction of Rows',
  'Sum as Fraction of Columns',
  'Count as Fraction of Total',
  'Count as Fraction of Rows',
  'Count as Fraction of Columns',
];

// These must match the keys used in pivotTableV2Impl.tsx
const RENDERERS = [
  'Vertical Stacked Bar', // stacked columns — composition within groups
  'Grouped Column Chart', // grouped columns — side-by-side count comparison
  'Horizontal Stacked Bar', // horizontal stacked — better for long response labels
  'Grouped Bar Chart', // horizontal grouped — many groups, long labels
  '__proportional_pies__', // ★ proportional pies — one pie per Q1 answer, size = respondent share, slices = Q2 breakdown; BEST for showing correlation between two questions
  'Area Chart', // stacked area — cumulative trends across ordered categories
  'Line Chart', // line — trends across rating scales or ordered responses
];

// ---------------------------------------------------------------------------
// API key cycling
// ---------------------------------------------------------------------------

const getApiKeys = () =>
  [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4,
    process.env.GEMINI_API_KEY_5,
    process.env.GEMINI_API_KEY_6,
    process.env.GEMINI_API_KEY_7,
    process.env.GEMINI_API_KEY_8,
    process.env.GEMINI_API_KEY_9,
    process.env.GEMINI_API_KEY_10,
  ].filter(Boolean);

const KEY_ERROR_CODES = [401, 403, 429];

const callModel = async ({ model, system, userMessage, maxTokens = 1500, jsonMode = false }) => {
  const keys = getApiKeys();
  if (keys.length === 0)
    throw new Error('No Gemini API keys configured. Set GEMINI_API_KEY_1 in your .env');

  let lastError;

  for (let i = 0; i < keys.length; i++) {
    const body = {
      ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature: 0.4,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
      },
    };

    const res = await fetch(`${GEMINI_BASE}/${model}:generateContent?key=${keys[i]}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json();
      const message = err?.error?.message ?? 'Gemini API error';
      if (KEY_ERROR_CODES.includes(res.status)) {
        console.warn(
          `Key ${i + 1} failed for ${model} (${res.status}: ${message}), trying next...`,
        );
        lastError = new Error(message);
        continue;
      }
      throw new Error(message);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error(`Empty response from ${model}`);
    return text;
  }

  throw new Error(`All API keys failed for ${model}. Last error: ${lastError?.message}`);
};

// ---------------------------------------------------------------------------
// Step 1 — ANALYST (Gemma 3 27B)
// ---------------------------------------------------------------------------

const CHART_TYPE_GUIDE = `
Available chart renderers and when to use each:
- "Vertical Stacked Bar": shows how sub-groups compose each category bar. Good for composition.
- "Grouped Column Chart": side-by-side bars per group. Good for direct count comparison.
- "Horizontal Stacked Bar": same as Vertical Stacked Bar but horizontal — better when response text is long.
- "Grouped Bar Chart": same as Grouped Column Chart but horizontal — better for many groups with long labels.
- "__proportional_pies__": ★ BEST for correlation. One pie per primary-field answer; pie size = share of total respondents; slices = secondary-field breakdown. Use this when Cramér's V >= 0.2.
- "Area Chart": stacked filled areas — good for cumulative trends across ordered responses or rating scales.
- "Line Chart": connected points — good for trends across ordered/scale questions.
`.trim();

const ANALYST_SYSTEM = `
You are a senior data analyst specialising in survey data. You will be given:
- A list of survey field names
- A sample of response data
- Pairwise Cramér's V correlation scores between every pair of fields (pre-computed from the full dataset)

Cramér's V ranges 0–1: 0–0.1 = very weak, 0.1–0.2 = weak, 0.2–0.4 = moderate, 0.4–0.6 = strong, 0.6+ = very strong.

Your job:
1. Use the Cramér's V scores to identify the 3 most insightful field pairs (highest correlation).
2. Produce exactly 3 pivot table suggestions in plain English, each cross-examining one of those top pairs.
3. For each suggestion choose the single best chart type from the guide below.

${CHART_TYPE_GUIDE}

For each suggestion write:
- A short title
- Which field to use as rows (primary axis)
- Which field to use as columns (compare by / colour groups)
- Which field to aggregate (if any)
- What aggregation makes sense (usually Count)
- Which chart renderer to use (name it exactly)
- The Cramér's V score for this pair
- A one-sentence rationale explaining the insight it reveals

Be specific — use field names exactly as given.
Do NOT output JSON. Write in clear plain English only.
`.trim();

const runAnalyst = async ({ fieldLabels, responseSample, correlations }) => {
  const corrBlock =
    correlations && correlations.length > 0
      ? `\nPairwise Cramér's V correlation (pre-computed from full dataset, sorted strongest first):\n${correlations.map((c) => `  ${c.field1} × ${c.field2}: V=${c.v} (${c.strength})`).join('\n')}`
      : '';

  const userMessage = `
${ANALYST_SYSTEM}

Fields available: ${JSON.stringify(fieldLabels)}
${corrBlock}

Sample responses (first 20):
${JSON.stringify(responseSample.slice(0, 20), null, 2)}

Produce 3 pivot table suggestions following the instructions above, prioritising the highest-correlation field pairs.
`.trim();

  return callModel({
    model: ANALYST_MODEL,
    system: null,
    userMessage,
    maxTokens: 1200,
    jsonMode: false,
  });
};

// ---------------------------------------------------------------------------
// Step 2 — FORMATTER for suggestions (Gemini 3.1 Flash Lite Preview)
// ---------------------------------------------------------------------------

const buildFormatterSystem = (fieldLabels) =>
  `
You are a JSON formatter. Convert the pivot table suggestions you receive into a JSON array.
Return ONLY a valid JSON array — no markdown, no explanation.

Rules:
- Use field names EXACTLY from this list: ${JSON.stringify(fieldLabels)}
- If a field name in the suggestion does not match the list exactly, pick the closest match from the list.
- "rows" and "cols" must each be arrays of field name strings (can be empty []).
- "vals" must be an array containing the field to aggregate on, or [] if aggregation is Count.
- "aggregatorName" must be exactly one of: ${JSON.stringify(AGGREGATORS)}
- "rendererName" must be exactly one of: ${JSON.stringify(RENDERERS)}

Output shape (array of 3 objects):
[
  {
    "title": string,
    "rationale": string,
    "rows": string[],
    "cols": string[],
    "vals": string[],
    "aggregatorName": string,
    "rendererName": string
  }
]
`.trim();

const runFormatter = async ({ analystOutput, fieldLabels }) => {
  const text = await callModel({
    model: FORMATTER_MODEL,
    system: buildFormatterSystem(fieldLabels),
    userMessage: `Convert these suggestions to JSON:\n\n${analystOutput}`,
    maxTokens: 1500,
    jsonMode: true,
  });

  const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());
  return Array.isArray(parsed) ? parsed : (parsed.suggestions ?? []);
};

// ---------------------------------------------------------------------------
// Step 2b — FORMATTER for prompt/refinement (Gemini 3.1 Flash Lite Preview)
//
// NEW: accepts currentPivotState so the AI updates rather than rebuilds.
// ---------------------------------------------------------------------------

const buildPromptFormatterSystem = (fieldLabels, currentPivotState) =>
  `
You are a pivot table configuration assistant.
Return ONLY a valid JSON object — no markdown, no explanation.

Available field names (use EXACTLY as listed):
${JSON.stringify(fieldLabels)}

${
  currentPivotState
    ? `Current pivot table configuration (UPDATE this — carry over all unchanged fields, do not rebuild from scratch unless the user explicitly asks):
${JSON.stringify(currentPivotState, null, 2)}`
    : 'There is no existing configuration. Build a fresh one.'
}

Rules:
- Use field names EXACTLY from the available list above.
- If the description refers to a field not in the list, pick the closest match.
- "rows" and "cols": arrays of field name strings (can be empty []).
- "vals": array with the field to aggregate on, or [] when aggregatorName is "Count".
- "aggregatorName" must be exactly one of: ${JSON.stringify(AGGREGATORS)}
- "rendererName" must be exactly one of: ${JSON.stringify(RENDERERS)}
- For refinements (e.g. "add X to rows", "change chart to bar") — merge the change into the current config, keeping everything else the same.

Output shape:
{
  "title": string,
  "rationale": string,
  "rows": string[],
  "cols": string[],
  "vals": string[],
  "aggregatorName": string,
  "rendererName": string
}
`.trim();

const runPromptFormatter = async ({ description, fieldLabels, currentPivotState = null }) => {
  const text = await callModel({
    model: FORMATTER_MODEL,
    system: buildPromptFormatterSystem(fieldLabels, currentPivotState),
    userMessage: `Convert this description into a pivot config JSON object:\n\n${description}`,
    maxTokens: 800,
    jsonMode: true,
  });

  return JSON.parse(text.replace(/```json|```/g, '').trim());
};

// ---------------------------------------------------------------------------
// 1. GET SUGGESTIONS  POST /api/ai/suggestions
//    Body: { fieldLabels: string[], responseSample?: object[] }
//    Returns: PivotSuggestion[]
// ---------------------------------------------------------------------------

export const getSuggestions = async (req, res) => {
  const { fieldLabels, responseSample = [], correlations = [] } = req.body;

  if (!fieldLabels || !Array.isArray(fieldLabels) || fieldLabels.length === 0) {
    return res.status(400).json({ error: 'fieldLabels array is required' });
  }

  try {
    console.log('[AI] Step 1 — analyst (Gemma 3 27B) generating suggestions...');
    console.log(
      '[AI] Correlations provided:',
      correlations.length,
      'pairs. Top pair:',
      correlations[0] ?? 'none',
    );
    const analystOutput = await runAnalyst({ fieldLabels, responseSample, correlations });
    console.log('[AI] Step 1 complete. Analyst Output:', analystOutput.substring(0, 100) + '...');

    console.log('[AI] Step 2 — formatter (Gemini 3.1 Flash Lite) converting to JSON...');
    const suggestions = await runFormatter({ analystOutput, fieldLabels });
    console.log('[AI] Step 2 complete. Returning', suggestions.length, 'suggestions.');

    res.status(200).json(suggestions);
  } catch (error) {
    console.error('getSuggestions COMPLETE error:', error);
    res.status(500).json({ error: `Failed to generate suggestions: ${error.message}` });
  }
};

// ---------------------------------------------------------------------------
// 2. GET CONFIG FROM PROMPT  POST /api/ai/prompt
//    Body: { fieldLabels: string[], prompt: string, currentPivotState?: object }
//    Returns: PivotSuggestion
//
//    NEW: currentPivotState is forwarded to the formatter so the AI can
//    refine the existing chart instead of rebuilding from scratch.
// ---------------------------------------------------------------------------

export const getConfigFromPrompt = async (req, res) => {
  const { fieldLabels, messages, currentPivotState = null } = req.body;

  if (!fieldLabels || !Array.isArray(fieldLabels) || fieldLabels.length === 0) {
    return res.status(400).json({ error: 'fieldLabels array is required' });
  }
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  // The last user message is the active prompt; prior messages give context
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  if (!lastUserMessage) {
    return res.status(400).json({ error: 'No user message found in messages' });
  }

  // Build a context-aware description by prepending conversation history
  const historyContext =
    messages.length > 1
      ? messages
          .slice(0, -1) // everything except the last message
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
          .join('\n') + '\n\n'
      : '';

  const description = `${historyContext}User: ${lastUserMessage.content}`;

  try {
    console.log(
      `[AI] Prompt mode — ${messages.length} message(s), currentState: ${currentPivotState ? 'yes (refining)' : 'no (fresh)'}`,
    );
    const result = await runPromptFormatter({ description, fieldLabels, currentPivotState });
    console.log('[AI] Prompt mode complete.');

    res.status(200).json(result);
  } catch (error) {
    console.error('getConfigFromPrompt error:', error.message);
    res.status(500).json({ error: 'Failed to generate config from prompt' });
  }
};
