import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'

const PRESET_OPTIONS = [
  { value: '25', label: 'Classic Pomodoro (25m Work / 5m Break)', icon: '🍅', work: 25 * 60, brk: 5 * 60 },
  { value: '15', label: 'Short Sprint (15m Work / 3m Break)', icon: '⚡', work: 15 * 60, brk: 3 * 60 },
  { value: '50', label: 'Deep Work Block (50m Work / 10m Break)', icon: '🧠', work: 50 * 60, brk: 10 * 60 },
]

const SUBJECT_PRESETS = [
  { value: '', label: 'Type custom subject...', icon: '✏️' },
  { value: 'Data Structures & Algorithms', label: 'Data Structures & Algorithms', icon: '💻' },
  { value: 'Operating Systems', label: 'Operating Systems', icon: '⚙️' },
  { value: 'Mathematics & Calculus', label: 'Mathematics & Calculus', icon: '📐' },
  { value: 'Thermodynamics', label: 'Thermodynamics', icon: '🔬' },
  { value: 'Electronics & Circuits', label: 'Electronics & Circuits', icon: '⚡' },
  { value: 'General Exam Revision', label: 'General Exam Revision', icon: '📚' },
]

function fmt(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0')
  const sec = (s % 60).toString().padStart(2, '0')
  return `${m}:${sec}`
}

export default function Pomodoro() {
  const { sessions, logSession } = useApp()
  const toast = useToast()
  const [subject, setSubject] = useState('')
  const [subjectError, setSubjectError] = useState('')
  const [presetKey, setPresetKey] = useState('25')
  const [mode, setMode] = useState('focus')
  const [running, setRunning] = useState(false)

  const activePreset = useMemo(
    () => PRESET_OPTIONS.find((p) => p.value === presetKey) || PRESET_OPTIONS[0],
    [presetKey]
  )
  const [timeLeft, setTimeLeft] = useState(activePreset.work)

  const intervalRef = useRef(null)
  const subjectRef = useRef(subject)
  subjectRef.current = subject

  const [searchQuery, setSearchQuery] = useState('')

  const handlePresetChange = useCallback(
    (newKey) => {
      const selected = PRESET_OPTIONS.find((p) => p.value === newKey) || PRESET_OPTIONS[0]
      setPresetKey(newKey)
      setRunning(false)
      setMode('focus')
      setTimeLeft(selected.work)
      toast.info(`Switched timer mode to ${selected.label}`)
    },
    [toast]
  )

  useEffect(() => {
    if (!running) return
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev > 1) return prev - 1
        if (mode === 'focus') {
          const subj = subjectRef.current.trim() || 'General Study'
          logSession(subj)
          toast.success(`🎉 Great job! Study sprint completed for "${subj}"! Take a break. ☕`)
          setMode('break')
          return activePreset.brk
        }
        toast.info('Break time is over! Ready for the next focus sprint? 💪')
        setMode('focus')
        return activePreset.work
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode, activePreset])

  const start = useCallback(() => {
    if (subject.trim().length > 60) {
      setSubjectError('Subject label must be 60 characters or fewer')
      return
    }
    setSubjectError('')
    setRunning(true)
    toast.info(`Timer started for "${subject.trim() || 'Focus Session'}" ⏱️`)
  }, [subject, toast])

  const pause = useCallback(() => {
    setRunning(false)
    toast.info('Timer paused.')
  }, [toast])

  const reset = useCallback(() => {
    setRunning(false)
    setMode('focus')
    setTimeLeft(activePreset.work)
    toast.info('Timer reset.')
  }, [activePreset.work, toast])

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return sessions.filter(
      (s) => !q || s.subject.toLowerCase().includes(q) || s.date.includes(q)
    )
  }, [sessions, searchQuery])

  return (
    <section aria-labelledby="pomodoro-heading">
      <header className="panel-head">
        <h2 id="pomodoro-heading">Pomodoro Study Timer</h2>
        <p>Run focused study sprints, select presets according to your study topic, and track session logs.</p>
      </header>

      <article className="card">
        <div className="grid2">
          <div>
            <label htmlFor="pomodoro-subject">Subject / Topic for this session</label>
            <input
              id="pomodoro-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value)
                if (subjectError) setSubjectError('')
              }}
              placeholder="e.g. Operating Systems chapter 4"
            />
            {subjectError && (
              <p className="form-error-msg" role="alert">
                {subjectError}
              </p>
            )}
          </div>
          <div>
            <label className="form-label">Quick Subject Presets</label>
            <Dropdown
              options={SUBJECT_PRESETS}
              value={subject}
              onChange={(val) => {
                if (val) setSubject(val)
              }}
              placeholder="Pick a Subject Topic"
            />
          </div>
        </div>

        <div style={{ marginBottom: 18 }}>
          <label className="form-label">Focus Duration Mode</label>
          <Dropdown
            options={PRESET_OPTIONS}
            value={presetKey}
            onChange={handlePresetChange}
            placeholder="Select Pomodoro Interval"
          />
        </div>

        <div className="pomo-wrap">
          <div className="pomo-mode">{mode === 'focus' ? '🎯 FOCUS SESSION' : '☕ BREAK TIME'}</div>
          <div className="pomo-ring">
            <div className="time">{fmt(timeLeft)}</div>
          </div>
          <div className="pomo-controls">
            {!running ? (
              <button type="button" className="btn" onClick={start}>
                Start Session
              </button>
            ) : (
              <button type="button" className="btn secondary" onClick={pause}>
                Pause
              </button>
            )}
            <button type="button" className="btn secondary" onClick={reset}>
              Reset
            </button>
          </div>
        </div>
      </article>

      <div className="panel-head" style={{ marginTop: 24 }}>
        <h3 style={{ margin: 0 }}>Completed Study Session Logs ({sessions.length})</h3>
      </div>

      <div className="topic-filter-bar">
        <TopicSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search study session logs by subject or date..."
          count={filteredSessions.length}
        />
      </div>

      <div className="card">
        {filteredSessions.length === 0 ? (
          <p className="empty">
            {searchQuery
              ? `No study sessions match "${searchQuery}".`
              : 'No study sessions completed today. Start the timer above!'}
          </p>
        ) : (
          <div>
            {filteredSessions
              .slice()
              .reverse()
              .map((s, i) => (
                <article key={i} className="task-row">
                  <span style={{ fontSize: '1.2rem' }}>⏱️</span>
                  <div className="txt">
                    <span className="title">
                      <b>{s.subject}</b> ({s.minutes} minutes completed)
                    </span>
                    <div className="meta" style={{ fontSize: '.76rem', color: 'var(--ink-soft)' }}>
                      Date: {s.date}
                    </div>
                  </div>
                </article>
              ))}
          </div>
        )}
      </div>
    </section>
  )
}
