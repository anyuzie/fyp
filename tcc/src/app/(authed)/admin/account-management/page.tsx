import { AccountManagement } from '../../../../components/features/AccountManagement';
import { Box } from '@mui/material';
import { FadeIn } from '@/src/components/layouts/FadeIn';

export default function AccountManagementPage() {
  return (
    <Box
      sx={{
        backgroundColor: '#f9fafb',
      }}
    >
      <FadeIn delay={0}>
        <Box sx={{ display: 'flex' }}>
          <AccountManagement />
        </Box>
      </FadeIn>
    </Box>
  );
}
