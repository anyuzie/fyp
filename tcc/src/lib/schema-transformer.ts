import type { SurveyDesignSettings } from '@/src/types/design';

/**
 * Transforms database schema_json format to SurveyJS format
 *
 * Database format:
 * {
 *   "questions": [
 *     { "id": "q1", "type": "yes_no", "question": "Do you recycle?" }
 *   ]
 * }
 *
 * SurveyJS format:
 * {
 *   "pages": [
 *     {
 *       "elements": [
 *         { "name": "q1", "type": "boolean", "title": "Do you recycle?" }
 *       ]
 *     }
 *   ]
 * }
 */

type DatabaseQuestion = {
  id: string;
  type: 'yes_no' | 'multiple_choice' | 'scale' | 'text' | 'long_text';
  question?: string;
  options?: string[];
  min?: number;
  max?: number;
  placeholder?: string;
  imageUrl?: string;
};

type DatabaseSchema = {
  questions?: DatabaseQuestion[];
};

type SurveyJSElement = {
  name: string;
  type: string;
  title: string;
  choices?: string[];
  rateMin?: number;
  rateMax?: number;
  placeholder?: string;
  imageUrl?: string;
};

type SurveyJSSchema = {
  pages: Array<{
    elements: SurveyJSElement[];
    imageUrl?: string;
  }>;
  design?: SurveyDesignSettings;
};

/**
 * Maps database question type to SurveyJS question type
 */
function mapQuestionType(dbType: string): string {
  const typeMap: Record<string, string> = {
    yes_no: 'boolean',
    multiple_choice: 'radiogroup',
    scale: 'rating',
    text: 'text',
    short_text: 'text',
    long_text: 'comment',
  };

  return typeMap[dbType] || 'text';
}

/**
 * Transforms a single database question to SurveyJS element
 */
function transformQuestion(dbQuestion: DatabaseQuestion): SurveyJSElement {
  const element: SurveyJSElement = {
    name: dbQuestion.id,
    type: mapQuestionType(dbQuestion.type),
    title: dbQuestion.question || `Question ${dbQuestion.id}`,
    imageUrl: dbQuestion.imageUrl,
  };

  // Add type-specific properties
  if (dbQuestion.type === 'multiple_choice' && dbQuestion.options) {
    element.choices = dbQuestion.options;
  }

  if (dbQuestion.type === 'scale') {
    element.rateMin = dbQuestion.min || 1;
    element.rateMax = dbQuestion.max || 5;
  }

  if (dbQuestion.placeholder) {
    element.placeholder = dbQuestion.placeholder;
  }

  return element;
}

/**
 * Transforms database schema to SurveyJS format
 */
export function transformDatabaseSchemaToSurveyJS(
  dbSchema: DatabaseSchema | null | undefined,
): SurveyJSSchema {
  // Handle empty or invalid schema
  if (!dbSchema || !dbSchema.questions || !Array.isArray(dbSchema.questions)) {
    return {
      pages: [
        {
          elements: [],
        },
      ],
    };
  }

  // Transform questions to SurveyJS elements
  const elements = dbSchema.questions.map(transformQuestion);

  return {
    pages: [
      {
        elements,
      },
    ],
  };
}

/**
 * Checks if schema is in database format (needs transformation)
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isDatabaseSchema(schema: any): schema is DatabaseSchema {
  return schema && Array.isArray(schema.questions);
}

/**
 * Checks if schema is already in SurveyJS format
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isSurveyJSSchema(schema: any): boolean {
  return schema && Array.isArray(schema.pages);
}

/**
 * Smart transformer that detects format and transforms if needed
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ensureSurveyJSFormat(schema: any): SurveyJSSchema {
  if (!schema) {
    return { pages: [{ elements: [] }] };
  }

  // Already in SurveyJS format
  if (isSurveyJSSchema(schema)) {
    return schema as SurveyJSSchema;
  }

  // Database format - transform it
  if (isDatabaseSchema(schema)) {
    return transformDatabaseSchemaToSurveyJS(schema);
  }

  // Unknown format - return empty
  console.warn('Unknown schema format:', schema);
  return { pages: [{ elements: [] }] };
}
