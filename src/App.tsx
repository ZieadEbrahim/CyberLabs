import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import ErrorBoundary from '@/components/ErrorBoundary'
import PageLoader from '@/components/layout/PageLoader'
import CloudSync from '@/components/CloudSync'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import RequireAuth from '@/components/auth/RequireAuth'
import RequireAdmin from '@/components/auth/RequireAdmin'

const Home = lazy(() => import('@/pages/Home'))
const ProfileLayout = lazy(() => import('@/pages/ProfileLayout'))
const ProfileOverview = lazy(() => import('@/pages/profile/ProfileOverview'))
const ProfileAchievements = lazy(() => import('@/pages/profile/ProfileAchievements'))
const ProfileLeaderboard = lazy(() => import('@/pages/profile/ProfileLeaderboard'))
const ProfileSettings = lazy(() => import('@/pages/profile/ProfileSettings'))
const SessionsIndex = lazy(() => import('@/pages/SessionsIndex'))
const LabsIndex = lazy(() => import('@/pages/LabsIndex'))
const LabSessionPage = lazy(() => import('@/pages/LabSessionPage'))
const ResourcesIndex = lazy(() => import('@/pages/ResourcesIndex'))
const ResourceSessionPage = lazy(() => import('@/pages/ResourceSessionPage'))
const Session1 = lazy(() => import('@/pages/Session1'))
const Session2 = lazy(() => import('@/pages/Session2'))
const Session3 = lazy(() => import('@/pages/Session3'))
const Login = lazy(() => import('@/pages/Login'))
const Signup = lazy(() => import('@/pages/Signup'))
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'))
const ResetPassword = lazy(() => import('@/pages/ResetPassword'))
const VerifyEmail = lazy(() => import('@/pages/VerifyEmail'))
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'))
const AdminOverview = lazy(() => import('@/pages/admin/AdminOverview'))
const AdminSessions = lazy(() => import('@/pages/admin/AdminSessions'))
const AdminStudents = lazy(() => import('@/pages/admin/AdminStudents'))
const AdminGroups = lazy(() => import('@/pages/admin/AdminGroups'))
const AdminLeaderboard = lazy(() => import('@/pages/admin/AdminLeaderboard'))
const AdminInstructors = lazy(() => import('@/pages/admin/AdminInstructors'))
const NotFound = lazy(() => import('@/pages/NotFound'))

const TITLES: Record<string, string> = {
  '/': 'CyberLabs - Hands-on Cybersecurity Training',
  '/profile': 'Your Profile · CyberLabs',
  '/profile/achievements': 'Achievements · CyberLabs',
  '/profile/leaderboard': 'Leaderboard · CyberLabs',
  '/profile/settings': 'Settings · CyberLabs',
  '/sessions': 'Sessions · CyberLabs',
  '/labs': 'Labs · CyberLabs',
  '/labs/session-1': 'Session 1 Labs · CyberLabs',
  '/labs/session-2': 'Session 2 Labs · CyberLabs',
  '/labs/session-3': 'Session 3 Labs · CyberLabs',
  '/resources': 'Resources · CyberLabs',
  '/resources/session-1': 'Session 1 Resources · CyberLabs',
  '/resources/session-2': 'Session 2 Resources · CyberLabs',
  '/resources/session-3': 'Session 3 Resources · CyberLabs',
  '/session-1': 'Session 1: Introduction to Networking · CyberLabs',
  '/session-2': 'Session 2: Linux Fundamentals & Core Command Line · CyberLabs',
  '/session-3': 'Session 3: Windows Fundamentals & Privilege Escalation · CyberLabs',
  '/login': 'Sign In · CyberLabs',
  '/signup': 'Create Account · CyberLabs',
  '/forgot-password': 'Reset Password · CyberLabs',
  '/reset-password': 'Choose New Password · CyberLabs',
  '/verify-email': 'Verify Email · CyberLabs',
  '/admin/overview': 'Admin · Overview · CyberLabs',
  '/admin/sessions': 'Admin · Sessions · CyberLabs',
  '/admin/students': 'Admin · Students · CyberLabs',
  '/admin/groups': 'Admin · Groups · CyberLabs',
  '/admin/leaderboard': 'Admin · Leaderboard · CyberLabs',
  '/admin/instructors': 'Admin · Instructors · CyberLabs',
}
const NOT_FOUND_TITLE = 'Page Not Found · CyberLabs'

function App() {
  const location = useLocation()

  useEffect(() => {
    document.title = TITLES[location.pathname] ?? NOT_FOUND_TITLE
  }, [location.pathname])

  return (
    <ThemeProvider>
    <AuthProvider>
      {/* Mounted once, outside the per-route ErrorBoundary below, so its
          "merge cloud + local progress on sign-in" logic runs once per
          sign-in rather than re-running on every navigation. */}
      <CloudSync />
      {/* key={pathname} remounts the boundary (and clears its error state) on
          every navigation, so a crash on one page doesn't permanently lock out
          the rest of the app - leaving and coming back gives it a fresh try. */}
      <ErrorBoundary key={location.pathname}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route
              path="/profile"
              element={
                <RequireAuth>
                  <ProfileLayout />
                </RequireAuth>
              }
            >
              <Route index element={<ProfileOverview />} />
              <Route path="achievements" element={<ProfileAchievements />} />
              <Route path="leaderboard" element={<ProfileLeaderboard />} />
              <Route path="settings" element={<ProfileSettings />} />
            </Route>
            <Route
              path="/sessions"
              element={
                <RequireAuth>
                  <SessionsIndex />
                </RequireAuth>
              }
            />
            <Route
              path="/labs"
              element={
                <RequireAuth>
                  <LabsIndex />
                </RequireAuth>
              }
            />
            <Route
              path="/labs/:sessionId"
              element={
                <RequireAuth>
                  <LabSessionPage />
                </RequireAuth>
              }
            />
            <Route
              path="/resources"
              element={
                <RequireAuth>
                  <ResourcesIndex />
                </RequireAuth>
              }
            />
            <Route
              path="/resources/:sessionId"
              element={
                <RequireAuth>
                  <ResourceSessionPage />
                </RequireAuth>
              }
            />
            <Route
              path="/session-1"
              element={
                <RequireAuth>
                  <Session1 />
                </RequireAuth>
              }
            />
            <Route
              path="/session-2"
              element={
                <RequireAuth>
                  <Session2 />
                </RequireAuth>
              }
            />
            <Route
              path="/session-3"
              element={
                <RequireAuth>
                  <Session3 />
                </RequireAuth>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<AdminOverview />} />
              <Route path="sessions" element={<AdminSessions />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="groups" element={<AdminGroups />} />
              <Route path="leaderboard" element={<AdminLeaderboard />} />
              <Route path="instructors" element={<AdminInstructors />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </AuthProvider>
    </ThemeProvider>
  )
}

export default App
