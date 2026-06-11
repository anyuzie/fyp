'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import ManageAccountsRoundedIcon from '@mui/icons-material/ManageAccountsRounded';

import { BRAND } from '@/src/styles/brand';
import { logout } from '@/src/lib/api/auth';
import { useCurrentUser } from '@/src/hooks/useCurrentUser';
import { NotificationBell } from './NotificationBell';
import { StyledDialog } from '@/src/components/ui/StyledDialog';

export function Topbar() {
  const router = useRouter();
  const { user, loading } = useCurrentUser();

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [logoutOpen, setLogoutOpen] = React.useState(false);

  if (loading || !user) return null;

  const menuOpen = Boolean(anchorEl);

  const handleAvatarClick = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <>
      <Box
        component="header"
        sx={{
          height: 56,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 1,
          bgcolor: 'rgba(255, 255, 255, 0.72)',
          borderBottom: `1px solid ${BRAND.border}`,
          backdropFilter: 'blur(14px) saturate(180%)',
          WebkitBackdropFilter: 'blur(14px) saturate(180%)',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        {user.role === 'admin' && <NotificationBell />}

        <Tooltip title="Account">
          <IconButton
            onClick={handleAvatarClick}
            size="small"
            sx={{
              border: `1px solid ${BRAND.border}`,
              bgcolor: 'rgba(255, 255, 255, 0.82)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              p: 0.5,
            }}
          >
            <Avatar sx={{ width: 30, height: 30, fontSize: 13, bgcolor: BRAND.green }}>
              {(user.firstname?.[0] ?? 'U').toUpperCase()}
            </Avatar>
          </IconButton>
        </Tooltip>
      </Box>

      {/* Profile dropdown menu */}
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 200,
              border: `1px solid ${BRAND.border}`,
              borderRadius: 2,
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            },
          },
        }}
      >
        {/* User info header */}
        <Box sx={{ px: 2, py: 1.25, display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Avatar sx={{ width: 36, height: 36, fontSize: 14, bgcolor: BRAND.green }}>
            {(user.firstname?.[0] ?? 'U').toUpperCase()}
          </Avatar>
          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: BRAND.text }}>
              {user.firstname} {user.lastname}
            </Typography>
            <Typography sx={{ fontSize: 12, color: BRAND.muted, textTransform: 'capitalize' }}>
              {user.role}
            </Typography>
          </Box>
        </Box>

        <Divider />

        <MenuItem
          onClick={() => router.push('/profile')}
          sx={{ fontSize: 14, color: BRAND.text, gap: 1.25, py: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 0, color: BRAND.muted }}>
            <ManageAccountsRoundedIcon fontSize="small" />
          </ListItemIcon>
          Profile
        </MenuItem>

        <MenuItem
          onClick={() => setLogoutOpen(true)}
          sx={{ fontSize: 14, color: '#DC2626', gap: 1.25, py: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 0, color: '#DC2626' }}>
            <LogoutRoundedIcon fontSize="small" />
          </ListItemIcon>
          Log out
        </MenuItem>
      </Menu>

      {/* Logout confirmation dialog */}
      <StyledDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Log out?"
        showCloseIcon
        actions={
          <>
            <button
              onClick={() => setLogoutOpen(false)}
              className="px-4 py-2 text-sm rounded-lg border border-[#DAE0DB] text-[#6C8270] hover:bg-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => void handleLogout()}
              className="px-4 py-2 text-sm rounded-lg text-white cursor-pointer"
              style={{ backgroundColor: '#DC2626' }}
            >
              Log out
            </button>
          </>
        }
      >
        <p className="text-sm text-[#6C8270] py-2">Are you sure you want to log out?</p>
      </StyledDialog>
    </>
  );
}
