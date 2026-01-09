import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { ThemeProvider, CssBaseline, useMediaQuery } from '@mui/material'
import { createAppTheme } from './theme'
import './index.css'
import { TitleBar } from './components/TitleBar'
import { LoadingOverlay } from './components/LoadingOverlay'
import { useVaultStore } from './store/vaultStore'

export function Root() {
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)')
  const theme = React.useMemo(() => createAppTheme(prefersDarkMode ? 'dark' : 'light'), [prefersDarkMode])
  const { overlayOpen, overlayMessage, overlayMinMs } = useVaultStore()

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TitleBar />
      <LoadingOverlay open={overlayOpen} message={overlayMessage} minDurationMs={overlayMinMs} />
      <App />
    </ThemeProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
