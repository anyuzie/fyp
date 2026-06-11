// 'use client';

// import * as React from 'react';
// import { Box, Typography } from '@mui/material';
// import { getContentCardParagraph } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
// import type { ContentCardTypeProps } from '../types/ContentCardTypeComponent';

// export function ContentPreview({ element }: ContentCardTypeProps) {
//   const title = element.title ?? '';
//   const paragraph = getContentCardParagraph(element);

//   return (
//     <Box sx={{ mt: 2 }}>
//       {title.trim() ? (
//         <Typography sx={{ fontWeight: 600, fontSize: 18, color: 'text.primary' }}>
//           {title.trim()}
//         </Typography>
//       ) : null}
//       {paragraph.trim() ? (
//         <Typography
//           sx={{
//             mt: title.trim() ? 0.5 : 0,
//             fontSize: 16,
//             color: 'text.secondary',
//             whiteSpace: 'pre-wrap',
//             lineHeight: 1.6,
//           }}
//         >
//           {paragraph.trim()}
//         </Typography>
//       ) : null}
//       {!title.trim() && !paragraph.trim() ? (
//         <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
//           Add a title or paragraph in edit mode to preview it here.
//         </Typography>
//       ) : null}
//     </Box>
//   );
// }
