import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, isGuest, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
        <span className="text-[#8b949e] text-lg">Carregando…</span>
      </div>
    )
  }

  if (!user && !isGuest) {
    return <Navigate to="/login" replace />
  }

  return children
}