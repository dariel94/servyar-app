import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { pb } from '../lib/pocketbase'
import { useAuth } from '../hooks/useAuth'

export default function AuthGuard() {
  const { isAuthenticated, logout } = useAuth()

  useEffect(() => {
    if (!pb.authStore.isValid) return
    // requestKey: null disables auto-cancellation — required because React 18 StrictMode
    // mounts twice, and the SDK would otherwise cancel the first call, triggering logout.
    pb.collection('users').authRefresh({ requestKey: null }).catch((err) => {
      // Only force-logout on a real server rejection (401), not on network errors
      // or SDK cancellations (status 0).
      if (err?.status === 401) logout()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Outlet />
}
