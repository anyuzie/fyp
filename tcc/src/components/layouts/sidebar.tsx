'use client';

import * as React from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Box,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import ManageAccountsRoundedIcon from '@mui/icons-material/ManageAccountsRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DashboardCustomizeRoundedIcon from '@mui/icons-material/DashboardCustomizeRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';

import { BRAND } from '@/src/styles/brand';
import { useCurrentUser } from '@/src/hooks/useCurrentUser';

type UserRole = 'admin' | 'parent';

type NavItem = { label: string; href: string; icon: React.ReactNode };
type NavSection = { heading: string; items: NavItem[] };

type NavKey =
  | 'dashboard'
  | 'surveyList'
  | 'seedData'
  | 'visualisation'
  | 'dashboardBuilder'
  | 'accountManagement'
  | 'parentSurveys'
  | 'onboarding';

const NAV_ITEMS: Record<NavKey, NavItem> = {
  dashboard: { label: 'Dashboard', href: '/admin/dashboard', icon: <DashboardRoundedIcon /> },
  surveyList: {
    label: 'Survey List',
    href: '/admin/survey-toolkit/surveys',
    icon: <AssignmentRoundedIcon />,
  },
  seedData: {
    label: 'Seed Data',
    href: '/admin/survey-toolkit/seed-data',
    icon: <UploadFileRoundedIcon />,
  },
  visualisation: {
    label: 'Insights Builder',
    href: '/admin/survey-toolkit/insights-builder',
    icon: <InsightsRoundedIcon />,
  },
  dashboardBuilder: {
    label: 'Dashboard Builder',
    href: '/admin/visualisation/dashboard-builder',
    icon: <DashboardCustomizeRoundedIcon />,
  },
  accountManagement: {
    label: 'Account Management',
    href: '/admin/account-management',
    icon: <ManageAccountsRoundedIcon />,
  },

  // Parent-only
  parentSurveys: {
    label: 'Survey Inbox',
    href: '/parent/surveys',
    icon: <AssignmentRoundedIcon />,
  },
  onboarding: { label: 'Profile', href: '/profile', icon: <ManageAccountsRoundedIcon /> },
};

function buildNavSections(role: UserRole): NavSection[] {
  if (role === 'parent') {
    return [
      { heading: 'Surveys', items: [NAV_ITEMS.parentSurveys] },
      { heading: 'Account', items: [NAV_ITEMS.onboarding] },
    ];
  }

  return [
    { heading: 'Overview', items: [NAV_ITEMS.dashboard] },
    {
      heading: 'Toolkit',
      items: [
        NAV_ITEMS.surveyList,
        NAV_ITEMS.seedData,
        NAV_ITEMS.visualisation,
        NAV_ITEMS.dashboardBuilder,
      ],
    },
    { heading: 'Admin', items: [NAV_ITEMS.accountManagement] },
  ];
}

function isRouteActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/');
}

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const theme = useTheme();
  const isMdDown = useMediaQuery(theme.breakpoints.down('md'));

  const [collapsed, setCollapsed] = React.useState(false);
  const { user, loading } = useCurrentUser();

  React.useEffect(() => {
    setCollapsed(isMdDown);
  }, [isMdDown]);

  React.useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user, router]);

  const role: UserRole = user?.role ?? 'parent';
  const navSections = React.useMemo(() => buildNavSections(role), [role]);

  if (loading) return null;
  if (!user) return null;

  const widthExpanded = 280;
  const widthCollapsed = 84;

  return (
    <Box
      component="aside"
      sx={{
        width: collapsed ? widthCollapsed : widthExpanded,
        flexShrink: 0,
        height: '100dvh',
        position: 'sticky',
        top: 0,
        borderRight: `1px solid ${BRAND.border}`,
        bgcolor: BRAND.surface,
        transition: 'width 260ms cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          height: 56,
          px: collapsed ? 1 : 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          bgcolor: BRAND.bg,
          borderBottom: `1px solid ${BRAND.border}`,
        }}
      >
        <Box
          onClick={() =>
            router.push(user?.role === 'admin' ? '/admin/dashboard' : '/parent/surveys')
          }
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            overflow: 'hidden',
            cursor: 'pointer',
          }}
        >
          <Box sx={{ width: 44, height: 44, borderRadius: 2, overflow: 'hidden' }}>
            <Image
              src="/logo.png"
              alt="The Circular Classroom"
              width={44}
              height={44}
              style={{ width: '44px', height: '44px', objectFit: 'contain' }}
            />
          </Box>

          {!collapsed && (
            <Typography sx={{ fontWeight: 600, color: BRAND.text, fontSize: 14 }} noWrap>
              The Circular Classroom
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', ml: 0.75 }}>
          {!collapsed ? (
            <Tooltip title="Collapse">
              <IconButton
                onClick={() => setCollapsed(true)}
                size="small"
                sx={{ border: `1px solid ${BRAND.border}`, bgcolor: BRAND.bg }}
              >
                <ChevronLeftRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : (
            <Tooltip title="Expand">
              <IconButton
                onClick={() => setCollapsed(false)}
                size="small"
                sx={{ border: `1px solid ${BRAND.border}`, bgcolor: BRAND.bg }}
              >
                <ChevronRightRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Nav sections */}
      <Box sx={{ px: collapsed ? 1 : 1.5, py: 1.5, flex: 1, overflowY: 'auto' }}>
        {navSections.map((section) => (
          <Box key={section.heading} sx={{ mb: 2 }}>
            {!collapsed && (
              <Typography
                sx={{
                  px: 1,
                  mb: 0.75,
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  color: BRAND.muted,
                  textTransform: 'uppercase',
                }}
              >
                {section.heading}
              </Typography>
            )}

            <List sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, p: 0 }}>
              {section.items.map((item) => {
                const active = isRouteActive(pathname, item.href);

                return (
                  <Tooltip key={item.label} title={collapsed ? item.label : ''} placement="right">
                    <ListItemButton
                      onClick={() => router.push(item.href)}
                      sx={{
                        borderRadius: 2.5,
                        px: collapsed ? 1.25 : 1.5,
                        py: 1.2,
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        color: active ? BRAND.text : BRAND.muted,
                        bgcolor: active ? BRAND.greenSoft : 'transparent',
                        border: active
                          ? `1px solid rgba(105,170,86,0.28)`
                          : `1px solid transparent`,
                        transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          bgcolor: active ? BRAND.greenSoft : BRAND.greenHover,
                          transform: 'translateX(2px)',
                          color: BRAND.text,
                        },
                        '&:active': {
                          transform: 'translateX(0) scale(0.98)',
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 0,
                          mr: collapsed ? 0 : 1.5,
                          color: active ? BRAND.green : BRAND.muted,
                          justifyContent: 'center',
                          transition: 'color 0.18s ease, transform 0.18s ease',
                          '.MuiListItemButton-root:hover &': {
                            color: BRAND.green,
                            transform: 'scale(1.12)',
                          },
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>

                      {!collapsed && (
                        <ListItemText
                          primary={item.label}
                          primaryTypographyProps={{
                            fontSize: 14,
                            fontWeight: active ? 600 : 400,
                            noWrap: true,
                          }}
                        />
                      )}
                    </ListItemButton>
                  </Tooltip>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
