// 'use client';

// import * as React from 'react';
// import {
//   Box,
//   Card,
//   CardContent,
//   Chip,
//   ClickAwayListener,
//   IconButton,
//   Tooltip,
// } from '@mui/material';
// import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
// import { keyframes } from '@mui/material/styles';
// import { BRAND } from '@/src/styles/brand';
// import {
//   isContentCardValid,
//   type SurveyElement,
// } from '@/src/app/(authed)/admin/survey-toolkit/survey-creation/model/surveyJson';
// import { ContentType } from '@/src/components/features/survey-creation/cards/content';

// type Props = {
//   element: SurveyElement;
//   onPatch: (elementName: string, patch: Partial<SurveyElement>) => void;
//   onRemove: (elementName: string) => void;
// };

// const modeSwapIn = keyframes`
//   from {
//     opacity: 0;
//     transform: translateY(6px) scale(0.995);
//   }
//   to {
//     opacity: 1;
//     transform: translateY(0) scale(1);
//   }
// `;

// export function ContentCard({ element, onPatch, onRemove }: Props) {
//   const [mode, setMode] = React.useState<'edit' | 'preview'>('preview');
//   const elementName = element.name;
//   const hasValidationError = !isContentCardValid(element);
//   const helperText = hasValidationError ? 'Enter at least a title or a paragraph.' : undefined;

//   return (
//     <ClickAwayListener onClickAway={() => setMode('preview')}>
//       <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
//         <Box sx={{ minHeight: 44, display: 'flex', justifyContent: 'flex-end' }}>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//             <Chip
//               label="Content card"
//               sx={{
//                 bgcolor: BRAND.greenSoft,
//                 fontWeight: 400,
//               }}
//             />
//             <Tooltip title="Delete card" placement="left" arrow>
//               <IconButton
//                 onClick={() => onRemove(elementName)}
//                 aria-label="Delete card"
//                 sx={{
//                   borderRadius: 2,
//                   border: `1px solid rgba(211, 47, 47, 0.2)`,
//                   bgcolor: 'rgba(211, 47, 47, 0.08)',
//                   color: 'error.main',
//                   width: 32,
//                   height: 32,
//                   '&:hover': { bgcolor: 'rgba(211, 47, 47, 0.12)' },
//                 }}
//               >
//                 <DeleteOutlineIcon fontSize="small" />
//               </IconButton>
//             </Tooltip>
//           </Box>
//         </Box>

//         <Card
//           elevation={0}
//           onDoubleClick={() => setMode('edit')}
//           sx={{ border: `1px solid ${BRAND.border}`, borderRadius: 3 }}
//         >
//           <CardContent sx={{ p: 3 }}>
//             <Box
//               key={mode}
//               sx={{
//                 animation: `${modeSwapIn} 420ms cubic-bezier(0.22, 1, 0.36, 1)`,
//                 transformOrigin: 'top center',
//               }}
//             >
//               <ContentType
//                 mode={mode}
//                 element={element}
//                 hasValidationError={hasValidationError}
//                 helperText={helperText}
//                 onPatch={(patch) => onPatch(elementName, patch)}
//               />
//             </Box>
//           </CardContent>
//         </Card>
//       </Box>
//     </ClickAwayListener>
//   );
// }
