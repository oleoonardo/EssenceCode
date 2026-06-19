import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AccessibilityProvider } from './contexts/AccessibilityContext'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/admin/AdminRoute'
import AccessibilityWidget from './components/AccessibilityWidget'
import Home from './pages/Home'

const Login = lazy(() => import('./pages/Login'))
const Cadastro = lazy(() => import('./pages/Cadastro'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Acessibilidade = lazy(() => import('./pages/Acessibilidade'))
const ModulePlayer = lazy(() => import('./pages/ModulePlayer'))
const ModuleConcluded = lazy(() => import('./pages/ModuleConcluded'))
const AdminModuleList = lazy(() => import('./pages/admin/AdminModuleList'))
const AdminModuleEditor = lazy(() => import('./pages/admin/AdminModuleEditor'))
const AdminModulePreview = lazy(() => import('./pages/admin/AdminModulePreview'))
const PreviewStep = lazy(() => import('./pages/PreviewStep'))

function PageLoader() {
  return <div className="min-h-screen bg-[#0F172A]" />
}

export default function App() {
  return (
    <BrowserRouter>
      <AccessibilityProvider>
        <AuthProvider>
          <AccessibilityWidget />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/cadastro" element={<Cadastro />} />
              <Route path="/acessibilidade" element={<Acessibilidade />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/modulos/:moduleId/etapas/:stepNumber"
                element={
                  <ProtectedRoute>
                    <ModulePlayer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/modulos/:moduleId/concluido"
                element={
                  <ProtectedRoute>
                    <ModuleConcluded />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/modulos"
                element={<AdminRoute><AdminModuleList /></AdminRoute>}
              />
              <Route
                path="/admin/modulos/:moduleId/editar"
                element={<AdminRoute><AdminModuleEditor /></AdminRoute>}
              />
              <Route
                path="/admin/modulos/:moduleId/preview/etapa/:stepNumber"
                element={<AdminRoute><AdminModulePreview /></AdminRoute>}
              />
              <Route path="/preview/etapa/:stepNumber" element={<PreviewStep />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </AccessibilityProvider>
    </BrowserRouter>
  )
}
