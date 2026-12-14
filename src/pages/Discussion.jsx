import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { addPost, addComment } from '../redux/slices/discussionsSlice.js'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import FormTextarea from '../components/ui/FormTextarea.jsx'
import { validateRequiredText } from '../utils/validators.js'

const CHANNEL_OPTIONS = [
  { value: 'all', label: 'All Discussion Channels', icon: '🌐' },
  { value: 'Academic Doubts', label: 'Academic & Subject Doubts', icon: '📚' },
  { value: 'Exam Prep', label: 'Exam Preparation & Tips', icon: '🎯' },
  { value: 'Projects & Code', label: 'Projects & Coding', icon: '💻' },
  { value: 'Placements', label: 'Placements & Internships', icon: '💼' },
  { value: 'Campus Life', label: 'Campus Life & General', icon: '🏫' },
]

const CommentForm = React.memo(function CommentForm({ onSubmit }) {
  const [text, setText] = useState('')
  const [err, setErr] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!text.trim()) {
      setErr('Reply cannot be empty')
      return
    }
    onSubmit(text.trim())
    setText('')
    setErr('')
  }

  return (
    <form className="comment-form" onSubmit={submit} noValidate>
      <div style={{ flex: 1 }}>
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (err) setErr('')
          }}
          placeholder="Write a comment or answer..."
          aria-label="Write a comment or answer"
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

const PostCard = React.memo(function PostCard({ post, onAddComment, isHighlighted }) {
  return (
    <article
      className="post"
      style={isHighlighted ? { borderColor: 'var(--accent)', borderWidth: 2 } : undefined}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <h4>{post.title}</h4>
        {!isHighlighted && (
          <Link to={`/discuss/${post.id}`} className="btn small secondary">
            Open Thread
          </Link>
        )}
      </div>
      <div className="by">by {post.name || 'Anonymous'}</div>
      <p className="body">{post.body}</p>
      <div className="comments">
        {post.comments.length === 0 && <div className="empty">No comments yet.</div>}
        {post.comments.map((c, i) => (
          <div className="comment" key={i}>
            <b>{c.name || 'Anonymous'}:</b> {c.text}
          </div>
        ))}
        <CommentForm onSubmit={(text) => onAddComment(post.id, text)} />
      </div>
    </article>
  )
})

export default function Discussion() {
  const { postId } = useParams()
  const navigate = useNavigate()
  const posts = useSelector((state) => state.discussions.items)
  const dispatch = useDispatch()
  const toast = useToast()

  const titleRef = useRef(null)

  const [name, setName] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [channel, setChannel] = useState('Academic Doubts')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedChannel, setSelectedChannel] = useState('all')

  const activeThread = useMemo(() => {
    if (!postId) return null
    return posts.find((p) => String(p.id) === String(postId)) || null
  }, [posts, postId])

  useEffect(() => {
    if (!postId) {
      titleRef.current?.focus?.()
    }
  }, [postId])

  const handleAdd = useCallback(
    (e) => {
      e.preventDefault()
      const nextErrors = {
        title: validateRequiredText(title, 'Topic title', 5),
        body: validateRequiredText(body, 'Message details', 10),
      }
      setTouched({ title: true, body: true })
      setErrors(nextErrors)

      if (nextErrors.title || nextErrors.body) {
        toast.error(nextErrors.title || nextErrors.body)
        return
      }

      const formattedTitle = `[${channel}] ${title.trim()}`
      dispatch(addPost({ name: name.trim(), title: formattedTitle, body: body.trim() }))
      toast.success(`Discussion posted in ${channel}! 💬`)
      setTitle('')
      setBody('')
      setTouched({})
      setErrors({})
    },
    [name, title, body, channel, dispatch, toast]
  )

  const handleAddComment = useCallback(
    (targetPostId, text) => {
      dispatch(addComment({ postId: targetPostId, text }))
      toast.info('Reply submitted.')
    },
    [dispatch, toast]
  )

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return posts.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        (p.name && p.name.toLowerCase().includes(q))

      const matchesChannel =
        selectedChannel === 'all' ||
        p.title.toLowerCase().includes(selectedChannel.toLowerCase())

      return matchesSearch && matchesChannel
    })
  }, [posts, searchQuery, selectedChannel])

  return (
    <section aria-labelledby="discussion-heading">
      <header className="panel-head">
        <h2 id="discussion-heading">Discussion Board</h2>
        <p>Ask questions, start topic threads, and collaborate with your campus peers.</p>
      </header>

      {postId ? (
        <div>
          <div style={{ marginBottom: 14 }}>
            <button type="button" className="btn secondary small" onClick={() => navigate('/discuss')}>
              ← Back to All Discussions
            </button>
          </div>
          {activeThread ? (
            <PostCard post={activeThread} onAddComment={handleAddComment} isHighlighted />
          ) : (
            <div className="card">
              <p className="empty">Discussion thread #{postId} was not found.</p>
            </div>
          )}
        </div>
      ) : (
        <>
          <form className="card" onSubmit={handleAdd} noValidate>
            <div className="grid3">
              <FormInput
                label="Your Name"
                name="authorName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name or roll no"
              />
              <div>
                <label className="form-label">Discussion Channel</label>
                <Dropdown
                  options={CHANNEL_OPTIONS.filter((o) => o.value !== 'all')}
                  value={channel}
                  onChange={setChannel}
                  placeholder="Select Channel"
                />
              </div>
              <FormInput
                ref={titleRef}
                label="Topic Title"
                name="topicTitle"
                value={title}
                onChange={(e) => {
                  const val = e.target.value
                  setTitle(val)
                  if (touched.title) {
                    setErrors((prev) => ({
                      ...prev,
                      title: validateRequiredText(val, 'Topic title', 5),
                    }))
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, title: true }))
                  setErrors((prev) => ({
                    ...prev,
                    title: validateRequiredText(title, 'Topic title', 5),
                  }))
                }}
                error={errors.title}
                touched={touched.title}
                placeholder="e.g. Doubt in Binary Trees"
                required
              />
            </div>
            <FormTextarea
              label="Message / Question Details"
              name="postBody"
              value={body}
              onChange={(e) => {
                const val = e.target.value
                setBody(val)
                if (touched.body) {
                  setErrors((prev) => ({
                    ...prev,
                    body: validateRequiredText(val, 'Message details', 10),
                  }))
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, body: true }))
                setErrors((prev) => ({
                  ...prev,
                  body: validateRequiredText(body, 'Message details', 10),
                }))
              }}
              error={errors.body}
              touched={touched.body}
              placeholder="Explain your question or start the discussion..."
              maxLength={800}
              required
            />
            <button type="submit" className="btn">
              Post Discussion
            </button>
          </form>

          <div className="topic-filter-bar">
            <TopicSearch
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search discussions by topic, question, or author..."
              count={filteredPosts.length}
            />
            <Dropdown
              options={CHANNEL_OPTIONS}
              value={selectedChannel}
              onChange={setSelectedChannel}
            />
          </div>

          <div>
            {filteredPosts.length === 0 && (
              <p className="empty">
                {searchQuery
                  ? `No discussions match "${searchQuery}".`
                  : selectedChannel !== 'all'
                    ? `No discussions in channel "${selectedChannel}".`
                    : 'No discussions yet. Be the first to post!'}
              </p>
            )}
            {filteredPosts
              .slice()
              .reverse()
              .map((p) => (
                <PostCard key={p.id} post={p} onAddComment={handleAddComment} />
              ))}
          </div>
        </>
      )}
    </section>
  )
}
