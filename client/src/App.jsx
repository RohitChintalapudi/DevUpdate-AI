import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import LoadingSpinner from './components/common/LoadingSpinner'
import DashboardLayout from './layouts/DashboardLayout'
import { useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import NotFound from './pages/NotFound'
import Overview from './pages/dashboard/Overview'
import Repositories from './pages/dashboard/Repositories'
import RepositoryDetails from './pages/dashboard/RepositoryDetails'
import Dependencies from './pages/dashboard/Dependencies'
import UpdateIntelligence from './pages/dashboard/UpdateIntelligence'
import DependencyUpdates from './pages/dashboard/DependencyUpdates'
import RepositoryUpdateDetails from './pages/dashboard/RepositoryUpdateDetails'
import DependencyUpdateDetail from './pages/dashboard/DependencyUpdateDetail'
import Vulnerabilities from './pages/dashboard/Vulnerabilities'
import ReleaseRadar from './pages/dashboard/ReleaseRadar'
import AiOverview from './pages/dashboard/AiOverview'
import AnalysisDetail from './pages/dashboard/AnalysisDetail'
import Recommendations from './pages/dashboard/Recommendations'
import ResearchLibrary from './pages/dashboard/ResearchLibrary'
import RepositoryChat from './pages/dashboard/RepositoryChat'
import Memory from './pages/dashboard/Memory'
import History from './pages/dashboard/History'
import Feedback from './pages/dashboard/Feedback'
import Notifications from './pages/dashboard/Notifications'
import Reports from './pages/dashboard/Reports'
import Settings from './pages/dashboard/Settings'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingSpinner size="lg" label="Preparing your workspace…" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  return children
}

function LandingRoute() {
  const location = useLocation()
  if (location.search.includes('github=')) {
    return <Navigate to={`/dashboard/repositories${location.search}`} replace />
  }
  return <Landing />
}

const routeTitles = {
  '/': 'Dependency Intelligence',
  '/login': 'Sign in',
  '/signup': 'Create account',
  '/forgot-password': 'Reset password',
  '/dashboard': 'Overview',
  '/dashboard/repositories': 'Repositories',
  '/dashboard/dependencies': 'Dependencies',
  '/dashboard/intelligence': 'Update intelligence',
  '/dashboard/updates': 'Dependency updates',
  '/dashboard/vulnerabilities': 'Vulnerabilities',
  '/dashboard/radar': 'Release radar',
  '/dashboard/ai': 'AI overview',
  '/dashboard/ai/research': 'Research library',
  '/dashboard/ai/chat': 'Repository chat',
  '/dashboard/recommendations': 'Recommendations',
  '/dashboard/memory': 'Memento',
  '/dashboard/history': 'History',
  '/dashboard/feedback': 'Feedback',
  '/dashboard/notifications': 'Notifications',
  '/dashboard/reports': 'Reports',
  '/dashboard/settings': 'Settings',
}

function titleForPath(pathname) {
  if (routeTitles[pathname]) return routeTitles[pathname]
  if (pathname.startsWith('/dashboard/repositories/')) return 'Repository details'
  if (pathname.startsWith('/dashboard/updates/repository/')) return 'Repository update details'
  if (pathname.startsWith('/dashboard/updates/')) return 'Update details'
  if (pathname.startsWith('/dashboard/ai/analysis/')) return 'AI analysis'
  if (pathname.startsWith('/dashboard/')) return 'Dashboard'
  return 'Page not found'
}

export default function App() {
  const location = useLocation()

  useEffect(() => {
    document.title = `${titleForPath(location.pathname)} · DevUpdate AI`
  }, [location.pathname])

  return (
    <Routes>
      <Route path="/" element={<LandingRoute />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Overview />} />
        <Route path="repositories" element={<Repositories />} />
        <Route path="repositories/:id" element={<RepositoryDetails />} />
        <Route path="dependencies" element={<Dependencies />} />
        <Route path="intelligence" element={<UpdateIntelligence />} />
        <Route path="updates" element={<DependencyUpdates />} />
        <Route path="updates/repository/:repositoryId" element={<RepositoryUpdateDetails />} />
        <Route path="updates/:dependencyId" element={<DependencyUpdateDetail />} />
        <Route path="vulnerabilities" element={<Vulnerabilities />} />
        <Route path="radar" element={<ReleaseRadar />} />
        <Route path="ai" element={<AiOverview />} />
        <Route path="ai/analysis/:analysisId" element={<AnalysisDetail />} />
        <Route path="ai/research" element={<ResearchLibrary />} />
        <Route path="ai/chat" element={<RepositoryChat />} />
        <Route path="recommendations" element={<Recommendations />} />
        <Route path="memory" element={<Memory />} />
        <Route path="history" element={<History />} />
        <Route path="feedback" element={<Feedback />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
