import { useState, useMemo } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const NAV_ITEMS = [
  {
    to: '/dashboard',
    icon: '📊',
    label: 'Dashboard',
    desc: 'Study metrics & progress charts',
    tags: ['dashboard', 'stats', 'analytics', 'hours', 'charts', 'overview']
  },
  {
    to: '/register',
    icon: '📋',
    label: 'Sports & Academic Form',
    desc: 'Form validation & student registrations',
    tags: ['sports', 'academic', 'form', 'registration', 'cricket', 'football', 'hackathon', 'symposium', 'validation']
  },
  {
    to: '/noticeboard',
    icon: '📌',
    label: 'Notice Board',
    desc: 'Campus circulars & exam countdown',
    tags: ['notice', 'board', 'exams', 'circulars', 'events', 'deadlines']
  },
  {
    to: '/match',
    icon: '🤝',
    label: 'Study Match',
    desc: 'Peer study partner finder',
    tags: ['study', 'match', 'peer', 'buddy', 'partner', 'subject']
  },
  {
    to: '/tasks',
    icon: '✅',
    label: 'Tasks',
    desc: 'To-do list & assignment tracker',
    tags: ['tasks', 'todo', 'assignments', 'homework', 'planner']
  },
  {
    to: '/notes',
    icon: '📝',
    label: 'Notes',
    desc: 'Collaborative study notes',
    tags: ['notes', 'docs', 'summaries', 'revision', 'lectures']
  },
  {
    to: '/discuss',
    icon: '💬',
    label: 'Discussion',
    desc: 'Student doubt forum & community',
    tags: ['discuss', 'forum', 'doubts', 'questions', 'community']
  },
  {
    to: '/flashcards',
    icon: '🎴',
    label: 'Flashcards',
    desc: 'Interactive 3D revision flip cards',
    tags: ['flashcards', 'revision', 'memory', 'quiz', 'cards']
  },
  {
    to: '/pomodoro',
    icon: '⏱️',
    label: 'Pomodoro',
    desc: 'Focus timer (25m study / 5m break)',
    tags: ['pomodoro', 'timer', 'focus', 'clock', 'productivity']
  },
  {
    to: '/problems',
    icon: '🧑‍🎓',
    label: 'Anon Problems',
    desc: 'Anonymous campus advice board',
    tags: ['problems', 'anonymous', 'advice', 'counseling', 'hostel']
  },
  {
    to: '/skillswap',
    icon: '🔄',
    label: 'Skill Swap',
    desc: 'Peer skill barter system',
    tags: ['skill', 'swap', 'teach', 'learn', 'barter', 'exchange']
  }
]

export default function Sidebar(){
  const { user, logout, toggleTheme, streak } = useApp()
  const toast = useToast()
  const navigate = useNavigate()
  const name = user?.name || 'Guest'

  const [searchQuery, setSearchQuery] = useState('')

  function handleLogout(){
    logout()
    toast.info('Logged out successfully. See you soon!')
    navigate('/login')
  }

  // Filter sidebar items according to search query
  const filteredNavItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return NAV_ITEMS

    return NAV_ITEMS.filter((item) => {
      const matchLabel = item.label.toLowerCase().includes(q)
      const matchDesc = item.desc ? item.desc.toLowerCase().includes(q) : false
      const matchRoute = item.to.toLowerCase().includes(q)
      const matchTags = item.tags ? item.tags.some((tag) => tag.toLowerCase().includes(q)) : false
      return matchLabel || matchDesc || matchRoute || matchTags
    })
  }, [searchQuery])

  function handleKeyDown(e){
    if (e.key === 'Escape') {
      setSearchQuery('')
    } else if (e.key === 'Enter' && filteredNavItems.length > 0) {
      navigate(filteredNavItems[0].to)
      setSearchQuery('')
    }
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <h1>CampusConnect</h1>
        <span>Study & Build Together</span>
      </div>

      <div className="streak-badge">
        <span className="flame">🔥</span>
        <div><span className="num">{streak.count}</span> <span className="lbl">day streak</span></div>
      </div>

      {/* SEARCH BAR FOR SIDEBAR COMPONENTS */}
      <div className="sidebar-search-container">
        <div className="sidebar-search-inner">
          <span className="sidebar-search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="sidebar-search-input"
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Search sidebar components"
          />
          {searchQuery && (
            <button
              type="button"
              className="sidebar-search-clear"
              onClick={() => setSearchQuery('')}
              title="Clear search"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="sidebar-search-meta">
            <span>{filteredNavItems.length} {filteredNavItems.length === 1 ? 'component' : 'components'} found</span>
            <button
              type="button"
              className="sidebar-search-reset"
              onClick={() => setSearchQuery('')}
            >
              Clear
            </button>
          </div>
        )}
      </div>

      <nav className="tabs">
        {filteredNavItems.length > 0 ? (
          filteredNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => 'tab-btn' + (isActive ? ' active' : '')}
              onClick={() => {
                // If searched, clear or keep as appropriate
              }}
            >
              <span className="ico">{item.icon}</span>
              <div className="tab-text-wrap">
                <span className="label">{item.label}</span>
                {searchQuery.trim() && item.desc && (
                  <span className="tab-subtext">{item.desc}</span>
                )}
              </div>
            </NavLink>
          ))
        ) : (
          <div className="sidebar-no-results">
            <span className="no-res-icon">🔎</span>
            <p>No components found for "<b>{searchQuery}</b>"</p>
            <div className="suggestion-chips">
              <span className="chips-title">Popular:</span>
              <button
                type="button"
                className="chip-btn"
                onClick={() => setSearchQuery('sports')}
              >
                Sports
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => setSearchQuery('academic')}
              >
                Academic
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => setSearchQuery('tasks')}
              >
                Tasks
              </button>
              <button
                type="button"
                className="chip-btn"
                onClick={() => setSearchQuery('notes')}
              >
                Notes
              </button>
            </div>
          </div>
        )}
      </nav>

      <div className="theme-toggle">
        <span>Dark mode</span>
        <button className="switch" onClick={toggleTheme} aria-label="Toggle dark mode" />
      </div>

      <div className="account-box">
        <div className="ab-avatar">{name.trim().charAt(0).toUpperCase() || '?'}</div>
        <div className="ab-info">
          <div className="ab-name">{name}</div>
          <button type="button" className="ab-logout link-inline-btn muted" onClick={handleLogout}>Log out</button>
        </div>
      </div>
    </aside>
  )
}
