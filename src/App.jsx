import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AppLayout from './components/AppLayout.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import PageLoader from './components/PageLoader.jsx'

// Route-based code splitting (lazy loading) across all 3 team members' modules
const Login = lazy(() => import('./pages/Login.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const RegistrationForm = lazy(() => import('./pages/RegistrationForm.jsx'))
const NoticeBoard = lazy(() => import('./pages/NoticeBoard.jsx'))
const StudyMatch = lazy(() => import('./pages/StudyMatch.jsx'))
const Tasks = lazy(() => import('./pages/Tasks.jsx'))
const Notes = lazy(() => import('./pages/Notes.jsx'))
const Discussion = lazy(() => import('./pages/Discussion.jsx'))
const Flashcards = lazy(() => import('./pages/Flashcards.jsx'))
const Pomodoro = lazy(() => import('./pages/Pomodoro.jsx'))
const AnonProblems = lazy(() => import('./pages/AnonProblems.jsx'))
const SkillSwap = lazy(() => import('./pages/SkillSwap.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="register" element={<RegistrationForm />} />
            <Route path="register/:category" element={<RegistrationForm />} />
            <Route path="noticeboard" element={<NoticeBoard />} />
            <Route path="match" element={<StudyMatch />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="tasks/:status" element={<Tasks />} />
            <Route path="notes" element={<Notes />} />
            <Route path="notes/:subject" element={<Notes />} />
            <Route path="discuss" element={<Discussion />} />
            <Route path="discuss/:postId" element={<Discussion />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="flashcards/:deck" element={<Flashcards />} />
            <Route path="pomodoro" element={<Pomodoro />} />
            <Route path="problems" element={<AnonProblems />} />
            <Route path="skillswap" element={<SkillSwap />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
