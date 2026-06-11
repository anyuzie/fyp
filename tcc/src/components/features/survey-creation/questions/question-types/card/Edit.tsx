'use client';

import type { QuestionTypeProps } from '../../types/QuestionTypeComponent';
import { TextEdit } from '../text/Edit';

export function ContentEdit(props: QuestionTypeProps) {
  return <TextEdit {...props} />;
}
