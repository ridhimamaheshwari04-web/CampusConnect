import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import Chart from 'chart.js/auto'
import { useSelector } from 'react-redux'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import AsyncStateView from '../components/ui/AsyncStateView.jsx'
import { fetchStudyQuotes } from '../services/campusApi.js'

const TIME_RANGE_OPTIONS = [
  { value: '7', label: 'Last 7 Days View', icon: '📅' },
  { value: '14', label: 'Last 14 Days View', icon: '🗓️' },
  { value: '30', label: 'Last 30 Days View', icon: '📆' },
]

export const StatCard = React.memo(function StatCard({ value, label }) {
  return (
    <article className="stat">
      <div className="val">{value}</div>
      <div className="lbl">{label}</div>
    </article>
  )
})

export default function Dashboard() {
  const tasks = useSelector((state) => state.tasks.items)
  const sessions = useSelector((state) => state.pomodoro.sessions)
  const streak = useSelector((state) => state.auth.streak)
  const pieCanvasRef = useRef(null)
  const barCanvasRef = useRef(null)
  const pieChartRef = useRef(null)
  const barChartRef = useRef(null)
  const quoteAbortRef = useRef(null)

  const [searchSubject, setSearchSubject] = useState('')
  const [timeRange, setTimeRange] = useState('7')
  const [quotesState, setQuotesState] = useState({ status: 'loading', items: [], error: '' })

  const loadStudyQuotes = useCallback(async () => {
    quoteAbortRef.current?.abort()
    const controller = new AbortController()
    quoteAbortRef.current = controller

    setQuotesState({ status: 'loading', items: [], error: '' })
    try {
      const items = await fetchStudyQuotes(3, { signal: controller.signal })
      setQuotesState({ status: 'success', items, error: '' })
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError') return
      setQuotesState({
        status: 'error',
        items: [],
        error: err.message || 'Unable to fetch daily study quotes.',
      })
    }
  }, [])

  useEffect(() => {
    loadStudyQuotes()
    return () => quoteAbortRef.current?.abort()
  }, [loadStudyQuotes])

  const filteredSessions = useMemo(() => {
    const q = searchSubject.trim().toLowerCase()
    return sessions.filter((s) => !q || s.subject.toLowerCase().includes(q))
  }, [sessions, searchSubject])

  const totalMinutes = useMemo(
    () => filteredSessions.reduce((a, s) => a + s.minutes, 0),
    [filteredSessions]
  )
  const doneTasks = useMemo(() => tasks.filter((t) => t.done).length, [tasks])

  useEffect(() => {
    if (!pieCanvasRef.current || !barCanvasRef.current) return

    const bySubject = {}
    filteredSessions.forEach((s) => {
      bySubject[s.subject] = (bySubject[s.subject] || 0) + s.minutes
    })
    const subjLabels = Object.keys(bySubject)
    const subjData = Object.values(bySubject)

    const rangeDays = parseInt(timeRange, 10) || 7
    const days = []
    for (let i = rangeDays - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      days.push(d.toISOString().slice(0, 10))
    }
    const byDay = days.map((d) =>
      filteredSessions.filter((s) => s.date === d).reduce((a, s) => a + s.minutes, 0)
    )

    const palette = [
      '#E8A33D',
      '#7A9B76',
      '#C15B4A',
      '#5C6684',
      '#F6D9A6',
      '#1B2A4A',
      '#8FBF89',
      '#93c5fd',
    ]
    const inkColor = getComputedStyle(document.documentElement).getPropertyValue('--ink') || '#1B2A4A'

    pieChartRef.current?.destroy()
    pieChartRef.current = new Chart(pieCanvasRef.current, {
      type: 'pie',
      data: {
        labels: subjLabels.length ? subjLabels : ['No data yet'],
        datasets: [{ data: subjData.length ? subjData : [1], backgroundColor: palette }],
      },
      options: { plugins: { legend: { position: 'bottom', labels: { color: inkColor } } } },
    })

    barChartRef.current?.destroy()
    barChartRef.current = new Chart(barCanvasRef.current, {
      type: 'bar',
      data: {
        labels: days.map((d) => d.slice(5)),
        datasets: [{ label: 'Minutes studied', data: byDay, backgroundColor: '#E8A33D', borderRadius: 6 }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: { x: { ticks: { color: inkColor } }, y: { ticks: { color: inkColor } } },
      },
    })

    return () => {
      pieChartRef.current?.destroy()
      barChartRef.current?.destroy()
    }
  }, [filteredSessions, timeRange])

  return (
    <section aria-labelledby="dashboard-heading">
      <header className="panel-head">
        <h2 id="dashboard-heading">Progress Dashboard</h2>
        <p>An overview of your study activity — track metrics by subject topic, analytics, and streak.</p>
      </header>

      <div className="grid3" style={{ marginBottom: 20 }}>
        <StatCard value={doneTasks} label="Tasks Completed" />
        <StatCard value={`${(totalMinutes / 60).toFixed(1)}h`} label="Filtered Study Time" />
        <StatCard value={streak.count} label="Day Streak" />
      </div>

      <div className="topic-filter-bar">
        <TopicSearch
          value={searchSubject}
          onChange={setSearchSubject}
          placeholder="Filter analytics by subject topic (e.g. OS, Maths, DBMS)..."
          count={filteredSessions.length}
        />
        <Dropdown options={TIME_RANGE_OPTIONS} value={timeRange} onChange={setTimeRange} />
      </div>

      <div className="grid2" style={{ marginBottom: 20 }}>
        <article className="chart-wrap">
          <h3>Subject-wise Study Hours</h3>
          <canvas ref={pieCanvasRef} aria-label="Subject-wise study hours chart" />
        </article>
        <article className="chart-wrap">
          <h3>Daily Study Trend ({timeRange} Days)</h3>
          <canvas ref={barCanvasRef} aria-label="Daily study trend chart" />
        </article>
      </div>

      {/* LIVE REST API MOTIVATIONAL INSIGHTS */}
      <article className="card" aria-label="Daily Study Inspiration">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Daily Study Insights </h3>
          <button type="button" className="btn small secondary" onClick={loadStudyQuotes}>
            Refresh Quotes
          </button>
        </div>

        <AsyncStateView
          status={quotesState.status}
          error={quotesState.error}
          isEmpty={quotesState.status === 'success' && quotesState.items.length === 0}
          emptyMessage="No study quotes available right now."
          loadingLines={2}
          onRetry={loadStudyQuotes}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {quotesState.items.map((item) => (
              <blockquote
                key={item.id}
                style={{
                  margin: 0,
                  padding: '10px 14px',
                  borderLeft: '3px solid var(--accent)',
                  background: 'var(--bg)',
                  borderRadius: '0 8px 8px 0',
                }}
              >
                <p style={{ margin: '0 0 4px 0', fontSize: '0.9rem' }}>&ldquo;{item.quote}&rdquo;</p>
                <footer style={{ fontSize: '0.78rem', color: 'var(--ink-soft)' }}>— {item.author}</footer>
              </blockquote>
            ))}
          </div>
        </AsyncStateView>
      </article>
    </section>
  )
}
