'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { NumberEdit } from './Edit';
import { NumberPreview } from './Preview';
import { NumberAnswer } from './Answer';

export function NumberQuestion(props: QuestionTypeProps) {
  if (props.mode === 'edit') return <NumberEdit {...props} />;
  if (props.mode === 'answer') return <NumberAnswer {...props} />;
  return <NumberPreview {...props} />;
}
