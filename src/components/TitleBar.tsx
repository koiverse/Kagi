import { useEffect, useState } from 'react'
import { Box, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import { Close, Minimize, CropSquare } from '@mui/icons-material'

const TITLEBAR_HEIGHT = 32

export const TitleBar = () => {
  const [isMax, setIsMax] = useState(false)

  useEffect(() => {
    let mounted = true
    window.electronAPI.windowIsMaximized().then((v) => {
      if (mounted) setIsMax(v)
    })
    return () => {
      mounted = false
    }
  }, [])

  const handleMinimize = async () => {
    await window.electronAPI.windowMinimize()
  }

  const handleToggleMaximize = async () => {
    const v = await window.electronAPI.windowToggleMaximize()
    setIsMax(v)
  }

  const handleClose = async () => {
    await window.electronAPI.windowClose()
  }

  return (
    <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: (theme) => theme.zIndex.tooltip + 1 }}>
      <Paper
        elevation={0}
        className="titlebar"
        sx={(theme) => ({
          height: TITLEBAR_HEIGHT,
          borderRadius: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 1,
          backdropFilter: 'blur(16px)',
          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(20,22,26,0.78)' : 'rgba(255,255,255,0.88)',
          borderBottom: `1px solid ${theme.palette.divider}`,
        })}
        onDoubleClick={handleToggleMaximize}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 8, px: 1 }}>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>Kagi Password Manager</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Minimize">
            <IconButton className="no-drag" size="small" onClick={handleMinimize} sx={{ mx: 0.5 }}>
              <Minimize fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={isMax ? 'Restore' : 'Maximize'}>
            <IconButton className="no-drag" size="small" onClick={handleToggleMaximize} sx={{ mx: 0.5 }}>
              <CropSquare fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Close">
            <IconButton className="no-drag" size="small" onClick={handleClose} sx={{ mx: 0.5, color: 'error.main' }}>
              <Close fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>
    </Box>
  )
}
