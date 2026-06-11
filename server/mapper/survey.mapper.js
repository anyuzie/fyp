// mappers/survey.mapper.js
import { mapSchoolAssets } from './school.mapper.js';

export function mapSurveyAssets(row) {
  if (!row) return row;

  return {
    ...row,
    recipients: Array.isArray(row.recipients) ? row.recipients.map(mapSchoolAssets) : [],
    taker_school: row.taker_school ? mapSchoolAssets(row.taker_school) : null,
  };
}

export function mapSurveyAssetsList(rows = []) {
  return rows.map(mapSurveyAssets);
}

export function mapSurveySummary(row) {
  if (!row) return row;

  const summary = { ...row };
  delete summary.schema_json;

  return mapSurveyAssets(summary);
}

export function mapSurveySummaryList(rows = []) {
  return rows.map(mapSurveySummary);
}
