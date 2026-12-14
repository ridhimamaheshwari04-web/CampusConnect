import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import { addTask, toggleTask, deleteTask, editTask } from '../redux/slices/tasksSlice.js'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import AsyncStateView from '../components/ui/AsyncStateView.jsx'
import { fetchSuggestedStudyTasks } from '../services/practiceApi.js'
import { validateRequiredText } from '../utils/validators.js'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Tasks', icon: '📋' },
  { value: 'active', label: 'Active Tasks', icon: '⏳' },
  { value: 'done', label: 'Completed Tasks', icon: '✅' },
]

const SORT_OPTIONS = [
  { value: 'newest', label: 'Sort: Newest First', icon: '🆕' },
  { value: 'due', label: 'Sort: Due Date', icon: '📅' },
  { value: 'title', label: 'Sort: Title (A-Z)', icon: '🔤' },
]

const TaskRow = React.memo(function TaskRow({ task, onToggle, onEdit, onDelete }) {
  return (
    <article className={'task-row' + (task.done ? ' done' : '')}>
      <input
        type="checkbox"
        checked={task.done}
        aria-label={`Toggle ${task.title}`}
        onChange={(e) => onToggle(task, e.target.checked)}
      />
      <div className="txt">
        {task.tag && <span className="tag">{task.tag}</span>}
        <span className="title">{task.title}</span>
        {task.due && (
          <div className="meta" style={{ fontSize: '.75rem', color: 'var(--ink-soft)', marginTop: 2 }}>
            Due: {task.due}
          </div>
        )}
      </div>
      <button type="button" className="btn secondary small" onClick={() => onEdit(task)}>
        Edit
      </button>
      <button
        type="button"
        className="btn danger small"
        onClick={() => onDelete(task.id, task.title)}
      >
        Delete
      </button>
    </article>
  )
})

export default function Tasks() {
  const { status: routeStatus } = useParams()
  const navigate = useNavigate()
  const tasks = useSelector((state) => state.tasks.items)
  const dispatch = useDispatch()
  const toast = useToast()

  const titleInputRef = useRef(null)
  const abortRef = useRef(null)

  const [title, setTitle] = useState('')
  const [tag, setTag] = useState('')
  const [due, setDue] = useState('')
  const [titleError, setTitleError] = useState('')
  const [touched, setTouched] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState(
    ['all', 'active', 'done'].includes(routeStatus) ? routeStatus : 'all'
  )
  const [sortBy, setSortBy] = useState('newest')

  // Suggested Study Checklist via Fetch REST API
  const [suggestionsState, setSuggestionsState] = useState({ status: 'idle', items: [], error: '' })

  useEffect(() => {
    if (['all', 'active', 'done'].includes(routeStatus)) {
      setStatusFilter(routeStatus)
    } else if (!routeStatus) {
      setStatusFilter('all')
    }
  }, [routeStatus])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const handleStatusRouteChange = useCallback(
    (nextStatus) => {
      setStatusFilter(nextStatus)
      if (nextStatus === 'all') {
        navigate('/tasks')
      } else {
        navigate(`/tasks/${nextStatus}`)
      }
    },
    [navigate]
  )

  const handleAdd = useCallback(
    (e) => {
      e.preventDefault()
      const err = validateRequiredText(title, 'Task title', 3)
      setTouched(true)
      setTitleError(err)
      if (err) {
        toast.error(err)
        titleInputRef.current?.focus()
        return
      }
      dispatch(addTask({ title: title.trim(), tag: tag.trim(), due }))
      toast.success(`Task added: "${title.trim()}" ✅`)
      setTitle('')
      setTag('')
      setDue('')
      setTitleError('')
      setTouched(false)
    },
    [title, tag, due, dispatch, toast]
  )

  const handleToggle = useCallback(
    (t, checked) => {
      dispatch(toggleTask({ id: t.id, done: checked }))
      if (checked) {
        toast.success(`Completed "${t.title}"! 🎉 Keep the momentum going!`)
      } else {
        toast.info(`Marked "${t.title}" as active.`)
      }
    },
    [dispatch, toast]
  )

  const handleEdit = useCallback(
    (t) => {
      const nt = window.prompt('Edit task:', t.title)
      if (nt !== null && nt.trim()) {
        dispatch(editTask({ id: t.id, title: nt.trim() }))
        toast.info('Task updated.')
      }
    },
    [dispatch, toast]
  )

  const handleDelete = useCallback(
    (id, taskTitle) => {
      dispatch(deleteTask(id))
      toast.warning(`Deleted task: "${taskTitle}"`)
    },
    [dispatch, toast]
  )

  const handleLoadSuggestions = useCallback(async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setSuggestionsState({ status: 'loading', items: [], error: '' })
    try {
      const items = await fetchSuggestedStudyTasks(4, { signal: controller.signal })
      setSuggestionsState({ status: 'success', items, error: '' })
    } catch (err) {
      if (err.name === 'AbortError' || err.name === 'CanceledError') return
      setSuggestionsState({
        status: 'error',
        items: [],
        error: err.message || 'Unable to load suggested tasks.',
      })
    }
  }, [])

  const handleImportSuggestion = useCallback(
    (item) => {
      dispatch(addTask({ title: item.title, tag: 'Suggested', due: '' }))
      toast.success(`Imported "${item.title}" to your task list!`)
    },
    [dispatch, toast]
  )

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tasks
      .filter((t) => {
        const matchesStatus =
          statusFilter === 'all' ? true : statusFilter === 'active' ? !t.done : t.done
        const matchesSearch =
          !q ||
          t.title.toLowerCase().includes(q) ||
          (t.tag && t.tag.toLowerCase().includes(q))
        return matchesStatus && matchesSearch
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.id - a.id
        if (sortBy === 'title') return a.title.localeCompare(b.title)
        if (sortBy === 'due') {
          if (!a.due) return 1
          if (!b.due) return -1
          return new Date(a.due) - new Date(b.due)
        }
        return 0
      })
  }, [tasks, statusFilter, searchQuery, sortBy])

  return (
    <section aria-labelledby="tasks-heading">
      <header className="panel-head">
        <h2 id="tasks-heading">Task Manager</h2>
        <p>Track your study tasks, organize by subject, and complete them on time.</p>
      </header>

      <form className="card" onSubmit={handleAdd} noValidate>
        <div className="grid3">
          <FormInput
            ref={titleInputRef}
            label="Task Title"
            name="taskTitle"
            value={title}
            onChange={(e) => {
              const val = e.target.value
              setTitle(val)
              if (touched) setTitleError(validateRequiredText(val, 'Task title', 3))
            }}
            onBlur={() => {
              setTouched(true)
              setTitleError(validateRequiredText(title, 'Task title', 3))
            }}
            error={titleError}
            touched={touched}
            placeholder="e.g. Revise OS chapter 4"
            required
          />
          <FormInput
            label="Subject / Topic Tag"
            name="taskTag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="e.g. Operating Systems"
          />
          <FormInput
            label="Due Date"
            name="taskDue"
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </div>
        <button type="submit" className="btn">
          Add Task
        </button>
      </form>

      {/* SUGGESTED STUDY TASKS REST API */}
      <article className="card" aria-label="Suggested Study Tasks">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}>Suggested Study Checklist</h3>
          <button type="button" className="btn small secondary" onClick={handleLoadSuggestions}>
            Load Suggestions
          </button>
        </div>

        <AsyncStateView
          status={suggestionsState.status}
          error={suggestionsState.error}
          isEmpty={suggestionsState.status === 'success' && suggestionsState.items.length === 0}
          emptyMessage="No suggested tasks available."
          idleMessage="Click 'Load Suggestions' to fetch sample productivity tasks."
          loadingLines={2}
          onRetry={handleLoadSuggestions}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {suggestionsState.items.map((item) => (
              <div key={item.id} className="pool-row">
                <span>{item.title}</span>
                <button
                  type="button"
                  className="btn small"
                  onClick={() => handleImportSuggestion(item)}
                >
                  Import Task
                </button>
              </div>
            ))}
          </div>
        </AsyncStateView>
      </article>

      <div className="topic-filter-bar">
        <TopicSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search tasks by title or subject tag..."
          count={filteredTasks.length}
        />
        <Dropdown
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={handleStatusRouteChange}
        />
        <Dropdown options={SORT_OPTIONS} value={sortBy} onChange={setSortBy} />
      </div>

      <div className="card">
        {filteredTasks.length === 0 && (
          <p className="empty">
            {searchQuery
              ? `No tasks match "${searchQuery}".`
              : statusFilter !== 'all'
                ? `No ${statusFilter} tasks found.`
                : 'No tasks yet. Add one above!'}
          </p>
        )}
        {filteredTasks.map((t) => (
          <TaskRow
            key={t.id}
            task={t}
            onToggle={handleToggle}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </section>
  )
}
