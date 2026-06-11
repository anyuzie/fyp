'use client';

import type { ComponentType } from 'react';

import type { QuestionKind } from '@/src/types/question';
import type { QuestionTypeProps } from './types/QuestionTypeComponent';

import { ChoicesQuestion } from './question-types/choices';
import { RatingQuestion } from './question-types/rating';
import { TextQuestion } from './question-types/text';
import { NumberQuestion } from './question-types/number';
import { DateQuestion } from './question-types/date';
import { MatrixQuestion } from './question-types/matrix';
import { CardSection } from './question-types/card';

type QuestionTypeComponent = ComponentType<QuestionTypeProps>;
type RenderableQuestionKind = QuestionKind;

const REGISTRY = {
  short_text: TextQuestion,
  long_text: TextQuestion,
  number: NumberQuestion,
  single_choice: ChoicesQuestion,
  multi_select: ChoicesQuestion,
  scale: RatingQuestion,
  date: DateQuestion,
  matrix: MatrixQuestion,
  card: CardSection,
} satisfies Record<RenderableQuestionKind, QuestionTypeComponent>;

export function QuestionTypeRenderer(props: QuestionTypeProps) {
  const Comp = REGISTRY[props.kind];
  return Comp ? <Comp {...props} /> : null;
}
