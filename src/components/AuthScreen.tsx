import { useState } from 'react'
import { Box, Button, TextField, Typography, Paper, Alert, Divider } from '@mui/material'
import { useVaultStore } from '../store/vaultStore'
import { motion } from 'framer-motion'
import { LoadingOverlay } from './LoadingOverlay'

export const AuthScreen = () => {
  const { hasVault, createVault, unlock, showOverlay, hideOverlay } = useVaultStore()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      showOverlay(hasVault ? 'Unlocking vault' : 'Creating vault', 5000)
      if (hasVault) {
        await unlock(password)
      } else {
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters')
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match')
        }
        await createVault(password)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      hideOverlay()
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
      }}
    >
      <LoadingOverlay open={loading} message={hasVault ? 'Unlocking vault' : 'Creating vault'} />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper
          elevation={2}
          sx={{
            p: 3,
            width: 'min(420px, 92vw)',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            borderRadius: 3,
            backgroundColor: 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(18px)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: -0.2 }}>
              Kagi
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {hasVault ? 'Unlock' : 'Create'}
            </Typography>
          </Box>
          <Divider sx={{ opacity: 0.7 }} />
          <Typography variant="body2" color="text.secondary">
            {hasVault ? 'Enter your master password to unlock your vault.' : 'Create a master password to secure your vault.'}
          </Typography>

          {error && <Alert severity="error" variant="filled">{error}</Alert>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <TextField
              label="Master password"
              type="password"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            {!hasVault && (
              <TextField
                label="Confirm password"
                type="password"
                fullWidth
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            )}
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading || !password}
              sx={{ mt: 1, height: 44, borderRadius: 2.5 }}
            >
              {loading ? 'Working…' : hasVault ? 'Unlock vault' : 'Create vault'}
            </Button>
          </form>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Local-first storage
            </Typography>
            <Typography variant="caption" color="text.secondary">
              AES-256-GCM
            </Typography>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  )
}
