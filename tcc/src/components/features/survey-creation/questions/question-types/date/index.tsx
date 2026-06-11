'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { DateEdit } from './Edit';
import { DatePreview } from './Preview';
import { DateAnswer } from './Answer';

export function DateQuestion(props: QuestionTypeProps) {
  if (props.mode === 'edit') return <DateEdit {...props} />;
  if (props.mode === 'answer') return <DateAnswer {...props} />;
  return <DatePreview {...props} />;
}
