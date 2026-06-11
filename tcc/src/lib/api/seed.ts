import { apiFetch } from './client';

export type ColumnMapping = {
  csvHeader: string;
  questionName: string | null; // null = skip this column
};

export type SeedCsvPayload = {
  formId: number;
  mapping: ColumnMapping[];
  csvText: string;
};

export type SeedRowError = {
  row: number;
  reasons: string[];
};

export type SeedCsvResult = {
  created: number;
  failed: number;
  errors: SeedRowError[];
};

export async function seedCsv(payload: SeedCsvPayload): Promise<SeedCsvResult> {
  return apiFetch<SeedCsvResult>('/api/seed/csv', {
    method: 'POST',
    body: payload,
  });
}
