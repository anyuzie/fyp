'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { MatrixEdit } from './Edit';
import { MatrixPreview } from './Preview';
import { MatrixAnswer } from './Answer';

export function MatrixQuestion(props: QuestionTypeProps) {
  if (props.mode === 'edit') return <MatrixEdit {...props} />;
  if (props.mode === 'answer') return <MatrixAnswer {...props} />;
  return <MatrixPreview {...props} />;
}
