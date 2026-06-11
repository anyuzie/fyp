import { createTheme } from '@mui/material/styles';

const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

const theme = createTheme({
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  palette: {
    primary: {
      main: '#69aa56',
      dark: '#5a9448',
      light: '#8fd570',
      contrastText: '#ffffff',
    },
    text: {
      primary: '#111827',
      secondary: '#6b7280',
    },
    background: {
      default: '#f9fafb',
      paper: '#ffffff',
    },
    divider: '#e5e7eb',
    error: { main: '#ef4444' },
    warning: { main: '#f59e0b' },
    info: { main: '#3b82f6' },
    success: { main: '#22c55e' },
  },
  shape: { borderRadius: 10 },

  components: {
    // ── Button ───────────────────────────────────────────────────────────────
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 700,
          borderRadius: 10,
          boxShadow: 'none',
          transition: `all 0.2s ${EASE}`,
          '&:hover': {
            boxShadow: 'none',
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0) scale(0.98)',
          },
          '&:disabled': {
            transform: 'none',
          },
        },
        contained: {
          backgroundColor: '#69aa56',
          '&:hover': {
            backgroundColor: '#5a9448',
            boxShadow: '0 6px 20px rgba(105,170,86,0.35)',
          },
        },
        outlined: {
          borderColor: '#e5e7eb',
          '&:hover': {
            backgroundColor: 'rgba(105,170,86,0.06)',
            borderColor: '#69aa56',
          },
        },
        text: {
          '&:hover': {
            backgroundColor: 'rgba(105,170,86,0.06)',
          },
        },
      },
    },

    // ── IconButton ────────────────────────────────────────────────────────────
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: `all 0.18s ${EASE}`,
          '&:hover': {
            transform: 'scale(1.12)',
            backgroundColor: 'rgba(105,170,86,0.08)',
          },
          '&:active': {
            transform: 'scale(0.92)',
          },
        },
      },
    },

    // ── Paper ─────────────────────────────────────────────────────────────────
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          transition: `box-shadow 0.2s ${EASE}`,
        },
        elevation1: {
          boxShadow: '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        },
        elevation2: {
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        },
        elevation0: { boxShadow: 'none' },
      },
    },

    // ── Card ──────────────────────────────────────────────────────────────────
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          transition: `transform 0.22s ${EASE}, box-shadow 0.22s ${EASE}`,
          '&:hover': {
            transform: 'translateY(-3px)',
            boxShadow: '0 10px 36px rgba(0,0,0,0.10)',
          },
        },
      },
    },

    // ── TextField ─────────────────────────────────────────────────────────────
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            backgroundColor: '#ffffff',
            transition: `box-shadow 0.2s ${EASE}`,
            '&.Mui-focused': {
              boxShadow: '0 0 0 3px rgba(105,170,86,0.18)',
            },
          },
          '& .MuiFilledInput-root': {
            transition: `box-shadow 0.2s ${EASE}, background-color 0.2s ${EASE}`,
            '&.Mui-focused': {
              boxShadow: '0 0 0 3px rgba(105,170,86,0.18)',
            },
          },
        },
      },
    },

    // ── OutlinedInput ─────────────────────────────────────────────────────────
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          transition: `box-shadow 0.2s ${EASE}`,
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(105,170,86,0.18)',
          },
        },
      },
    },

    // ── Chip ──────────────────────────────────────────────────────────────────
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          transition: `all 0.15s ${EASE}`,
          '&.MuiChip-clickable:hover': {
            transform: 'scale(1.05)',
          },
          '&.MuiChip-clickable:active': {
            transform: 'scale(0.95)',
          },
        },
      },
    },

    // ── ListItemButton ────────────────────────────────────────────────────────
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: `all 0.18s ${EASE}`,
          '&.Mui-selected': {
            backgroundColor: 'rgba(105,170,86,0.12)',
            '&:hover': { backgroundColor: 'rgba(105,170,86,0.18)' },
          },
        },
      },
    },

    // ── MenuItem ──────────────────────────────────────────────────────────────
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          margin: '1px 4px',
          transition: `all 0.15s ${EASE}`,
          '&:hover': {
            backgroundColor: 'rgba(105,170,86,0.08)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(105,170,86,0.12)',
            '&:hover': { backgroundColor: 'rgba(105,170,86,0.18)' },
          },
        },
      },
    },

    // ── TableRow ──────────────────────────────────────────────────────────────
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: `background-color 0.15s ${EASE}`,
          '&.MuiTableRow-hover:hover': {
            backgroundColor: 'rgba(105,170,86,0.04) !important',
          },
        },
      },
    },

    // ── TableCell ─────────────────────────────────────────────────────────────
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: '#111827',
          backgroundColor: '#f9fafb',
        },
      },
    },

    // ── Tab ───────────────────────────────────────────────────────────────────
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          transition: `all 0.18s ${EASE}`,
          '&.Mui-selected': { fontWeight: 700 },
        },
      },
    },

    // ── Tooltip ───────────────────────────────────────────────────────────────
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 500,
          backgroundColor: '#111827',
          boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
          padding: '6px 10px',
        },
        arrow: { color: '#111827' },
      },
    },

    // ── Dialog ────────────────────────────────────────────────────────────────
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: '0 24px 64px rgba(0,0,0,0.16)',
        },
      },
    },

    // ── Accordion ─────────────────────────────────────────────────────────────
    MuiAccordion: {
      styleOverrides: {
        root: {
          border: '1px solid #e5e7eb',
          borderRadius: '12px !important',
          boxShadow: 'none',
          transition: `box-shadow 0.2s ${EASE}`,
          '&::before': { display: 'none' },
          '&.Mui-expanded': {
            boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
          },
        },
      },
    },

    // ── Switch ────────────────────────────────────────────────────────────────
    MuiSwitch: {
      styleOverrides: {
        thumb: {
          transition: `all 0.2s ${EASE}`,
          boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
        },
        track: {
          transition: `background-color 0.2s ${EASE}`,
        },
      },
    },

    // ── Checkbox ──────────────────────────────────────────────────────────────
    MuiCheckbox: {
      styleOverrides: {
        root: {
          transition: `transform 0.15s ${EASE}`,
          '&:hover': { transform: 'scale(1.1)' },
          '&.Mui-checked': { color: '#69aa56' },
        },
      },
    },

    // ── Radio ─────────────────────────────────────────────────────────────────
    MuiRadio: {
      styleOverrides: {
        root: {
          transition: `transform 0.15s ${EASE}`,
          '&:hover': { transform: 'scale(1.1)' },
          '&.Mui-checked': { color: '#69aa56' },
        },
      },
    },

    // ── LinearProgress ────────────────────────────────────────────────────────
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 99, overflow: 'hidden' },
        bar: { borderRadius: 99 },
      },
    },

    // ── CssBaseline ───────────────────────────────────────────────────────────
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontFamily: 'Inter, sans-serif' },
      },
    },
  },
});

export default theme;
