'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Popover,
  Tooltip,
  Typography,
} from '@mui/material';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import { BRAND } from '@/src/styles/brand';
import { useNotifications } from '@/src/hooks/useNotifications';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function NotificationBell() {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const { notifications, unreadCount, loading, fetchNotifications, markRead, markAllRead } =
    useNotifications();

  const open = Boolean(anchorEl);

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget);
    fetchNotifications();
  };

  const handleClose = () => setAnchorEl(null);

  const handleMarkRead = async (id: number) => {
    await markRead(id);
  };

  const handleMarkAllRead = async () => {
    await markAllRead();
  };

  return (
    <>
      <Tooltip title="Notifications" placement="right">
        <IconButton
          onClick={handleOpen}
          size="small"
          sx={{ border: `1px solid ${BRAND.border}`, bgcolor: BRAND.bg }}
        >
          <Badge badgeContent={unreadCount} color="error" max={99}>
            <NotificationsRoundedIcon fontSize="small" />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: { sx: { width: 340, maxHeight: 480, display: 'flex', flexDirection: 'column' } },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Notifications</Typography>
          {unreadCount > 0 && (
            <Button
              size="small"
              onClick={handleMarkAllRead}
              sx={{ fontSize: 12, textTransform: 'none' }}
            >
              Mark all as read
            </Button>
          )}
        </Box>

        <Divider />

        {/* List */}
        <Box sx={{ overflowY: 'auto', flex: 1 }}>
          {loading && (
            <Typography
              sx={{ px: 2, py: 3, fontSize: 13, color: BRAND.muted, textAlign: 'center' }}
            >
              Loading…
            </Typography>
          )}

          {!loading && notifications.length === 0 && (
            <Typography
              sx={{ px: 2, py: 3, fontSize: 13, color: BRAND.muted, textAlign: 'center' }}
            >
              No notifications
            </Typography>
          )}

          {!loading && notifications.length > 0 && (
            <List disablePadding>
              {notifications.map((n, idx) => (
                <React.Fragment key={n.notification_id}>
                  <ListItem
                    alignItems="flex-start"
                    onClick={async () => {
                      if (!n.is_read) await handleMarkRead(n.notification_id);
                      // TODO: replace empty string with actual page link when known
                      const link = typeof n.payload?.link === 'string' ? n.payload.link : '';
                      if (link) {
                        handleClose();
                        router.push(link);
                      }
                    }}
                    sx={{
                      px: 2,
                      py: 1.25,
                      cursor: 'pointer',
                      bgcolor: n.is_read ? 'transparent' : 'rgba(34,197,94,0.06)',
                      '&:hover': { bgcolor: n.is_read ? 'action.hover' : 'rgba(34,197,94,0.10)' },
                    }}
                  >
                    {!n.is_read && (
                      <Box
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          bgcolor: BRAND.green,
                          flexShrink: 0,
                          mt: 0.75,
                          mr: 1.25,
                        }}
                      />
                    )}
                    <ListItemText
                      sx={{ m: 0, pl: n.is_read ? '7px' : 0, ml: n.is_read ? 1.25 : 0 }}
                      primary={
                        <Typography
                          sx={{ fontSize: 13, fontWeight: n.is_read ? 400 : 600, lineHeight: 1.4 }}
                        >
                          {n.title}
                        </Typography>
                      }
                      secondary={
                        <Typography sx={{ fontSize: 11, color: BRAND.muted, mt: 0.25 }}>
                          {timeAgo(n.created_at)}
                        </Typography>
                      }
                    />
                  </ListItem>
                  {idx < notifications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>
      </Popover>
    </>
  );
}
