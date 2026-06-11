export type QuestionKind =
  | 'short_text'
  | 'long_text'
  | 'multi_select'
  | 'single_choice'
  | 'number'
  | 'scale'
  | 'date'
  | 'matrix'
  | 'card';

type Option = { id: string; label: string };

export type MatrixItem = { value: string; text?: string };

export type Question = {
  id: string;
  kind: QuestionKind;
  prompt: string;
  description?: string;
  imageUrl?: string;
  required?: boolean;
  config?: {
    options?: Option[];
    placeholder?: string;
    rows?: number;
    min?: number | string;
    max?: number | string;
    step?: number;
    minRateDescription?: string;
    maxRateDescription?: string;
    matrixRows?: MatrixItem[];
    matrixColumns?: MatrixItem[];
  };
};

export type Section = {
  id: string;
  title: string;
  description?: string;
  infoOnly?: boolean;
  questions: Question[];
};
