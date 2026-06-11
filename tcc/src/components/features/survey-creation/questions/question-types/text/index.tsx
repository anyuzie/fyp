'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { TextEdit } from './Edit';
import { TextPreview } from './Preview';
import { TextAnswer } from './Answer';

export function TextQuestion(props: QuestionTypeProps) {
  if (props.mode === 'edit') return <TextEdit {...props} />;
  if (props.mode === 'answer') return <TextAnswer {...props} />;
  return <TextPreview {...props} />;
}
