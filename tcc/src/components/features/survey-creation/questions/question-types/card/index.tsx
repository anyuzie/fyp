'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { ContentEdit } from './Edit';
import { ContentPreview } from './Preview';

export function CardSection(props: QuestionTypeProps) {
  return props.mode === 'preview' ? <ContentPreview {...props} /> : <ContentEdit {...props} />;
}
