// controllers/seed.controller.js
import SurveyModel from '../models/survey.model.js';
import pool from '../config/postgres.js';

/**
 * Extract all questions from a survey's schema_json.
 * Handles both the SurveyJS pages format and the legacy questions format.
 */
function extractQuestions(schemaJson) {
  const questions = [];
  if (!schemaJson) return questions;

  // SurveyJS format: { pages: [{ elements: [...] }] }
  if (Array.isArray(schemaJson.pages)) {
    for (const page of schemaJson.pages) {
      if (Array.isArray(page.elements)) {
        for (const el of page.elements) {
          questions.push({
            name: el.name,
            label: el.title || el.name,
            kind: el.kind || el.type || 'short_text',
            choices: Array.isArray(el.choices) ? el.choices : [],
          });
        }
      }
    }
  }

  // Legacy format: { questions: [{ id, type, question }] }
  if (Array.isArray(schemaJson.questions)) {
    for (const q of schemaJson.questions) {
      questions.push({
        name: q.id,
        label: q.question || q.id,
        kind: q.type || 'short_text',
        choices: Array.isArray(q.options) ? q.options : [],
      });
    }
  }

  return questions;
}

/**
 * Validate and coerce a raw CSV string value for a given question kind.
 * Returns { value, error } where error is null on success.
 */
function coerceValue(raw, kind) {
  if (raw === null || raw === undefined || raw === '') {
    return { value: '', error: null };
  }

  if (kind === 'number') {
    const num = Number(raw);
    if (isNaN(num)) {
      return { value: null, error: `Expected a number but got "${raw}"` };
    }
    return { value: num, error: null };
  }

  if (kind === 'scale') {
    // Accept numeric strings (from direct rating inputs) or text labels
    // (from CSV exports that store the label description instead of the index)
    const num = Number(raw);
    return { value: isNaN(num) ? raw : num, error: null };
  }

  if (kind === 'date') {
    const parsed = Date.parse(raw);
    if (isNaN(parsed)) {
      return { value: null, error: `Expected a date but got "${raw}"` };
    }
    return { value: raw, error: null };
  }

  return { value: raw, error: null };
}

/**
 * RFC-4180 CSV parser that handles quoted fields spanning multiple lines.
 * Returns { headers, rows } where rows is an array of Record<string, string>.
 */
function parseCsvText(text) {
  if (!text || !text.trim()) return { headers: [], rows: [] };

  const detectDelimiter = (src) => {
    const candidates = [',', '\t', ';', '|'];
    const counts = { ',': 0, '\t': 0, ';': 0, '|': 0 };
    let inQ = false;
    for (const ch of src) {
      if (ch === '"') {
        inQ = !inQ;
        continue;
      }
      if (!inQ && (ch === '\n' || ch === '\r')) break;
      if (!inQ && candidates.includes(ch)) counts[ch]++;
    }
    return candidates.reduce((best, c) => (counts[c] > counts[best] ? c : best), ',');
  };

  const delimiter = detectDelimiter(text);
  const records = [];
  let fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      fields.push(current);
      current = '';
    } else if ((ch === '\n' || (ch === '\r' && text[i + 1] === '\n')) && !inQuotes) {
      if (ch === '\r') i++;
      fields.push(current);
      current = '';
      records.push(fields);
      fields = [];
    } else {
      current += ch;
    }
  }
  fields.push(current);
  if (fields.some((f) => f !== '')) records.push(fields);

  if (records.length === 0) return { headers: [], rows: [] };
  const headers = records[0].map((h) => h.split('\n')[0].trim());
  const rows = records.slice(1).map((values) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = (values[i] ?? '').trim();
    });
    return obj;
  });
  return { headers, rows };
}

class SeedController {
  // POST /api/seed/csv
  seedCsv = async (req, res) => {
    try {
      const { formId, mapping, csvText } = req.body;

      if (!formId || !Array.isArray(mapping) || typeof csvText !== 'string') {
        return res.status(400).json({
          error: 'Missing or invalid fields: formId (number), mapping (array), csvText (string)',
        });
      }

      const { rows } = parseCsvText(csvText);

      // Verify the target survey exists and admin can access it
      const survey = await SurveyModel.findById(parseInt(formId, 10), req.user?.user_id);
      if (!survey) {
        return res.status(404).json({ error: 'Survey not found' });
      }

      // Build question lookup by name
      const questions = extractQuestions(survey.schema_json);
      const questionByName = {};
      for (const q of questions) {
        questionByName[q.name] = q;
      }

      // Build active mapping entries (skip unmapped columns)
      const activeMapping = mapping.filter((m) => m.csvHeader && m.questionName);

      const toInsert = [];
      const errors = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const responseData = {};
        const rowErrors = [];

        for (const { csvHeader, questionName } of activeMapping) {
          const raw = row[csvHeader];
          const question = questionByName[questionName];
          const kind = question?.kind ?? 'short_text';
          const { value, error } = coerceValue(raw, kind);

          if (error) {
            rowErrors.push(`Column "${csvHeader}" → "${questionName}": ${error}`);
          } else {
            responseData[questionName] = value;
          }
        }

        if (rowErrors.length > 0) {
          errors.push({ row: i + 1, reasons: rowErrors });
        } else {
          toInsert.push(responseData);
        }
      }

      // Bulk insert valid rows in a single transaction
      let insertedCount = 0;
      if (toInsert.length > 0) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          for (const responseData of toInsert) {
            await client.query(
              'INSERT INTO survey_responses (form_id, responses, user_id) VALUES ($1, $2, $3)',
              [parseInt(formId, 10), JSON.stringify(responseData), req.user?.user_id ?? null],
            );
            insertedCount++;
          }
          await client.query('COMMIT');
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }

        // Promote survey status if response threshold is reached
        await SurveyModel.checkAndPromoteStatus(parseInt(formId, 10));
      }

      res.status(200).json({
        created: insertedCount,
        failed: errors.length,
        errors,
      });
    } catch (error) {
      console.error('seedCsv error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
}

export default new SeedController();
