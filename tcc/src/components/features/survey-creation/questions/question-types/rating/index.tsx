'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { ScaleEdit } from './Edit';
import { ScalePreview } from './Preview';
import { ScaleAnswer } from './Answer';

export function RatingQuestion(props: QuestionTypeProps) {
  if (props.mode === 'edit') return <ScaleEdit {...props} />;
  if (props.mode === 'answer') return <ScaleAnswer {...props} />;
  return <ScalePreview {...props} />;
}
