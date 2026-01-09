import { createTheme } from '@mui/material/styles'
import type { PaletteMode } from '@mui/material'

export const createAppTheme = (mode: PaletteMode) => {
  const isDark = mode === 'dark'

  const backgroundDefault = isDark ? '#0c0d0f' : '#f6f7fb'
  const surfaceBase = isDark ? '#14161a' : '#ffffff'
  const surfaceElevated = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.7)'
  const borderColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)'
  const accent = '#0078d4'

  return createTheme({
    palette: {
      mode,
      primary: {
        main: accent,
      },
      secondary: {
        main: isDark ? '#5bd6ff' : '#0067c0',
      },
      background: {
        default: backgroundDefault,
        paper: surfaceBase,
      },
      divider: borderColor,
      text: isDark
        ? { primary: 'rgba(255,255,255,0.92)', secondary: 'rgba(255,255,255,0.68)' }
        : { primary: 'rgba(0,0,0,0.88)', secondary: 'rgba(0,0,0,0.62)' },
      error: {
        main: isDark ? '#ff6b6b' : '#c42b1c',
      },
      warning: {
        main: isDark ? '#ffb020' : '#ca5010',
      },
      success: {
        main: isDark ? '#6ccb5f' : '#107c10',
      },
      info: {
        main: isDark ? '#5bd6ff' : '#0078d4',
      },
    },
    shape: {
      borderRadius: 12,
    },
    typography: {
      fontFamily:
        '"Segoe UI Variable","Segoe UI","Segoe UI Symbol",system-ui,-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif',
      h4: { fontWeight: 650, letterSpacing: -0.2 },
      h5: { fontWeight: 650, letterSpacing: -0.2 },
      h6: { fontWeight: 650, letterSpacing: -0.1 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shadows: [
      'none',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 6px 18px rgba(0,0,0,0.16)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 10px 28px rgba(0,0,0,0.20)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 14px 38px rgba(0,0,0,0.24)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 18px 44px rgba(0,0,0,0.26)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 22px 52px rgba(0,0,0,0.28)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 26px 60px rgba(0,0,0,0.30)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 30px 72px rgba(0,0,0,0.32)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 36px 84px rgba(0,0,0,0.34)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 40px 96px rgba(0,0,0,0.36)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 46px 110px rgba(0,0,0,0.38)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 52px 124px rgba(0,0,0,0.40)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 60px 140px rgba(0,0,0,0.42)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 68px 160px rgba(0,0,0,0.44)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 76px 180px rgba(0,0,0,0.46)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 86px 208px rgba(0,0,0,0.48)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 96px 236px rgba(0,0,0,0.50)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 108px 266px rgba(0,0,0,0.52)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 120px 300px rgba(0,0,0,0.54)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 134px 340px rgba(0,0,0,0.56)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 148px 380px rgba(0,0,0,0.58)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 164px 430px rgba(0,0,0,0.60)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 180px 480px rgba(0,0,0,0.62)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 198px 540px rgba(0,0,0,0.64)',
      '0px 1px 0px rgba(0,0,0,0.06), 0px 216px 600px rgba(0,0,0,0.66)',
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: backgroundDefault,
            backgroundImage: isDark
              ? 'radial-gradient(1200px 800px at 20% 0%, rgba(0,120,212,0.14) 0%, rgba(0,0,0,0) 55%), radial-gradient(1000px 700px at 80% 20%, rgba(91,214,255,0.10) 0%, rgba(0,0,0,0) 55%)'
              : 'radial-gradient(1200px 800px at 20% 0%, rgba(0,120,212,0.14) 0%, rgba(0,0,0,0) 60%), radial-gradient(1000px 700px at 80% 20%, rgba(0,103,192,0.10) 0%, rgba(0,0,0,0) 60%)',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed',
          },
          '*': {
            boxSizing: 'border-box',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${borderColor}`,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? 'rgba(20,22,26,0.68)' : 'rgba(255,255,255,0.72)',
            backdropFilter: 'blur(18px)',
            borderBottom: `1px solid ${borderColor}`,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? 'rgba(20,22,26,0.78)' : 'rgba(255,255,255,0.82)',
            backdropFilter: 'blur(18px)',
            borderRight: `1px solid ${borderColor}`,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            paddingInline: 14,
            paddingBlock: 8,
          },
          contained: {
            boxShadow: 'none',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: surfaceElevated,
            backdropFilter: 'blur(14px)',
          },
          notchedOutline: {
            borderColor,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 16,
            backgroundColor: surfaceBase,
            backgroundImage: isDark
              ? 'radial-gradient(900px 500px at 20% 0%, rgba(0,120,212,0.12) 0%, rgba(0,0,0,0) 60%)'
              : 'radial-gradient(900px 500px at 20% 0%, rgba(0,120,212,0.10) 0%, rgba(0,0,0,0) 60%)',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            border: `1px solid ${borderColor}`,
            backgroundColor: surfaceElevated,
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            boxShadow: 'none',
            border: `1px solid ${borderColor}`,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 14,
            border: `1px solid ${borderColor}`,
            backgroundColor: surfaceBase,
            backgroundImage: isDark
              ? 'radial-gradient(700px 320px at 20% 0%, rgba(0,120,212,0.10) 0%, rgba(0,0,0,0) 60%)'
              : 'radial-gradient(700px 320px at 20% 0%, rgba(0,120,212,0.08) 0%, rgba(0,0,0,0) 60%)',
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            marginInline: 6,
            marginBlock: 2,
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            marginInline: 8,
            marginBlock: 2,
          },
        },
      },
    },
  })
}
