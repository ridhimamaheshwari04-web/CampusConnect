import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import { addNote, deleteNote } from '../redux/slices/notesSlice.js'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import FormTextarea from '../components/ui/FormTextarea.jsx'
import { validateRequiredText } from '../utils/validators.js'

const SUBJECT_OPTIONS = [
  { value: 'all', label: 'All Subjects', icon: '📚' },
  { value: 'Computer Science', label: 'Computer Science', icon: '💻' },
  { value: 'Operating Systems', label: 'Operating Systems', icon: '⚙️' },
  { value: 'Mathematics', label: 'Mathematics', icon: '📐' },
  { value: 'Thermodynamics', label: 'Thermodynamics', icon: '🔬' },
  { value: 'Electronics', label: 'Electronics', icon: '⚡' },
  { value: 'General', label: 'General / Other', icon: '📝' },
]

const NoteCard = React.memo(function NoteCard({ note, onDelete }) {
  return (
    <article className="note-card">
      <button
        type="button"
        className="btn danger small del"
        onClick={() => onDelete(note.id, note.title)}
      >
        Delete
      </button>
      <h4>{note.title}</h4>
      <p>{note.body}</p>
    </article>
  )
})

export default function Notes() {
  const { subject: routeSubject } = useParams()
  const navigate = useNavigate()
  const notes = useSelector((state) => state.notes.items)
  const dispatch = useDispatch()
  const toast = useToast()

  const titleRef = useRef(null)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [subject, setSubject] = useState('Computer Science')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  // Search & Dynamic Route Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSubject, setSelectedSubject] = useState(routeSubject || 'all')

  useEffect(() => {
    setSelectedSubject(routeSubject || 'all')
  }, [routeSubject])

  const handleSubjectRouteChange = useCallback(
    (nextSubj) => {
      setSelectedSubject(nextSubj)
      if (nextSubj === 'all') {
        navigate('/notes')
      } else {
        navigate(`/notes/${encodeURIComponent(nextSubj)}`)
      }
    },
    [navigate]
  )

  const validateForm = useCallback((nextTitle, nextBody) => {
    return {
      title: validateRequiredText(nextTitle, 'Note title', 3),
      body: validateRequiredText(nextBody, 'Notes content', 10),
    }
  }, [])

  const handleAdd = useCallback(
    (e) => {
      e.preventDefault()
      const nextErrors = validateForm(title, body)
      setTouched({ title: true, body: true })
      setErrors(nextErrors)

      if (nextErrors.title || nextErrors.body) {
        toast.error(nextErrors.title || nextErrors.body)
        titleRef.current?.focus()
        return
      }

      const noteHeading = `[${subject}] ${title.trim()}`
      dispatch(addNote(noteHeading, body.trim()))
      toast.success(`Note "${title.trim()}" saved in ${subject}! 📝`)
      setTitle('')
      setBody('')
      setTouched({})
      setErrors({})
    },
    [title, body, subject, validateForm, dispatch, toast]
  )

  const handleDelete = useCallback(
    (id, noteTitle) => {
      dispatch(deleteNote(id))
      toast.warning(`Deleted note: "${noteTitle}"`)
    },
    [dispatch, toast]
  )

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return notes.filter((n) => {
      const matchesSearch =
        !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
      const matchesSubject =
        selectedSubject === 'all' ||
        n.title.toLowerCase().includes(selectedSubject.toLowerCase())
      return matchesSearch && matchesSubject
    })
  }, [notes, searchQuery, selectedSubject])

  return (
    <section aria-labelledby="notes-heading">
      <header className="panel-head">
        <h2 id="notes-heading">Shared Notes</h2>
        <p>Write, categorize, and search study notes across subjects.</p>
      </header>

      {/* CREATE NOTE FORM WITH VALIDATION */}
      <form className="card" onSubmit={handleAdd} noValidate>
        <div className="grid2">
          <FormInput
            ref={titleRef}
            label="Note Title"
            name="noteTitle"
            value={title}
            onChange={(e) => {
              const val = e.target.value
              setTitle(val)
              if (touched.title) {
                setErrors((prev) => ({ ...prev, title: validateRequiredText(val, 'Note title', 3) }))
              }
            }}
            onBlur={() => {
              setTouched((prev) => ({ ...prev, title: true }))
              setErrors((prev) => ({ ...prev, title: validateRequiredText(title, 'Note title', 3) }))
            }}
            error={errors.title}
            touched={touched.title}
            placeholder="e.g. Binary Trees & Traversal Algorithms"
            required
          />
          <div>
            <label className="form-label">Subject Topic</label>
            <Dropdown
              options={SUBJECT_OPTIONS.filter((o) => o.value !== 'all')}
              value={subject}
              onChange={setSubject}
              placeholder="Select Subject"
            />
          </div>
        </div>

        <FormTextarea
          label="Notes Content"
          name="noteBody"
          value={body}
          onChange={(e) => {
            const val = e.target.value
            setBody(val)
            if (touched.body) {
              setErrors((prev) => ({ ...prev, body: validateRequiredText(val, 'Notes content', 10) }))
            }
          }}
          onBlur={() => {
            setTouched((prev) => ({ ...prev, body: true }))
            setErrors((prev) => ({ ...prev, body: validateRequiredText(body, 'Notes content', 10) }))
          }}
          error={errors.body}
          touched={touched.body}
          placeholder="Write your study notes, key formulas, or summary here..."
          maxLength={1200}
          required
        />
        <button type="submit" className="btn">
          Save Note
        </button>
      </form>

      {/* TOPIC SEARCH & DYNAMIC ROUTE SUBJECT FILTER BAR */}
      <div className="topic-filter-bar">
        <TopicSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search notes by topic, title, or keywords..."
          count={filteredNotes.length}
        />
        <Dropdown
          options={SUBJECT_OPTIONS}
          value={selectedSubject}
          onChange={handleSubjectRouteChange}
        />
      </div>

      {/* NOTES LIST */}
      <div>
        {filteredNotes.length === 0 && (
          <p className="empty">
            {searchQuery
              ? `No notes found matching "${searchQuery}".`
              : selectedSubject !== 'all'
                ? `No notes saved under ${selectedSubject}.`
                : 'No notes saved yet. Add one above!'}
          </p>
        )}
        {filteredNotes
          .slice()
          .reverse()
          .map((n) => (
            <NoteCard key={n.id} note={n} onDelete={handleDelete} />
          ))}
      </div>
    </section>
  )
}
