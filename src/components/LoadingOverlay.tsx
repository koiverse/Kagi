import { useEffect, useRef, useState } from 'react'
import { Box, Paper, Typography } from '@mui/material'

type LoadingOverlayProps = {
  open: boolean
  minDurationMs?: number
  message?: string
}

const defaultGifUrl = new URL('../assets/loading.gif', import.meta.url).href
const getGifUrl = () => localStorage.getItem('kagiLoadingGif') || defaultGifUrl

export const LoadingOverlay = ({ open, minDurationMs = 5000, message }: LoadingOverlayProps) => {
  const sinceRef = useRef(0)
  const [forcedOpen, setForcedOpen] = useState(false)

  useEffect(() => {
    if (open) {
      sinceRef.current = Date.now()
      setTimeout(() => setForcedOpen(true), 0)
    } else {
      const elapsed = Date.now() - sinceRef.current
      const remaining = Math.max(0, minDurationMs - elapsed)
      if (remaining > 0) {
        const id = setTimeout(() => setForcedOpen(false), remaining)
        return () => clearTimeout(id)
      } else {
        setTimeout(() => setForcedOpen(false), 0)
      }
    }
  }, [open, minDurationMs])

  if (!forcedOpen) return null

  return (
    <Box sx={{ position: 'fixed', inset: 0, zIndex: (t) => t.zIndex.modal + 2, display: 'grid', placeItems: 'center' }}>
      <Paper
        elevation={0}
        sx={(t) => ({
          p: 3,
          borderRadius: 4,
          backdropFilter: 'blur(18px)',
          backgroundColor: t.palette.mode === 'dark' ? 'rgba(20,22,26,0.72)' : 'rgba(255,255,255,0.92)',
        })}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 136, height: 136, display: 'grid', placeItems: 'center' }}>
            <img
              src={getGifUrl()}
              alt="Loading"
              style={{ maxWidth: '100%', maxHeight: '100%' }}
              onError={(e) => {
                const img = e.target as HTMLImageElement
                if (img.src !== defaultGifUrl) img.src = defaultGifUrl
              }}
            />
          </Box>
          {message && <Typography variant="body2" color="text.secondary">{message}</Typography>}
        </Box>
      </Paper>
    </Box>
  )
}
