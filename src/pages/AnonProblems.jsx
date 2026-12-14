import React, { useMemo, useState, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import FormTextarea from '../components/ui/FormTextarea.jsx'
import { validateRequiredText } from '../utils/validators.js'

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Problem Topics', icon: '💬' },
  { value: 'Academic', label: 'Academic Stress & Doubts', icon: '📚' },
  { value: 'Hostel', label: 'Hostel & Mess Life', icon: '🏢' },
  { value: 'Social', label: 'Friends & Social Life', icon: '👥' },
  { value: 'College Life', label: 'Campus Culture & Routine', icon: '🎓' },
  { value: 'Career', label: 'Career Guidance & Placements', icon: '🚀' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Discussions', icon: '📋' },
  { value: 'unanswered', label: 'Awaiting Advice (0 Replies)', icon: '⏳' },
  { value: 'answered', label: 'Has Community Advice', icon: '💡' },
]

const ReplyForm = React.memo(function ReplyForm({ onSubmit }) {
  const [text, setText] = useState('')
  const [err, setErr] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!text.trim()) {
      setErr('Please enter advice before replying')
      return
    }
    onSubmit(text.trim())
    setText('')
    setErr('')
  }

  return (
    <form className="reply-form" onSubmit={submit} noValidate>
      <div style={{ flex: 1 }}>
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (err) setErr('')
          }}
          placeholder="Offer some support or advice..."
          aria-label="Offer some support or advice"
        />
        {err && (
          <p className="form-error-msg" role="alert">
            {err}
          </p>
        )}
      </div>
      <button type="submit" className="btn small">
        Reply
      </button>
    </form>
  )
})

const ProblemCard = React.memo(function ProblemCard({ problem, onAddReply }) {
  return (
    <article className="problem-card">
      <span className="cat-pill">{problem.category}</span>
      <p className="body">{problem.body}</p>
      <div className="replies">
        {problem.replies.length === 0 && (
          <div className="empty">No advice replies yet. Offer some help above!</div>
        )}
        {problem.replies.map((r, i) => (
          <div className="reply" key={i}>
            <b>Peer:</b> {r}
          </div>
        ))}
        <ReplyForm onSubmit={(text) => onAddReply(problem.id, text)} />
      </div>
    </article>
  )
})

export default function AnonProblems() {
  const { problems, addProblem, addReply } = useApp()
  const toast = useToast()
  const [category, setCategory] = useState('Academic')
  const [body, setBody] = useState('')
  const [bodyError, setBodyError] = useState('')
  const [touched, setTouched] = useState(false)

  // Topic search & dropdown filters
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const handleAdd = useCallback(
    (e) => {
      e.preventDefault()
      const err = validateRequiredText(body, 'Problem description', 10)
      setTouched(true)
      setBodyError(err)
      if (err) {
        toast.error(err)
        return
      }
      addProblem(category, body.trim())
      toast.success('Your anonymous post has been shared with the community! 🧑‍🎓')
      setBody('')
      setBodyError('')
      setTouched(false)
    },
    [category, body, addProblem, toast]
  )

  const handleAddReply = useCallback(
    (problemId, text) => {
      addReply(problemId, text)
      toast.info('Your advice / reply was submitted.')
    },
    [addReply, toast]
  )

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return problems.filter((p) => {
      const matchesSearch =
        !q ||
        p.body.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.replies && p.replies.some((r) => r.toLowerCase().includes(q)))

      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory

      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'unanswered'
            ? !p.replies || p.replies.length === 0
            : p.replies && p.replies.length > 0

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [problems, searchQuery, selectedCategory, statusFilter])

  return (
    <section aria-labelledby="anon-heading">
      <header className="panel-head">
        <h2 id="anon-heading">Anonymous Student Problems</h2>
        <p>Share your academic or campus struggles anonymously — no judgment, just peer guidance.</p>
      </header>

      <form className="card" onSubmit={handleAdd} noValidate>
        <label className="form-label">Category Topic</label>
        <div style={{ maxWidth: 360, marginBottom: 14 }}>
          <Dropdown
            options={CATEGORY_OPTIONS.filter((o) => o.value !== 'all')}
            value={category}
            onChange={setCategory}
            placeholder="Select Topic"
          />
        </div>
        <FormTextarea
          label="Your Problem / Question"
          name="problemBody"
          value={body}
          onChange={(e) => {
            const val = e.target.value
            setBody(val)
            if (touched) setBodyError(validateRequiredText(val, 'Problem description', 10))
          }}
          onBlur={() => {
            setTouched(true)
            setBodyError(validateRequiredText(body, 'Problem description', 10))
          }}
          error={bodyError}
          touched={touched}
          placeholder="I'm struggling to manage exam preparation with assignments..."
          maxLength={600}
          required
        />
        <button type="submit" className="btn">
          Post Anonymously
        </button>
      </form>

      <div className="topic-filter-bar">
        <TopicSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search student problems, advice, or keywords..."
          count={filtered.length}
        />
        <Dropdown
          options={CATEGORY_OPTIONS}
          value={selectedCategory}
          onChange={setSelectedCategory}
        />
        <Dropdown
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
        />
      </div>

      <div>
        {filtered.length === 0 && (
          <p className="empty">
            {searchQuery
              ? `No problems found matching "${searchQuery}".`
              : 'No problems in this category yet.'}
          </p>
        )}
        {filtered
          .slice()
          .reverse()
          .map((p) => (
            <ProblemCard key={p.id} problem={p} onAddReply={handleAddReply} />
          ))}
      </div>
    </section>
  )
}
