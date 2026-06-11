import { Box, Paper, Typography, Stack, Chip } from '@mui/material';
import { FadeIn } from '@/src/components/layouts/FadeIn';

export default function VisualisationDashboardPage() {
  return (
    <Box sx={{ p: 3 }}>
      <FadeIn delay={0}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
          <Typography variant="h4" fontWeight={800}>
            Visualisation Dashboard
          </Typography>
          <Chip label="Admin" size="small" />
        </Stack>

        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Placeholder page — display of visualisations will be implemented here.
        </Typography>
      </FadeIn>

      <FadeIn delay={120}>
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            borderRadius: 2,
            bgcolor: 'rgba(0,0,0,0.02)',
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            Coming soon
          </Typography>

          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            <li>
              <Typography>placeholder</Typography>
            </li>
            <li>
              <Typography>placeholder</Typography>
            </li>
            <li>
              <Typography>placeholder</Typography>
            </li>
            <li>
              <Typography>placeholder</Typography>
            </li>
          </Box>
        </Paper>
      </FadeIn>
    </Box>
  );
}
