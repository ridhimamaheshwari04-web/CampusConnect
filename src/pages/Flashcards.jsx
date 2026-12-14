import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import AsyncStateView from '../components/ui/AsyncStateView.jsx'
import { fetchPracticeFlashcards } from '../services/practiceApi.js'
import { validateRequiredText } from '../utils/validators.js'

const DECK_OPTIONS = [
  { value: 'all', label: 'All Flashcard Decks', icon: '🎴' },
  { value: 'Computer Science', label: 'Computer Science & DSA', icon: '💻' },
  { value: 'Operating Systems', label: 'Operating Systems', icon: '⚙️' },
  { value: 'Mathematics', label: 'Mathematics & Logic', icon: '📐' },
  { value: 'Networking', label: 'Computer Networks', icon: '🌐' },
  { value: 'General', label: 'General / Core Revision', icon: '📝' },
]

const FlashcardItem = React.memo(function FlashcardItem({ card, onDelete }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <article
      className={'fc' + (flipped ? ' flipped' : '')}
      onClick={() => setFlipped((f) => !f)}
    >
      <div className="fc-inner">
        <div className="fc-face fc-front">
          <div
            style={{
              fontSize: '0.74rem',
              color: 'var(--accent)',
              fontWeight: 700,
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Question
          </div>
          {card.q}
        </div>
        <div className="fc-face fc-back">
          <div
            style={{
              fontSize: '0.74rem',
              opacity: 0.8,
              fontWeight: 700,
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Answer
          </div>
          {card.a}
        </div>
      </div>
      <button
        type="button"
        className="fc-del"
        title="Delete"
        aria-label={`Delete flashcard ${card.q}`}
        onClick={(e) => {
          e.stopPropagation()
          onDelete(card.id, card.q)
        }}
      >
        ✕
      </button>
    </article>
  )
})

export default function Flashcards() {
  const { deck: routeDeck } = useParams()
  const navigate = useNavigate()
  const { flashcards, addFlashcard, deleteFlashcard } = useApp()
  const toast = useToast()

  const questionRef = useRef(null)
  const abortRef = useRef(null)

  const [q, setQ] = useState('')
  const [a, setA] = useState('')
  const [deck, setDeck] = useState('Computer Science')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDeck, setSelectedDeck] = useState(routeDeck || 'all')

  // Open Trivia DB API practice cards
  const [practiceState, setPracticeState] = useState({ status: 'idle', items: [], error: '' })

  useEffect(() => {
    setSelectedDeck(routeDeck || 'all')
  }, [routeDeck])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const handleDeckRouteChange = useCallback(
    (nextDeck) => {
      setSelectedDeck(nextDeck)
      if (nextDeck === 'all') {
        navigate('/flashcards')
      } else {
        navigate(`/flashcards/${encodeURIComponent(nextDeck)}`)
      }
    },
    [navigate]
  )

  const handleAdd = useCallback(
    (e) => {
      e.preventDefault()
      const nextErrors = {
        q: validateRequiredText(q, 'Question', 3),
        a: validateRequiredText(a, 'Answer', 2),
      }
      setTouched({ q: true, a: true })
      setErrors(nextErrors)

      if (nextErrors.q || nextErrors.a) {
        toast.error(nextErrors.q || nextErrors.a)
        questionRef.current?.focus()
        return
      }

      const formattedQuestion = `[${deck}] ${q.trim()}`
      addFlashcard(formattedQuestion, a.trim())
      toast.success(`Flashcard created in ${deck} deck! 🎴 Flip it to test yourself.`)
      setQ('')
      setA('')
      setErrors({})
      setTouched({})
    },
    [q, a, deck, addFlashcard, toast]
  )

  const handleDelete = useCallback(
    (id) => {
      deleteFlashcard(id)
      toast.info('Flashcard removed.')
    },
    [deleteFlashcard, toast]
  )

  const handleFetchPracticeDeck = useCallback(async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setPracticeState({ status: 'loading', items: [], error: '' })
    try {
      const targetDeck = selectedDeck === 'all' ? deck : selectedDeck
      const items = await fetchPracticeFlashcards(targetDeck, 4, { signal: controller.signal })
      setPracticeState({ status: 'success', items, error: '' })
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError') return
      setPracticeState({
        status: 'error',
        items: [],
        error: err.message || 'Unable to fetch practice flashcards.',
      })
    }
  }, [selectedDeck, deck])

  const handleSavePracticeCard = useCallback(
    (card) => {
      addFlashcard(`[${deck}] ${card.q}`, card.a)
      toast.success(`Saved practice card to ${deck} deck!`)
    },
    [deck, addFlashcard, toast]
  )

  const filteredFlashcards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return flashcards.filter((c) => {
      const matchesSearch =
        !query || c.q.toLowerCase().includes(query) || c.a.toLowerCase().includes(query)
      const matchesDeck =
        selectedDeck === 'all' || c.q.toLowerCase().includes(selectedDeck.toLowerCase())
      return matchesSearch && matchesDeck
    })
  }, [flashcards, searchQuery, selectedDeck])

  return (
    <section aria-labelledby="flashcards-heading">
      <header className="panel-head">
        <h2 id="flashcards-heading">Flashcard Generator</h2>
        <p>Create Q&amp;A cards by subject topic, fetch quiz cards from API, and revise for exams.</p>
      </header>

      <form className="card" onSubmit={handleAdd} noValidate>
        <div className="grid3">
          <FormInput
            ref={questionRef}
            label="Question"
            name="flashcardQuestion"
            value={q}
            onChange={(e) => {
              const val = e.target.value
              setQ(val)
              if (touched.q) setErrors((prev) => ({ ...prev, q: validateRequiredText(val, 'Question', 3) }))
            }}
            onBlur={() => {
              setTouched((prev) => ({ ...prev, q: true }))
              setErrors((prev) => ({ ...prev, q: validateRequiredText(q, 'Question', 3) }))
            }}
            error={errors.q}
            touched={touched.q}
            placeholder="e.g. What is Dijkstra's Algorithm?"
            required
          />
          <FormInput
            label="Answer"
            name="flashcardAnswer"
            value={a}
            onChange={(e) => {
              const val = e.target.value
              setA(val)
              if (touched.a) setErrors((prev) => ({ ...prev, a: validateRequiredText(val, 'Answer', 2) }))
            }}
            onBlur={() => {
              setTouched((prev) => ({ ...prev, a: true }))
              setErrors((prev) => ({ ...prev, a: validateRequiredText(a, 'Answer', 2) }))
            }}
            error={errors.a}
            touched={touched.a}
            placeholder="e.g. Finds shortest path in weighted graphs"
            required
          />
          <div>
            <label className="form-label">Revision Deck</label>
            <Dropdown
              options={DECK_OPTIONS.filter((o) => o.value !== 'all')}
              value={deck}
              onChange={setDeck}
              placeholder="Select Deck"
            />
          </div>
        </div>
        <button type="submit" className="btn">
          Add Flashcard
        </button>
      </form>

      {/* REST API QUIZ CARD GENERATOR */}
      <article className="card" aria-label="Practice Quiz Cards API">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0 }}>Practice Deck Generator </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
              Fetch live CS/Maths revision questions and save them to your deck.
            </p>
          </div>
          <button type="button" className="btn secondary" onClick={handleFetchPracticeDeck}>
            Fetch Practice Cards
          </button>
        </div>

        <AsyncStateView
          status={practiceState.status}
          error={practiceState.error}
          isEmpty={practiceState.status === 'success' && practiceState.items.length === 0}
          emptyMessage="No practice questions returned for this category."
          idleMessage="Click 'Fetch Practice Cards' to generate live quiz flashcards."
          loadingLines={2}
          onRetry={handleFetchPracticeDeck}
        >
          <div className="grid2">
            {practiceState.items.map((item) => (
              <div key={item.id} className="note-card" style={{ marginBottom: 0 }}>
                <h4 style={{ fontSize: '0.92rem' }}>{item.q}</h4>
                <p style={{ marginBottom: 8 }}>
                  <b>Answer:</b> {item.a} ({item.difficulty})
                </p>
                <button
                  type="button"
                  className="btn small"
                  onClick={() => handleSavePracticeCard(item)}
                >
                  Save to {deck}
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
          placeholder="Search flashcards by question, keyword, or answer..."
          count={filteredFlashcards.length}
        />
        <Dropdown
          options={DECK_OPTIONS}
          value={selectedDeck}
          onChange={handleDeckRouteChange}
        />
      </div>

      <div className="fc-grid">
        {filteredFlashcards.length === 0 && (
          <p className="empty">
            {searchQuery
              ? `No flashcards match "${searchQuery}".`
              : selectedDeck !== 'all'
                ? `No flashcards in deck "${selectedDeck}".`
                : 'No flashcards yet. Add one above!'}
          </p>
        )}
        {filteredFlashcards.map((c) => (
          <FlashcardItem key={c.id} card={c} onDelete={handleDelete} />
        ))}
      </div>
    </section>
  )
}
