import { useEffect, useState, lazy, Suspense } from 'react'
import { Box, CircularProgress } from '@mui/material'
import { useVaultStore } from './store/vaultStore'
import { LoadingOverlay } from './components/LoadingOverlay'

const AuthScreen = lazy(() => import('./components/AuthScreen').then(module => ({ default: module.AuthScreen })))
const Dashboard = lazy(() => import('./components/Dashboard').then(module => ({ default: module.Dashboard })))

function App() {
  const { checkVault, isUnlocked } = useVaultStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      await checkVault()
      setLoading(false)
    }
    init()
  }, [checkVault])

  return (
    <Suspense fallback={
      <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    }>
      {loading && <LoadingOverlay open={true} message="Loading Kagi" />}
      {!isUnlocked ? <AuthScreen /> : <Dashboard />}
    </Suspense>
  )
}

export default App
