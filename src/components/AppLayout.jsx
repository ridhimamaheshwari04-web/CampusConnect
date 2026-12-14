import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import { useApp } from '../context/AppContext.jsx'

/*
 * The shell every protected page renders inside: sidebar on the
 * left, the active nested route's page on the right via <Outlet/>.
 * This is the "nested routes" layout pattern - App.jsx mounts this
 * once at "/", and every child route (dashboard, tasks, notes...)
 * swaps out only the <Outlet/> content.
 */
export default function AppLayout(){
  const { updateStreak } = useApp()

  // Count today's visit toward the streak once, when the
  // authenticated shell first mounts.
  useEffect(() => {
    updateStreak()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="app">
      <Sidebar />
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
