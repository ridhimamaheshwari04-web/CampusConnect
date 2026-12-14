import React, { useMemo, useState, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import { validateRequiredText } from '../utils/validators.js'

const SKILL_DOMAINS = [
  { value: 'all', label: 'All Skill Domains', icon: '🌐' },
  { value: 'Programming', label: 'Coding & Development (Java, Python...)', icon: '💻' },
  { value: 'Design', label: 'Design & Media (Photoshop, Editing...)', icon: '🎨' },
  { value: 'Music', label: 'Music & Instruments (Guitar, Piano...)', icon: '🎸' },
  { value: 'Communication', label: 'Public Speaking & Languages', icon: '🗣️' },
  { value: 'Productivity', label: 'Productivity & Office (Excel...)', icon: '📊' },
]

const SkillPoolRow = React.memo(function SkillPoolRow({ item, isConnected, onConnect }) {
  return (
    <article className="pool-row">
      <div className="swap-info">
        <b>{item.name}</b> teaches{' '}
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{item.teach}</span>, wants to
        learn <span style={{ color: 'var(--ink-soft)', fontWeight: 600 }}>{item.learn}</span>
      </div>
      <button
        type="button"
        className="btn small secondary"
        disabled={isConnected}
        onClick={() => onConnect(item.name)}
      >
        {isConnected ? 'Connected ✓' : 'Connect'}
      </button>
    </article>
  )
})

export default function SkillSwap() {
  const { skills, addSkill, sampleSkills } = useApp()
  const toast = useToast()
  const [teach, setTeach] = useState('')
  const [learn, setLearn] = useState('')
  const [name, setName] = useState('')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [connected, setConnected] = useState([])

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDomain, setSelectedDomain] = useState('all')

  const handleAdd = useCallback(
    (e) => {
      e.preventDefault()
      const teachErr = validateRequiredText(teach, 'Skill you can teach', 2)
      let learnErr = validateRequiredText(learn, 'Skill you want to learn', 2)
      if (!teachErr && !learnErr && teach.trim().toLowerCase() === learn.trim().toLowerCase()) {
        learnErr = 'Skill to learn must differ from skill you teach'
      }
      setTouched({ teach: true, learn: true })
      setErrors({ teach: teachErr, learn: learnErr })

      if (teachErr || learnErr) {
        toast.error(teachErr || learnErr)
        return
      }

      addSkill(name.trim(), teach.trim(), learn.trim())
      toast.success(`Added skill offer: Teach ${teach.trim()} / Learn ${learn.trim()}`)
      setTeach('')
      setLearn('')
      setName('')
      setErrors({})
      setTouched({})
    },
    [teach, learn, name, addSkill, toast]
  )

  const handleConnect = useCallback(
    (personName) => {
      setConnected((c) => [...c, personName])
      toast.success(`Connected with ${personName}! You can now coordinate skill swapping.`)
    },
    [toast]
  )

  const pool = useMemo(() => [...sampleSkills, ...skills], [sampleSkills, skills])

  const { perfect, partial } = useMemo(() => {
    if (skills.length === 0) return { perfect: [], partial: [] }
    const you = skills[skills.length - 1]
    const everyoneElse = [...sampleSkills, ...skills.slice(0, -1)]
    const perfectMatches = everyoneElse.filter(
      (p) =>
        p.teach.toLowerCase() === you.learn.toLowerCase() &&
        p.learn.toLowerCase() === you.teach.toLowerCase()
    )
    const partialMatches = everyoneElse.filter(
      (p) =>
        !perfectMatches.includes(p) &&
        (p.teach.toLowerCase() === you.learn.toLowerCase() ||
          p.learn.toLowerCase() === you.teach.toLowerCase())
    )
    return { perfect: perfectMatches, partial: partialMatches }
  }, [skills, sampleSkills])

  const you = skills[skills.length - 1]

  const filteredPool = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return pool.filter((item) => {
      const matchesSearch =
        !q ||
        item.teach.toLowerCase().includes(q) ||
        item.learn.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q)

      let matchesDomain = true
      const combined = `${item.teach} ${item.learn}`
      if (selectedDomain === 'Programming') {
        matchesDomain = /java|python|c\+\+|web|react|code|node|sql/i.test(combined)
      } else if (selectedDomain === 'Design') {
        matchesDomain = /photoshop|figma|design|editing|video|ui/i.test(combined)
      } else if (selectedDomain === 'Music') {
        matchesDomain = /guitar|piano|music|singing/i.test(combined)
      } else if (selectedDomain === 'Communication') {
        matchesDomain = /speaking|english|german|french|communication/i.test(combined)
      } else if (selectedDomain === 'Productivity') {
        matchesDomain = /excel|sheets|notion|productivity/i.test(combined)
      }

      return matchesSearch && matchesDomain
    })
  }, [pool, searchQuery, selectedDomain])

  return (
    <section aria-labelledby="skillswap-heading">
      <header className="panel-head">
        <h2 id="skillswap-heading">Skill Swap</h2>
        <p>Teach what you know, search skills you need, and barter knowledge with campus peers.</p>
      </header>

      <form className="card" onSubmit={handleAdd} noValidate>
        <div className="grid2">
          <FormInput
            label="I can teach"
            name="teachSkill"
            value={teach}
            onChange={(e) => setTeach(e.target.value)}
            error={errors.teach}
            touched={touched.teach}
            placeholder="e.g. Photoshop or Java"
            required
          />
          <FormInput
            label="I want to learn"
            name="learnSkill"
            value={learn}
            onChange={(e) => setLearn(e.target.value)}
            error={errors.learn}
            touched={touched.learn}
            placeholder="e.g. Guitar or Excel"
            required
          />
        </div>
        <FormInput
          label="Your Name"
          name="skillUser"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name or roll no"
          style={{ maxWidth: 300 }}
        />
        <button type="submit" className="btn">
          Add to Skill Pool
        </button>
      </form>

      <div className="panel-head" style={{ marginTop: 10 }}>
        <h3 style={{ margin: 0 }}>Your Direct Matches</h3>
      </div>
      <div>
        {skills.length === 0 && (
          <p className="empty">Add your skills above so matching swaps can appear here.</p>
        )}
        {skills.length > 0 && perfect.length === 0 && partial.length === 0 && (
          <p className="empty">No direct mutual matches found yet. Check the whole skill pool below!</p>
        )}
        {perfect.map((p, i) => (
          <article className="match-card" key={'perfect-' + i}>
            <div className="tag-perfect">🤝 Perfect Match</div>
            <div className="who">You ↔ {p.name}</div>
            <div className="swap-line">
              You teach: <b>{you.teach}</b>
            </div>
            <div className="swap-line">
              {p.name} teaches: <b>{p.teach}</b>
            </div>
            <button
              type="button"
              className="btn small"
              disabled={connected.includes(p.name)}
              onClick={() => handleConnect(p.name)}
            >
              {connected.includes(p.name) ? 'Connected ✓' : 'Connect'}
            </button>
          </article>
        ))}
        {partial.map((p, i) => (
          <article className="match-card" style={{ borderColor: 'var(--border)' }} key={'partial-' + i}>
            <div className="tag-perfect" style={{ color: 'var(--ink-soft)' }}>
              Partial Match
            </div>
            <div className="who">You ↔ {p.name}</div>
            <div className="swap-line">
              You teach: <b>{you.teach}</b> · You want: <b>{you.learn}</b>
            </div>
            <div className="swap-line">
              {p.name} teaches: <b>{p.teach}</b> · wants: <b>{p.learn}</b>
            </div>
            <button
              type="button"
              className="btn small secondary"
              disabled={connected.includes(p.name)}
              onClick={() => handleConnect(p.name)}
            >
              {connected.includes(p.name) ? 'Connected ✓' : 'Connect'}
            </button>
          </article>
        ))}
      </div>

      <div className="panel-head" style={{ marginTop: 24 }}>
        <h3 style={{ margin: 0 }}>Browse Whole Campus Skill Pool</h3>
      </div>

      <div className="topic-filter-bar">
        <TopicSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search skills to learn or teach (e.g. Java, Guitar, Excel...)"
          count={filteredPool.length}
        />
        <Dropdown
          options={SKILL_DOMAINS}
          value={selectedDomain}
          onChange={setSelectedDomain}
        />
      </div>

      <div>
        {filteredPool.length === 0 && (
          <p className="empty">
            {searchQuery ? `No skills found matching "${searchQuery}".` : 'No skills in this category.'}
          </p>
        )}
        {filteredPool.map((s, i) => (
          <SkillPoolRow
            key={i}
            item={s}
            isConnected={connected.includes(s.name)}
            onConnect={handleConnect}
          />
        ))}
      </div>
    </section>
  )
}
