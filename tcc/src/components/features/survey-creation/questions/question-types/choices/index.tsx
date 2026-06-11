'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { ChoicesEdit } from './Edit';
import { ChoicesPreview } from './Preview';
import { ChoicesAnswer } from './Answer';

export function ChoicesQuestion(props: QuestionTypeProps) {
  if (props.mode === 'edit') return <ChoicesEdit {...props} />;
  if (props.mode === 'answer') return <ChoicesAnswer {...props} />;
  return <ChoicesPreview {...props} />;
}
