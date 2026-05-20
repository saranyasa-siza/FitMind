import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import AuthPage from './pages/AuthPage'
import OnboardingPage from './pages/OnboardingPage'
import Dashboard from './pages/Dashboard'
import WorkoutsPage from './pages/WorkoutsPage'
import CaloriesPage from './pages/CaloriesPage'
import AIPlanPage from './pages/AIPlanPage'
import DietPage from './pages/DietPage'
import ProgressPage from './pages/ProgressPage'
import HydrationPage from './pages/HydrationPage'
import AIChatPage from './pages/AIChatPage'
import SettingsPage from './pages/SettingsPage'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/auth" replace />
}

function AppRoutes() {
  const { user, profile } = useAuth()

  return (
    <Routes>
      <Route path="/auth" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
      <Route path="/onboarding" element={
        <ProtectedRoute>
          {profile?.onboarded ? <Navigate to="/dashboard" replace /> : <OnboardingPage />}
        </ProtectedRoute>
      } />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="workouts" element={<WorkoutsPage />} />
        <Route path="calories" element={<CaloriesPage />} />
        <Route path="ai-plan" element={<AIPlanPage />} />
        <Route path="diet" element={<DietPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="hydration" element={<HydrationPage />} />
        <Route path="ai-chat" element={<AIChatPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1a1a2e', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
