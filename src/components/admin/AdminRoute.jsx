import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg">
      <p className="text-white/60 text-lg">Verificando acesso…</p>
    </div>
  )
}

export default function AdminRoute({ children }) {
  const { user, role, loading, isGuest } = useAuth()

  if (loading) return <LoadingScreen />
  if (!user || isGuest || role !== 'educador') return <Navigate to="/dashboard" replace />
  return children
}
