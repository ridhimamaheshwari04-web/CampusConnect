import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'

const BRANCH_OPTIONS = [
  { value: 'all', label: 'All Branches / Any', icon: '🏛️' },
  { value: 'CSE', label: 'Computer Science (CSE)', icon: '💻' },
  { value: 'IT', label: 'Information Technology (IT)', icon: '🌐' },
  { value: 'ECE', label: 'Electronics (ECE)', icon: '⚡' },
  { value: 'Mechanical', label: 'Mechanical Engg', icon: '⚙️' },
  { value: 'Civil', label: 'Civil Engg', icon: '🏗️' },
]

const TIMING_OPTIONS = [
  { value: 'all', label: 'Any Preferred Timing', icon: '⏱️' },
  { value: 'Morning', label: 'Morning (8 AM - 12 PM)', icon: '🌅' },
  { value: 'Afternoon', label: 'Afternoon (12 PM - 5 PM)', icon: '☀️' },
  { value: 'Evening', label: 'Evening (5 PM - 9 PM)', icon: '🌆' },
  { value: 'Night', label: 'Night Owl (9 PM onwards)', icon: '🌙' },
]

const PeerCard = React.memo(function PeerCard({ peer, isConnected, onConnect }) {
  return (
    <article className="match-item">
      <div>
        <div className="who">{peer.name}</div>
        <div className="meta">
          📖 {peer.subject} · 🏛️ {peer.branch} · ⏱️ {peer.timing}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div className="score">{peer.score > 0 ? `${peer.score} match pts` : 'Available'}</div>
        <button
          type="button"
          className="btn small secondary"
          disabled={isConnected}
          onClick={() => onConnect(peer.name)}
        >
          {isConnected ? 'Invited ✓' : 'Connect 🤝'}
        </button>
      </div>
    </article>
  )
})

export default function StudyMatch() {
  const { samplePeers } = useApp()
  const toast = useToast()
  const subjectInputRef = useRef(null)

  const [subject, setSubject] = useState('')
  const [branch, setBranch] = useState('all')
  const [timing, setTiming] = useState('all')
  const [connected, setConnected] = useState([])

  const [searchQuery, setSearchQuery] = useState('')
  const [activeTimingFilter, setActiveTimingFilter] = useState('all')

  useEffect(() => {
    subjectInputRef.current?.focus?.()
  }, [])

  const handleConnectPeer = useCallback(
    (peerName) => {
      setConnected((prev) => [...prev, peerName])
      toast.success(`Study invitation sent to ${peerName}! 📚`)
    },
    [toast]
  )

  const filteredPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const targetSubject = subject.trim().toLowerCase()

    return samplePeers
      .map((p) => {
        let score = 0
        if (targetSubject && p.subject.toLowerCase().includes(targetSubject)) score += 3
        if (branch !== 'all' && p.branch === branch) score += 2
        if (timing !== 'all' && p.timing === timing) score += 1
        return { ...p, score }
      })
      .filter((p) => {
        const matchesTiming = activeTimingFilter === 'all' || p.timing === activeTimingFilter
        const matchesBranch = branch === 'all' || p.branch === branch
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.subject.toLowerCase().includes(q) ||
          p.branch.toLowerCase().includes(q)

        return matchesTiming && matchesBranch && matchesSearch
      })
      .sort((a, b) => b.score - a.score)
  }, [samplePeers, subject, branch, timing, searchQuery, activeTimingFilter])

  return (
    <section aria-labelledby="studymatch-heading">
      <header className="panel-head">
        <h2 id="studymatch-heading">Study Partner Matching</h2>
        <p>Find and connect with peer study buddies based on subject topic, branch, and preferred study hours.</p>
      </header>

      <div className="card">
        <div className="grid3">
          <div>
            <label htmlFor="match-subject">Subject / Topic Focus</label>
            <input
              ref={subjectInputRef}
              id="match-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Data Structures or DBMS"
            />
          </div>
          <div>
            <label className="form-label">Target Branch</label>
            <Dropdown
              options={BRANCH_OPTIONS}
              value={branch}
              onChange={setBranch}
              placeholder="Select Branch"
            />
          </div>
          <div>
            <label className="form-label">Preferred Study Timing</label>
            <Dropdown
              options={TIMING_OPTIONS}
              value={timing}
              onChange={setTiming}
              placeholder="Select Timing"
            />
          </div>
        </div>
      </div>

      <div className="topic-filter-bar">
        <TopicSearch
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search study partners by student name, subject, or branch..."
          count={filteredPeers.length}
        />
        <Dropdown
          options={TIMING_OPTIONS}
          value={activeTimingFilter}
          onChange={setActiveTimingFilter}
        />
      </div>

      <div>
        {filteredPeers.length === 0 && (
          <p className="empty">
            {searchQuery
              ? `No study partners found matching "${searchQuery}".`
              : 'No matching study partners found. Try relaxing the branch or timing filters.'}
          </p>
        )}
        {filteredPeers.map((p, i) => (
          <PeerCard
            key={i}
            peer={p}
            isConnected={connected.includes(p.name)}
            onConnect={handleConnectPeer}
          />
        ))}
      </div>
    </section>
  )
}
