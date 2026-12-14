import { Navigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

/*
 * Wraps any route that requires a logged-in user. If there's no
 * user in context (nobody logged in / signed up / continued as
 * guest yet), it redirects to "/login" instead of rendering the
 * protected content — the same job the old auth-guard snippet at
 * the top of script.js used to do with window.location.href.
 */
export default function ProtectedRoute({ children }){
  const { user } = useApp()
  if(!user){
    return <Navigate to="/login" replace />
  }
  return children
}
