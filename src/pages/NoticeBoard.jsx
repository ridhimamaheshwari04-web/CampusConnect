import React, { useMemo, useState, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import FormTextarea from '../components/ui/FormTextarea.jsx'
import { validateFutureOrTodayDate, validateRequiredText } from '../utils/validators.js'

const TILTS = [-2.2, -1.1, 0.8, 1.6, -0.4, 2.0]

const NOTICE_TYPE_OPTIONS = [
  { value: 'all', label: 'All Notice Categories', icon: '📌' },
  { value: 'Event', label: 'Campus Events', icon: '🎪' },
  { value: 'Quiz', label: 'Surprise & Scheduled Quizzes', icon: '📝' },
  { value: 'Hackathon', label: 'Hackathons & Coding', icon: '💻' },
  { value: 'Workshop', label: 'Workshops & Seminars', icon: '🛠️' },
  { value: 'Deadline', label: 'Submission Deadlines', icon: '⏰' },
  { value: 'Other', label: 'General Announcements', icon: '📢' },
]

function daysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${dateStr}T00:00:00`)
  return Math.round((target - today) / 86400000)
}
function countdownLabel(diff) {
  if (diff === 0) return '🔥 Today!'
  if (diff === 1) return 'Tomorrow'
  if (diff > 1) return `in ${diff} days`
  if (diff === -1) return 'Yesterday'
  return `${Math.abs(diff)} days ago`
}
function examCountdownLabel(diff) {
  if (diff === 0) return 'Today!'
  if (diff === 1) return '1 day left'
  if (diff > 1) return `${diff} days left`
  if (diff === -1) return 'Was yesterday'
  return `${Math.abs(diff)} days ago`
}

const NoticeCard = React.memo(function NoticeCard({ notice, tilt, onDelete }) {
  const diff = daysUntil(notice.date)
  const isPast = diff < 0
  return (
    <article
      className={'notice-card' + (isPast ? ' past' : '')}
      style={{ '--tilt': `${tilt}deg` }}
    >
      <button
        type="button"
        className="n-del"
        title="Remove"
        aria-label={`Remove ${notice.title}`}
        onClick={() => onDelete(notice.id, notice.title)}
      >
        ✕
      </button>
      <span className={'notice-type ' + notice.type}>{notice.type}</span>
      <h4>{notice.title}</h4>
      <div className="n-date">📅 {notice.date}</div>
      <div className="n-countdown">{countdownLabel(diff)}</div>
      {notice.venue && <div className="n-venue">📍 {notice.venue}</div>}
      {notice.desc && <div className="n-desc">{notice.desc}</div>}
    </article>
  )
})

export default function NoticeBoard() {
  const { notices, addNotice, deleteNotice, exams, addExam, deleteExam } = useApp()
  const toast = useToast()

  const [noticeTitle, setNoticeTitle] = useState('')
  const [noticeType, setNoticeType] = useState('Event')
  const [noticeDate, setNoticeDate] = useState('')
  const [noticeVenue, setNoticeVenue] = useState('')
  const [noticeDesc, setNoticeDesc] = useState('')
  const [noticeErrors, setNoticeErrors] = useState({})
  const [noticeTouched, setNoticeTouched] = useState({})

  const [searchQuery, setSearchQuery] = useState('')
  const [noticeFilter, setNoticeFilter] = useState('all')

  const [examName, setExamName] = useState('')
  const [examDate, setExamDate] = useState('')
  const [examErrors, setExamErrors] = useState({})

  const handleAddNotice = useCallback(
    (e) => {
      e.preventDefault()
      const nextErrors = {
        title: validateRequiredText(noticeTitle, 'Notice title', 3),
        date: validateFutureOrTodayDate(noticeDate, 'Notice date'),
      }
      setNoticeTouched({ title: true, date: true })
      setNoticeErrors(nextErrors)

      if (nextErrors.title || nextErrors.date) {
        toast.error(nextErrors.title || nextErrors.date)
        return
      }

      addNotice({
        title: noticeTitle.trim(),
        type: noticeType,
        date: noticeDate,
        venue: noticeVenue.trim(),
        desc: noticeDesc.trim(),
      })
      toast.success(`Notice "${noticeTitle.trim()}" pinned to the board! 📌`)
      setNoticeTitle('')
      setNoticeDate('')
      setNoticeVenue('')
      setNoticeDesc('')
      setNoticeErrors({})
      setNoticeTouched({})
    },
    [noticeTitle, noticeType, noticeDate, noticeVenue, noticeDesc, addNotice, toast]
  )

  const handleAddExam = useCallback(
    (e) => {
      e.preventDefault()
      const nextErrors = {
        name: validateRequiredText(examName, 'Exam name', 2),
        date: validateFutureOrTodayDate(examDate, 'Exam date'),
      }
      setExamErrors(nextErrors)
      if (nextErrors.name || nextErrors.date) {
        toast.error(nextErrors.name || nextErrors.date)
        return
      }
      addExam(examName.trim(), examDate)
      toast.success(`Exam countdown set for "${examName.trim()}"! 🎯`)
      setExamName('')
      setExamDate('')
      setExamErrors({})
    },
    [examName, examDate, addExam, toast]
  )

  const handleDeleteExam = useCallback(
    (id, name) => {
      deleteExam(id)
      toast.info(`Exam reminder "${name}" removed.`)
    },
    [deleteExam, toast]
  )

  const handleDeleteNotice = useCallback(
    (id, title) => {
      deleteNotice(id)
      toast.info(`Notice "${title}" removed.`)
    },
    [deleteNotice, toast]
  )

  const upcoming = useMemo(
    () =>
      exams
        .filter((e) => daysUntil(e.date) >= 0)
        .sort((a, b) => new Date(a.date) - new Date(b.date)),
    [exams]
  )
  const sortedExams = useMemo(
    () => exams.slice().sort((a, b) => new Date(a.date) - new Date(b.date)),
    [exams]
  )

  const filteredNotices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return notices
      .filter((n) => {
        const matchesType = noticeFilter === 'all' || n.type === noticeFilter
        const matchesSearch =
          !q ||
          n.title.toLowerCase().includes(q) ||
          (n.venue && n.venue.toLowerCase().includes(q)) ||
          (n.desc && n.desc.toLowerCase().includes(q))
        return matchesType && matchesSearch
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
  }, [notices, noticeFilter, searchQuery])

  return (
    <section aria-labelledby="noticeboard-heading">
      <header className="panel-head">
        <h2 id="noticeboard-heading">📌 Notice Board</h2>
        <p>Upcoming events, quizzes, hackathons, and exam countdowns — all in one place.</p>
      </header>

      <h3 style={{ marginBottom: 10 }}>⏳ Exam Countdown</h3>
      {upcoming.length > 0 &&
        (() => {
          const next = upcoming[0]
          const diff = daysUntil(next.date)
          return (
            <div className="exam-hero">
              <div>
                <div className="eh-label">Next upcoming exam</div>
                <div className="eh-name">{next.name}</div>
              </div>
              <div className="eh-count">
                {diff < 0 ? Math.abs(diff) : diff}
                <span>{examCountdownLabel(diff)}</span>
              </div>
            </div>
          )
        })()}

      <form className="card" onSubmit={handleAddExam} noValidate>
        <div className="grid3">
          <FormInput
            label="Exam Name"
            name="examName"
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
            error={examErrors.name}
            touched={Boolean(examErrors.name)}
            placeholder="e.g. End Semester — DBMS"
            required
          />
          <FormInput
            label="Exam Date"
            name="examDate"
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            error={examErrors.date}
            touched={Boolean(examErrors.date)}
            required
          />
          <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: 16 }}>
            <button type="submit" className="btn" style={{ width: '100%' }}>
              Add Exam
            </button>
          </div>
        </div>
      </form>

      <div className="exam-list">
        {sortedExams.length === 0 && (
          <p className="empty">No exams added yet. Add one above to start your countdown.</p>
        )}
        {sortedExams.map((e) => {
          const diff = daysUntil(e.date)
          const isSoon = diff >= 0 && diff <= 3
          return (
            <article key={e.id} className={'exam-card' + (isSoon ? ' soon' : '')}>
              <button
                type="button"
                className="ex-del"
                title="Remove"
                onClick={() => handleDeleteExam(e.id, e.name)}
              >
                ✕
              </button>
              <div className="ex-name">{e.name}</div>
              <div className="ex-date">📅 {e.date}</div>
              <div className="ex-days">
                {diff < 0 ? Math.abs(diff) : diff}
                <small>{examCountdownLabel(diff)}</small>
              </div>
            </article>
          )
        })}
      </div>

      <h3 style={{ marginBottom: 10 }}>📌 Campus Notices</h3>

      <form className="card" onSubmit={handleAddNotice} noValidate>
        <div className="grid2">
          <FormInput
            label="Notice Title"
            name="noticeTitle"
            value={noticeTitle}
            onChange={(e) => {
              const val = e.target.value
              setNoticeTitle(val)
              if (noticeTouched.title) {
                setNoticeErrors((prev) => ({
                  ...prev,
                  title: validateRequiredText(val, 'Notice title', 3),
                }))
              }
            }}
            onBlur={() => {
              setNoticeTouched((prev) => ({ ...prev, title: true }))
              setNoticeErrors((prev) => ({
                ...prev,
                title: validateRequiredText(noticeTitle, 'Notice title', 3),
              }))
            }}
            error={noticeErrors.title}
            touched={noticeTouched.title}
            placeholder="e.g. CodeSprint Hackathon 2026"
            required
          />
          <div>
            <label className="form-label">Notice Category</label>
            <Dropdown
              options={NOTICE_TYPE_OPTIONS.filter((o) => o.value !== 'all')}
              value={noticeType}
              onChange={setNoticeType}
              placeholder="Select Type"
            />
          </div>
        </div>
        <div className="grid2">
          <FormInput
            label="Date"
            name="noticeDate"
            type="date"
            value={noticeDate}
            onChange={(e) => setNoticeDate(e.target.value)}
            error={noticeErrors.date}
            touched={noticeTouched.date}
            required
          />
          <FormInput
            label="Venue / Link"
            name="noticeVenue"
            value={noticeVenue}
            onChange={(e) => setNoticeVenue(e.target.value)}
            placeholder="e.g. Auditorium / meet.google.com/xyz"
          />
        </div>
        <FormTextarea
          label="Details"
          name="noticeDesc"
          value={noticeDesc}
          onChange={(e) => setNoticeDesc(e.target.value)}
          placeholder="Registration link, rules, eligibility, prize info..."
          maxLength={500}
        />
        <button type="submit" className="btn">
          Pin Notice
        </button>
      </form>

      <div className="topic-filter-bar">
        <TopicSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search notices by title, event venue, or details..."
          count={filteredNotices.length}
        />
        <Dropdown
          options={NOTICE_TYPE_OPTIONS}
          value={noticeFilter}
          onChange={setNoticeFilter}
        />
      </div>

      <div className="pinboard">
        {filteredNotices.length === 0 && (
          <p className="empty">
            {searchQuery
              ? `No notices found matching "${searchQuery}".`
              : noticeFilter !== 'all'
                ? `No notices in category "${noticeFilter}".`
                : 'No notices on the board yet.'}
          </p>
        )}
        {filteredNotices.map((n, i) => (
          <NoticeCard
            key={n.id}
            notice={n}
            tilt={TILTS[i % TILTS.length]}
            onDelete={handleDeleteNotice}
          />
        ))}
      </div>
    </section>
  )
}
