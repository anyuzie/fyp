// 'use client';

// import * as React from 'react';
// import { Box, TextField } from '@mui/material';
// import { getContentCardParagraph } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
// import type { ContentCardTypeProps } from '../types/ContentCardTypeComponent';

// export function ContentEdit({ element, onPatch, hasValidationError, helperText }: ContentCardTypeProps) {
//   const title = element.title ?? '';
//   const paragraph = getContentCardParagraph(element);

//   return (
//     <Box sx={{ mt: 2, display: 'grid', gap: 0.5 }}>
//       <TextField
//         variant="standard"
//         placeholder="Title"
//         aria-label="Content card title"
//         value={title}
//         onChange={(e) => onPatch({ title: e.target.value })}
//         fullWidth
//         size="small"
//         sx={{
//           '& .MuiInput-input': {
//             py: 0.8,
//             px: 0.2,
//             fontSize: 18,
//             fontWeight: 600,
//             lineHeight: 1.35,
//           },
//           '& .MuiInput-underline:before': {
//             borderBottomColor: 'rgba(0,0,0,0.22)',
//           },
//           '& .MuiInput-underline:hover:before': {
//             borderBottomColor: 'rgba(0,0,0,0.4)',
//           },
//         }}
//       />
//       <TextField
//         variant="standard"
//         placeholder="Paragraph"
//         aria-label="Content card paragraph"
//         value={paragraph}
//         onChange={(e) => onPatch({ content: e.target.value, description: e.target.value })}
//         fullWidth
//         multiline
//         minRows={1}
//         error={hasValidationError}
//         helperText={helperText}
//         sx={{
//           '& .MuiInput-input': {
//             py: 0.8,
//             fontSize: 16,
//             lineHeight: 1.4,
//           },
//           '& .MuiInput-underline:before': {
//             borderBottomColor: 'rgba(0,0,0,0.22)',
//           },
//           '& .MuiInput-underline:hover:before': {
//             borderBottomColor: 'rgba(0,0,0,0.4)',
//           },
//         }}
//       />
//     </Box>
//   );
// }
