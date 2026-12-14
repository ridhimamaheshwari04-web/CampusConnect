import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useToast } from '../context/ToastContext.jsx'
import Button from '../components/ui/Button.jsx'
import Modal from '../components/ui/Modal.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import FormSelect from '../components/ui/FormSelect.jsx'
import FormTextarea from '../components/ui/FormTextarea.jsx'
import FormCheckbox from '../components/ui/FormCheckbox.jsx'
import TopicSearch from '../components/ui/TopicSearch.jsx'
import Dropdown from '../components/ui/Dropdown.jsx'

const INITIAL_FORM = {
  // Category selector: 'academic' or 'sports'
  category: 'academic',

  // Personal / Academic info (Shared)
  fullName: '',
  rollNo: '',
  email: '',
  phone: '',
  branch: 'Computer Science & Engineering',
  year: '3rd Year',
  gender: 'Male',

  // Academic specific fields
  academicTrack: 'Hackathon & Software Innovation (24h Sprint)',
  academicMode: 'Team',
  academicTeamName: '',
  academicTeamSize: '4 Members',
  academicTopic: '',
  academicMentor: '',
  academicAbstract: '',
  academicLink: '',

  // Sports specific fields
  sportTrack: 'Cricket Championship (T10 Tournament)',
  sportMode: 'Team / Squad',
  sportTeamName: '',
  sportCaptain: '',
  playerRole: 'All-Rounder',
  kitSize: 'M (Medium - 38)',
  emergencyName: '',
  emergencyPhone: '',
  medicalDeclaration: false,

  // Common final step
  experience: '',
  motivation: '',
  agreeTerms: false
}

const SEED_REGISTRATIONS = [
  {
    id: 101,
    regCode: 'REG-ACAD-101',
    category: 'academic',
    fullName: 'Devansh Aggarwal',
    rollNo: '2023CS108',
    email: 'devansh.aggarwal@campus.edu',
    phone: '9876543210',
    branch: 'Computer Science & Engineering',
    year: '3rd Year',
    gender: 'Male',
    track: 'Hackathon & Software Innovation (24h Sprint)',
    mode: 'Team',
    teamName: 'ByteBusters',
    teamSize: '4 Members',
    topic: 'Decentralized Campus Resource Sharing Protocol',
    mentor: 'Dr. S. K. Raman',
    abstract: 'An automated peer-to-peer asset tracker for college labs and library resources using smart contract state validation.',
    date: '2026-10-22',
    status: 'Approved'
  },
  {
    id: 102,
    regCode: 'REG-SPORT-202',
    category: 'sports',
    fullName: 'Ananya Deshmukh',
    rollNo: '2024EC045',
    email: 'ananya.d@campus.edu',
    phone: '9812345678',
    branch: 'Electronics & Communication',
    year: '2nd Year',
    gender: 'Female',
    track: 'Badminton Championship (Singles / Doubles)',
    mode: 'Individual / Singles',
    teamName: 'Solo',
    playerRole: 'Singles Competitor',
    kitSize: 'S (Small - 36)',
    emergencyName: 'Rajesh Deshmukh (Father)',
    emergencyPhone: '9822334455',
    experience: 'State-level Inter-School Badminton finalist (2024)',
    date: '2026-10-23',
    status: 'Approved'
  },
  {
    id: 103,
    regCode: 'REG-SPORT-203',
    category: 'sports',
    fullName: 'Kabir Varma',
    rollNo: '2022ME077',
    email: 'kabir.varma@campus.edu',
    phone: '9845123980',
    branch: 'Mechanical Engineering',
    year: '4th Year',
    gender: 'Male',
    track: 'Football Championship (11-a-side Tournament)',
    mode: 'Team / Squad',
    teamName: 'Mechanical Strikers FC',
    playerRole: 'Central Midfielder / Captain',
    kitSize: 'L (Large - 40)',
    emergencyName: 'Sunita Varma (Mother)',
    emergencyPhone: '9877112233',
    experience: 'University Football Team captain, 2 seasons',
    date: '2026-10-24',
    status: 'Confirmed'
  },
  {
    id: 104,
    regCode: 'REG-ACAD-104',
    category: 'academic',
    fullName: 'Pooja Iyer',
    rollNo: '2023IT033',
    email: 'pooja.iyer@campus.edu',
    phone: '9765432109',
    branch: 'Information Technology',
    year: '3rd Year',
    gender: 'Female',
    track: 'Research Paper Presentation & Symposium',
    mode: 'Solo (Individual)',
    teamName: 'Solo',
    topic: 'Comparative Analysis of Transformer Attention in Medical Imaging',
    mentor: 'Prof. Meenakshi Sundaram',
    abstract: 'Exploring lightweight vision transformers for MRI tumor classification under limited computational resource budgets.',
    date: '2026-10-25',
    status: 'Pending Review'
  }
]

const RegistrationCard = React.memo(function RegistrationCard({ reg, onSelect, onDelete }) {
  return (
    <article className="registration-card-item card">
      <div className="reg-item-header">
        <span className={`reg-badge-cat ${reg.category === 'academic' ? 'badge-academic' : 'badge-sports'}`}>
          {reg.category === 'academic' ? '🎓 Academic' : '🏆 Sports'}
        </span>
        <span className="reg-code mono">{reg.regCode}</span>
      </div>

      <h4 className="reg-student-name">{reg.fullName}</h4>
      <div className="reg-meta-line">
        <span>🆔 <b>{reg.rollNo}</b></span> · <span>{reg.branch}</span> ({reg.year})
      </div>

      <div className="reg-event-box">
        <div className="event-title"><b>Discipline:</b> {reg.track}</div>
        <div className="event-mode">
          <b>Format:</b> {reg.mode} {reg.teamName && reg.teamName !== 'Solo' ? `(${reg.teamName})` : ''}
        </div>
        {reg.category === 'sports' && reg.playerRole && (
          <div className="event-detail"><b>Role:</b> {reg.playerRole} · <b>Kit:</b> {reg.kitSize}</div>
        )}
        {reg.category === 'academic' && reg.topic && (
          <div className="event-detail"><b>Topic:</b> {reg.topic}</div>
        )}
      </div>

      <div className="reg-item-footer">
        <span className="reg-date">📅 {reg.date}</span>
        <div className="reg-actions">
          <Button
            variant="secondary"
            size="small"
            onClick={() => onSelect(reg)}
          >
            View Details
          </Button>
          <Button
            variant="danger"
            size="small"
            onClick={() => onDelete(reg.id)}
          >
            Delete
          </Button>
        </div>
      </div>
    </article>
  )
})

export default function RegistrationForm(){
  const { category: routeCategory } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [registrations, setRegistrations] = useLocalStorage('cc_fest_registrations', SEED_REGISTRATIONS)
  const formTopRef = useRef(null)

  const [activeTab, setActiveTab] = useState('register')
  const [formStep, setFormStep] = useState('personal') // 'personal', 'details', 'final'
  const [formData, setFormData] = useState(() => ({
    ...INITIAL_FORM,
    category: routeCategory === 'sports' ? 'sports' : 'academic'
  }))

  useEffect(() => {
    if (routeCategory === 'academic' || routeCategory === 'sports') {
      setFormData((prev) => ({ ...prev, category: routeCategory }))
    }
  }, [routeCategory])

  useEffect(() => {
    formTopRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
  }, [formStep])
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [previewModal, setPreviewModal] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Directory Filtering & Sorting
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all') // 'all', 'academic', 'sports'
  const [sortBy, setSortBy] = useState('newest')

  /* Validation logic for both Academic and Sports fields */
  function validateField(name, value, allValues = formData){
    switch (name) {
      // Shared Personal Fields
      case 'fullName':
        if (!value || !value.trim()) return 'Student full name is required'
        if (value.trim().length < 3) return 'Name must be at least 3 characters'
        if (!/^[a-zA-Z\s.]+$/.test(value.trim())) return 'Name should contain letters, spaces, or periods only'
        return ''

      case 'rollNo':
        if (!value || !value.trim()) return 'Roll number / Student ID is required'
        if (!/^[0-9]{2,4}[A-Za-z]{2,4}[0-9]{2,5}$/.test(value.trim())) {
          return 'Enter valid college ID format (e.g. 2024CS042 or 23IT101)'
        }
        return ''

      case 'email':
        if (!value || !value.trim()) return 'Campus email is required'
        if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value.trim())) {
          return 'Enter a valid email address (e.g. name@campus.edu)'
        }
        return ''

      case 'phone':
        if (!value || !value.trim()) return '10-digit mobile number is required'
        if (!/^[6-9]\d{9}$/.test(value.trim())) {
          return 'Enter a valid 10-digit mobile number starting with 6-9'
        }
        return ''

      // Academic Fields
      case 'academicTopic':
        if (allValues.category === 'academic') {
          if (!value || !value.trim()) return 'Project / Research Topic title is required'
          if (value.trim().length < 5) return 'Title must be at least 5 characters long'
        }
        return ''

      case 'academicTeamName':
        if (allValues.category === 'academic' && allValues.academicMode === 'Team') {
          if (!value || !value.trim()) return 'Team name is required for team participation'
          if (value.trim().length < 2) return 'Team name must be at least 2 characters'
        }
        return ''

      case 'academicAbstract':
        if (allValues.category === 'academic') {
          if (!value || !value.trim()) return 'Abstract / Project description is required'
          if (value.trim().length < 25) return `Abstract must be at least 25 characters (current: ${value.trim().length})`
        }
        return ''

      case 'academicLink':
        if (allValues.category === 'academic' && value && value.trim()) {
          if (!/^https?:\/\/.+/.test(value.trim())) {
            return 'URL must start with http:// or https://'
          }
        }
        return ''

      // Sports Fields
      case 'sportTeamName':
        if (allValues.category === 'sports' && allValues.sportMode === 'Team / Squad') {
          if (!value || !value.trim()) return 'Squad / Team name is required'
          if (value.trim().length < 2) return 'Squad name must be at least 2 characters'
        }
        return ''

      case 'sportCaptain':
        if (allValues.category === 'sports' && allValues.sportMode === 'Team / Squad') {
          if (!value || !value.trim()) return 'Captain name or designation is required'
        }
        return ''

      case 'playerRole':
        if (allValues.category === 'sports') {
          if (!value || !value.trim()) return 'Playing position / discipline is required'
        }
        return ''

      case 'emergencyName':
        if (allValues.category === 'sports') {
          if (!value || !value.trim()) return 'Emergency contact name is required for sports safety'
          if (value.trim().length < 3) return 'Enter a valid name (at least 3 characters)'
        }
        return ''

      case 'emergencyPhone':
        if (allValues.category === 'sports') {
          if (!value || !value.trim()) return 'Emergency contact phone number is required'
          if (!/^[6-9]\d{9}$/.test(value.trim())) return 'Enter a valid 10-digit emergency contact number'
          if (value.trim() === allValues.phone.trim()) return 'Emergency number must be different from student mobile number'
        }
        return ''

      case 'medicalDeclaration':
        if (allValues.category === 'sports' && !value) {
          return 'Physical fitness declaration is mandatory for sports participation'
        }
        return ''

      // Final Step Fields
      case 'motivation':
        if (!value || !value.trim()) return 'Please explain why you wish to participate'
        if (value.trim().length < 15) return `Motivation statement must be at least 15 characters (current: ${value.trim().length})`
        return ''

      case 'agreeTerms':
        if (!value) return 'You must agree to the Campus Code of Conduct and event rules'
        return ''

      default:
        return ''
    }
  }

  function handleInputChange(e){
    const { name, value, type, checked } = e.target
    const val = type === 'checkbox' ? checked : value
    const updatedForm = { ...formData, [name]: val }
    setFormData(updatedForm)

    if (touched[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, val, updatedForm)
      }))
    }
  }

  const handleCategoryChange = useCallback((newCategory) => {
    setFormData((prev) => ({
      ...prev,
      category: newCategory
    }))
    navigate(`/register/${newCategory}`)
    // Clear category-specific errors
    setErrors((prev) => {
      const next = { ...prev }
      delete next.academicTopic
      delete next.academicTeamName
      delete next.academicAbstract
      delete next.academicLink
      delete next.sportTeamName
      delete next.sportCaptain
      delete next.playerRole
      delete next.emergencyName
      delete next.emergencyPhone
      delete next.medicalDeclaration
      return next
    })
    toast.info(`Switched to ${newCategory === 'academic' ? '🎓 Academic' : '🏆 Sports'} Registration Form`)
  }, [navigate, toast])

  function handleBlur(e){
    const { name, value, type, checked } = e.target
    const val = type === 'checkbox' ? checked : value
    setTouched((prev) => ({ ...prev, [name]: true }))
    setErrors((prev) => ({ ...prev, [name]: validateField(name, val, formData) }))
  }

  function validateStep(step){
    const stepErrors = {}

    if (step === 'personal') {
      stepErrors.fullName = validateField('fullName', formData.fullName)
      stepErrors.rollNo = validateField('rollNo', formData.rollNo)
      stepErrors.email = validateField('email', formData.email)
      stepErrors.phone = validateField('phone', formData.phone)
      setTouched((prev) => ({
        ...prev,
        fullName: true,
        rollNo: true,
        email: true,
        phone: true
      }))
    } else if (step === 'details') {
      if (formData.category === 'academic') {
        stepErrors.academicTopic = validateField('academicTopic', formData.academicTopic)
        stepErrors.academicAbstract = validateField('academicAbstract', formData.academicAbstract)
        if (formData.academicMode === 'Team') {
          stepErrors.academicTeamName = validateField('academicTeamName', formData.academicTeamName)
          setTouched((prev) => ({ ...prev, academicTeamName: true }))
        }
        if (formData.academicLink) {
          stepErrors.academicLink = validateField('academicLink', formData.academicLink)
          setTouched((prev) => ({ ...prev, academicLink: true }))
        }
        setTouched((prev) => ({ ...prev, academicTopic: true, academicAbstract: true }))
      } else {
        // Sports
        stepErrors.playerRole = validateField('playerRole', formData.playerRole)
        stepErrors.emergencyName = validateField('emergencyName', formData.emergencyName)
        stepErrors.emergencyPhone = validateField('emergencyPhone', formData.emergencyPhone)
        stepErrors.medicalDeclaration = validateField('medicalDeclaration', formData.medicalDeclaration)

        if (formData.sportMode === 'Team / Squad') {
          stepErrors.sportTeamName = validateField('sportTeamName', formData.sportTeamName)
          stepErrors.sportCaptain = validateField('sportCaptain', formData.sportCaptain)
          setTouched((prev) => ({ ...prev, sportTeamName: true, sportCaptain: true }))
        }
        setTouched((prev) => ({
          ...prev,
          playerRole: true,
          emergencyName: true,
          emergencyPhone: true,
          medicalDeclaration: true
        }))
      }
    } else if (step === 'final') {
      stepErrors.motivation = validateField('motivation', formData.motivation)
      stepErrors.agreeTerms = validateField('agreeTerms', formData.agreeTerms)
      setTouched((prev) => ({ ...prev, motivation: true, agreeTerms: true }))
    }

    setErrors((prev) => ({ ...prev, ...stepErrors }))
    const hasError = Object.values(stepErrors).some(Boolean)
    return !hasError
  }

  function handleNextStep(current, next){
    if (validateStep(current)) {
      setFormStep(next)
    } else {
      toast.error('Please fill all required fields correctly before moving to the next step.')
    }
  }

  function handleOpenPreview(){
    if (validateStep('final')) {
      setPreviewModal(true)
    } else {
      toast.error('Please review the required fields and accept the terms to preview.')
    }
  }

  async function handleFinalSubmit(){
    setSubmitting(true)
    // Simulate server processing time
    await new Promise((resolve) => setTimeout(resolve, 600))

    const isAcademic = formData.category === 'academic'
    const newRecord = {
      id: Date.now(),
      regCode: `REG-${isAcademic ? 'ACAD' : 'SPORT'}-${Math.floor(100 + Math.random() * 900)}`,
      category: formData.category,
      fullName: formData.fullName.trim(),
      rollNo: formData.rollNo.trim().toUpperCase(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      branch: formData.branch,
      year: formData.year,
      gender: formData.gender,
      track: isAcademic ? formData.academicTrack : formData.sportTrack,
      mode: isAcademic ? formData.academicMode : formData.sportMode,
      teamName: isAcademic
        ? (formData.academicMode === 'Team' ? formData.academicTeamName.trim() : 'Solo')
        : (formData.sportMode.includes('Squad') ? formData.sportTeamName.trim() : 'Solo'),
      teamSize: isAcademic ? formData.academicTeamSize : undefined,
      topic: isAcademic ? formData.academicTopic.trim() : undefined,
      mentor: isAcademic ? formData.academicMentor.trim() : undefined,
      abstract: isAcademic ? formData.academicAbstract.trim() : undefined,
      projectLink: isAcademic ? formData.academicLink.trim() : undefined,
      playerRole: !isAcademic ? formData.playerRole.trim() : undefined,
      kitSize: !isAcademic ? formData.kitSize : undefined,
      emergencyName: !isAcademic ? formData.emergencyName.trim() : undefined,
      emergencyPhone: !isAcademic ? formData.emergencyPhone.trim() : undefined,
      experience: formData.experience.trim() || 'None reported',
      motivation: formData.motivation.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: 'Confirmed'
    }

    setRegistrations([newRecord, ...registrations])
    setSubmitting(false)
    setPreviewModal(false)
    toast.success(`🎉 ${isAcademic ? 'Academic' : 'Sports'} form submitted successfully for ${formData.fullName}!`)

    // Reset Form
    setFormData(INITIAL_FORM)
    setTouched({})
    setErrors({})
    setFormStep('personal')
    setActiveTab('directory')
  }

  const handleDeleteRegistration = useCallback((id) => {
    setRegistrations((prev) => prev.filter((r) => r.id !== id))
    toast.info('Registration entry removed.')
    setSelectedRecord((prev) => (prev && prev.id === id ? null : prev))
  }, [setRegistrations, toast])

  // Filtered & Sorted Registrations
  const filteredRegistrations = useMemo(() => {
    return registrations
      .filter((reg) => {
        const matchesCategory = categoryFilter === 'all' || reg.category === categoryFilter
        const q = searchQuery.toLowerCase().trim()
        if (!q) return matchesCategory

        const matchesSearch =
          reg.fullName.toLowerCase().includes(q) ||
          reg.rollNo.toLowerCase().includes(q) ||
          reg.branch.toLowerCase().includes(q) ||
          (reg.track && reg.track.toLowerCase().includes(q)) ||
          (reg.teamName && reg.teamName.toLowerCase().includes(q)) ||
          (reg.topic && reg.topic.toLowerCase().includes(q))

        return matchesCategory && matchesSearch
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.id - a.id
        if (sortBy === 'name') return a.fullName.localeCompare(b.fullName)
        if (sortBy === 'branch') return a.branch.localeCompare(b.branch)
        return 0
      })
  }, [registrations, categoryFilter, searchQuery, sortBy])

  const academicCount = registrations.filter((r) => r.category === 'academic').length
  const sportsCount = registrations.filter((r) => r.category === 'sports').length

  return (
    <section className="tab-panel active registration-page" aria-labelledby="reg-heading" ref={formTopRef}>
      <header className="panel-head">
        <h2 id="reg-heading">Student Sports &amp; Academic Registration</h2>
        <p>Complete validated enrollment portal for inter-department sports tournaments and academic symposiums.</p>
      </header>

      {/* TOP TABS: REGISTRATION FORM vs REGISTERED DIRECTORY */}
      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'register', label: 'New Registration Form', icon: '📝' },
          { id: 'directory', label: 'Enrolled Students Directory', icon: '👥', badge: registrations.length }
        ]}
      />

      {activeTab === 'register' ? (
        <div className="card registration-card" style={{ marginTop: '20px', maxWidth: '820px' }}>
          {/* CATEGORY SELECTOR PILLS */}
          <div className="category-selection-banner">
            <span className="cat-banner-title">Choose Form Category:</span>
            <div className="cat-selector-buttons">
              <button
                type="button"
                className={`cat-pill-btn ${formData.category === 'academic' ? 'active-academic' : ''}`}
                onClick={() => handleCategoryChange('academic')}
              >
                <span className="cat-icon">🎓</span>
                <span className="cat-text">Academic Registration</span>
                <span className="cat-badge">Symposium & Hackathon</span>
              </button>
              <button
                type="button"
                className={`cat-pill-btn ${formData.category === 'sports' ? 'active-sports' : ''}`}
                onClick={() => handleCategoryChange('sports')}
              >
                <span className="cat-icon">🏆</span>
                <span className="cat-text">Sports Registration</span>
                <span className="cat-badge">Tournaments & Athletics</span>
              </button>
            </div>
          </div>

          {/* STEP PROGRESS INDICATORS */}
          <div className="form-step-indicators">
            <button
              type="button"
              className={`step-btn ${formStep === 'personal' ? 'active' : ''}`}
              onClick={() => setFormStep('personal')}
            >
              1. Student Identity
            </button>
            <button
              type="button"
              className={`step-btn ${formStep === 'details' ? 'active' : ''}`}
              onClick={() => handleNextStep('personal', 'details')}
            >
              2. {formData.category === 'academic' ? 'Academic Track & Topic' : 'Sport & Discipline'}
            </button>
            <button
              type="button"
              className={`step-btn ${formStep === 'final' ? 'active' : ''}`}
              onClick={() => handleNextStep('details', 'final')}
            >
              3. Verification & Submit
            </button>
          </div>

          <form onSubmit={(e) => e.preventDefault()} noValidate style={{ marginTop: '24px' }}>
            {/* STEP 1: PERSONAL & STUDENT DETAILS */}
            {formStep === 'personal' && (
              <div className="form-step-section">
                <div className="section-intro">
                  <h3>Step 1: Student Identity & Academic Profile</h3>
                  <p>Please enter your verified university identity credentials.</p>
                </div>

                <div className="grid2">
                  <FormInput
                    label="Full Name"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    error={errors.fullName}
                    touched={touched.fullName}
                    placeholder="e.g. Rahul Sharma"
                    required
                  />

                  <FormInput
                    label="College Roll Number / Student ID"
                    name="rollNo"
                    value={formData.rollNo}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    error={errors.rollNo}
                    touched={touched.rollNo}
                    placeholder="e.g. 2024CS042"
                    hint="Format: Year + Branch + Roll (e.g. 2024CS042)"
                    required
                  />
                </div>

                <div className="grid2">
                  <FormInput
                    label="Campus / Student Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    error={errors.email}
                    touched={touched.email}
                    placeholder="student@campus.edu"
                    hint="Official email for event confirmation"
                    required
                  />

                  <FormInput
                    label="Contact Mobile Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    error={errors.phone}
                    touched={touched.phone}
                    placeholder="10-digit mobile number"
                    hint="Enter 10 digits starting with 6-9"
                    required
                  />
                </div>

                <div className="grid3">
                  <FormSelect
                    label="Department / Branch"
                    name="branch"
                    value={formData.branch}
                    onChange={handleInputChange}
                    options={[
                      'Computer Science & Engineering',
                      'Information Technology',
                      'Electronics & Communication',
                      'Mechanical Engineering',
                      'Civil Engineering',
                      'Electrical & Electronics',
                      'Biotechnology & Bioinformatics',
                      'Management & Business Studies'
                    ]}
                    required
                  />

                  <FormSelect
                    label="Year of Study"
                    name="year"
                    value={formData.year}
                    onChange={handleInputChange}
                    options={['1st Year', '2nd Year', '3rd Year', '4th Year (Final)']}
                    required
                  />

                  <FormSelect
                    label="Gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    options={['Male', 'Female', 'Other']}
                    required
                  />
                </div>

                <div className="form-action-row" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <Button
                    variant="primary"
                    onClick={() => handleNextStep('personal', 'details')}
                  >
                    Next: {formData.category === 'academic' ? 'Academic Details →' : 'Sports Details →'}
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 2: CATEGORY SPECIFIC (ACADEMIC OR SPORTS) */}
            {formStep === 'details' && (
              <div className="form-step-section">
                {formData.category === 'academic' ? (
                  /* --- ACADEMIC REGISTRATION FIELDS --- */
                  <div className="academic-form-block">
                    <div className="section-intro">
                      <div className="section-badge academic-badge">🎓 Academic Event Form</div>
                      <h3>Academic Competition & Project Details</h3>
                      <p>Specify your academic track, research topic, and project abstract.</p>
                    </div>

                    <FormSelect
                      label="Select Academic Track / Event"
                      name="academicTrack"
                      value={formData.academicTrack}
                      onChange={handleInputChange}
                      options={[
                        'Hackathon & Software Innovation (24h Sprint)',
                        'Research Paper Presentation & Symposium',
                        'Robotics & Embedded IoT Hardware Expo',
                        'Technical Quiz & Inter-College Debate',
                        'Data Science & AI Predictive Challenge',
                        'Mathematics & Algorithmic Olympiad'
                      ]}
                      required
                    />

                    <div className="grid2">
                      <FormSelect
                        label="Participation Format"
                        name="academicMode"
                        value={formData.academicMode}
                        onChange={handleInputChange}
                        options={['Solo (Individual)', 'Team']}
                        required
                      />

                      {formData.academicMode === 'Team' && (
                        <FormSelect
                          label="Team Size"
                          name="academicTeamSize"
                          value={formData.academicTeamSize}
                          onChange={handleInputChange}
                          options={['2 Members', '3 Members', '4 Members', '5 Members']}
                        />
                      )}
                    </div>

                    {formData.academicMode === 'Team' && (
                      <div className="conditional-highlight-box">
                        <div className="box-title">👥 Team Information</div>
                        <FormInput
                          label="Team Name"
                          name="academicTeamName"
                          value={formData.academicTeamName}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          error={errors.academicTeamName}
                          touched={touched.academicTeamName}
                          placeholder="e.g. AlgoNinjas or DataWizards"
                          required
                        />
                      </div>
                    )}

                    <div className="grid2">
                      <FormInput
                        label="Project / Paper Title"
                        name="academicTopic"
                        value={formData.academicTopic}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        error={errors.academicTopic}
                        touched={touched.academicTopic}
                        placeholder="e.g. Distributed IoT Mesh Architecture"
                        hint="Concise title for conference program"
                        required
                      />

                      <FormInput
                        label="Faculty Mentor / Guide (Optional)"
                        name="academicMentor"
                        value={formData.academicMentor}
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        placeholder="e.g. Dr. A. Sharma"
                        hint="Name of faculty advising this project"
                      />
                    </div>

                    <FormTextarea
                      label="Project Abstract / Research Summary"
                      name="academicAbstract"
                      value={formData.academicAbstract}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      error={errors.academicAbstract}
                      touched={touched.academicAbstract}
                      placeholder="Summarize the core problem statement, methodology, and expected results (minimum 25 characters)..."
                      rows={4}
                      maxLength={500}
                      required
                    />

                    <FormInput
                      label="Repository / Presentation Link (Optional)"
                      name="academicLink"
                      value={formData.academicLink}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      error={errors.academicLink}
                      touched={touched.academicLink}
                      placeholder="https://github.com/username/project or Google Drive link"
                      hint="Link to prototype, paper draft, or slide deck"
                    />
                  </div>
                ) : (
                  /* --- SPORTS REGISTRATION FIELDS --- */
                  <div className="sports-form-block">
                    <div className="section-intro">
                      <div className="section-badge sports-badge">🏆 Sports Tournament Form</div>
                      <h3>Sports Discipline & Fitness Credentials</h3>
                      <p>Select your tournament sport, kit requirements, and safety contacts.</p>
                    </div>

                    <FormSelect
                      label="Select Sport / Tournament"
                      name="sportTrack"
                      value={formData.sportTrack}
                      onChange={handleInputChange}
                      options={[
                        'Cricket Championship (T10 Tournament)',
                        'Football Championship (11-a-side Tournament)',
                        'Badminton Championship (Singles / Doubles)',
                        'Basketball League (5v5 Inter-Department)',
                        'Table Tennis (Singles / Doubles)',
                        'Athletics (100m, 200m, 400m, 4x100m Relay)',
                        'Volleyball Inter-Year Championship',
                        'Chess Open Championship'
                      ]}
                      required
                    />

                    <div className="grid2">
                      <FormSelect
                        label="Participation Type"
                        name="sportMode"
                        value={formData.sportMode}
                        onChange={handleInputChange}
                        options={['Team / Squad', 'Individual / Singles']}
                        required
                      />

                      <FormSelect
                        label="Official Jersey / Kit Size"
                        name="kitSize"
                        value={formData.kitSize}
                        onChange={handleInputChange}
                        options={[
                          'S (Small - 36)',
                          'M (Medium - 38)',
                          'L (Large - 40)',
                          'XL (Extra Large - 42)',
                          'XXL (Double Extra Large - 44)'
                        ]}
                        required
                      />
                    </div>

                    {formData.sportMode === 'Team / Squad' && (
                      <div className="conditional-highlight-box sports-box">
                        <div className="box-title">🛡️ Squad & Captain Information</div>
                        <div className="grid2">
                          <FormInput
                            label="Squad / Team Name"
                            name="sportTeamName"
                            value={formData.sportTeamName}
                            onChange={handleInputChange}
                            onBlur={handleBlur}
                            error={errors.sportTeamName}
                            touched={touched.sportTeamName}
                            placeholder="e.g. Mechanical Strikers or CSE Titans"
                            required
                          />

                          <FormInput
                            label="Captain Name & Roll No"
                            name="sportCaptain"
                            value={formData.sportCaptain}
                            onChange={handleInputChange}
                            onBlur={handleBlur}
                            error={errors.sportCaptain}
                            touched={touched.sportCaptain}
                            placeholder="e.g. Virat Sen (2023CS012)"
                            required
                          />
                        </div>
                      </div>
                    )}

                    <FormInput
                      label="Playing Position / Primary Event Discipline"
                      name="playerRole"
                      value={formData.playerRole}
                      onChange={handleInputChange}
                      onBlur={handleBlur}
                      error={errors.playerRole}
                      touched={touched.playerRole}
                      placeholder="e.g. All-Rounder, Striker, Point Guard, 100m Sprint"
                      hint="Specify your role or event category"
                      required
                    />

                    <div className="safety-emergency-box">
                      <div className="box-title" style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>🚨</span> Emergency Medical Contacts (Mandatory for Sports)
                      </div>
                      <div className="grid2" style={{ marginTop: '10px' }}>
                        <FormInput
                          label="Emergency Contact Person Name"
                          name="emergencyName"
                          value={formData.emergencyName}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          error={errors.emergencyName}
                          touched={touched.emergencyName}
                          placeholder="e.g. S. K. Sharma (Parent / Guardian)"
                          required
                        />

                        <FormInput
                          label="Emergency Contact Phone"
                          name="emergencyPhone"
                          value={formData.emergencyPhone}
                          onChange={handleInputChange}
                          onBlur={handleBlur}
                          error={errors.emergencyPhone}
                          touched={touched.emergencyPhone}
                          placeholder="10-digit emergency number"
                          hint="Must differ from your personal contact"
                          required
                        />
                      </div>
                    </div>

                    <FormCheckbox
                      label="Medical & Physical Fitness Clearance Declaration"
                      description="I certify that I am medically cleared, physically fit to compete in intensive athletic activities, and have no undisclosed cardiovascular/respiratory conditions."
                      checked={formData.medicalDeclaration}
                      onChange={(e) => {
                        const val = e.target.checked
                        setFormData((prev) => ({ ...prev, medicalDeclaration: val }))
                        if (touched.medicalDeclaration) {
                          setErrors((prev) => ({
                            ...prev,
                            medicalDeclaration: validateField('medicalDeclaration', val)
                          }))
                        }
                      }}
                      error={errors.medicalDeclaration}
                      touched={touched.medicalDeclaration}
                      required
                    />
                  </div>
                )}

                <div className="form-action-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                  <Button
                    variant="secondary"
                    onClick={() => setFormStep('personal')}
                  >
                    ← Back: Identity Info
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleNextStep('details', 'final')}
                  >
                    Next: Motivation & Submit →
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3: EXPERIENCE, MOTIVATION & CONFIRMATION */}
            {formStep === 'final' && (
              <div className="form-step-section">
                <div className="section-intro">
                  <h3>Step 3: Track Record & Motivation Statement</h3>
                  <p>Provide your previous experience and statement of purpose for participation.</p>
                </div>

                <FormInput
                  label="Past Experience / Relevant Achievements (Optional)"
                  name="experience"
                  value={formData.experience}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  placeholder={
                    formData.category === 'academic'
                      ? 'e.g. 1st Place in Intra-College Coding Contest 2025'
                      : 'e.g. State-level badminton player, Zonal athletics champion'
                  }
                  hint="Highlight past awards, competitions, or certificates"
                />

                <FormTextarea
                  label="Statement of Purpose / Why do you want to participate?"
                  name="motivation"
                  value={formData.motivation}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  error={errors.motivation}
                  touched={touched.motivation}
                  placeholder="Share what drives your participation, your goals for this event, and what you aim to achieve..."
                  rows={4}
                  maxLength={400}
                  required
                />

                <div className="terms-container" style={{ background: 'var(--bg)', padding: '16px', borderRadius: '10px', marginTop: '16px' }}>
                  <FormCheckbox
                    label="Campus Code of Conduct & Rules Agreement"
                    description="I acknowledge that I will adhere to the institution's sportsmanship standards, academic integrity guidelines, and event regulations. Any misconduct may result in disqualification."
                    checked={formData.agreeTerms}
                    onChange={(e) => {
                      const val = e.target.checked
                      setFormData((prev) => ({ ...prev, agreeTerms: val }))
                      if (touched.agreeTerms) {
                        setErrors((prev) => ({
                          ...prev,
                          agreeTerms: validateField('agreeTerms', val)
                        }))
                      }
                    }}
                    error={errors.agreeTerms}
                    touched={touched.agreeTerms}
                    required
                  />
                </div>

                <div className="form-action-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                  <Button
                    variant="secondary"
                    onClick={() => setFormStep('details')}
                  >
                    ← Back: Event Details
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleOpenPreview}
                  >
                    Preview & Confirm Application 📋
                  </Button>
                </div>
              </div>
            )}
          </form>
        </div>
      ) : (
        /* --- DIRECTORY TAB (REGISTERED STUDENTS) --- */
        <div className="enrolled-directory-view" style={{ marginTop: '20px' }}>
          {/* FILTER CONTROLS */}
          <div className="directory-filters-bar card">
            <div className="grid3">
              <div>
                <label>Filter by Category</label>
                <div className="category-filter-buttons">
                  <button
                    type="button"
                    className={`cat-filter-btn ${categoryFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setCategoryFilter('all')}
                  >
                    All ({registrations.length})
                  </button>
                  <button
                    type="button"
                    className={`cat-filter-btn ${categoryFilter === 'academic' ? 'active' : ''}`}
                    onClick={() => setCategoryFilter('academic')}
                  >
                    🎓 Academic ({academicCount})
                  </button>
                  <button
                    type="button"
                    className={`cat-filter-btn ${categoryFilter === 'sports' ? 'active' : ''}`}
                    onClick={() => setCategoryFilter('sports')}
                  >
                    🏆 Sports ({sportsCount})
                  </button>
                </div>
              </div>

              <div>
                <label>Search Directory</label>
                <TopicSearch
                  placeholder="Search student, roll no, sport/track..."
                  value={searchQuery}
                  onChange={setSearchQuery}
                  count={filteredRegistrations.length}
                />
              </div>

              <div>
                <label>Sort By</label>
                <Dropdown
                  options={[
                    { value: 'newest', label: 'Newest First', icon: '🆕' },
                    { value: 'name', label: 'Student Name (A-Z)', icon: '🔤' },
                    { value: 'branch', label: 'Department / Branch', icon: '🏛️' }
                  ]}
                  value={sortBy}
                  onChange={setSortBy}
                />
              </div>
            </div>
          </div>

          {/* LIST OF ENROLLED STUDENTS */}
          <div className="directory-results-container">
            {filteredRegistrations.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
                <span style={{ fontSize: '2.5rem' }}>📭</span>
                <h3 style={{ margin: '12px 0 6px 0' }}>No registrations found</h3>
                <p style={{ color: 'var(--ink-soft)' }}>
                  {searchQuery ? `No results match "${searchQuery}".` : 'No registrations in this category yet.'}
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setCategoryFilter('all')
                    setSearchQuery('')
                  }}
                  style={{ marginTop: '12px' }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="registrations-grid">
                {filteredRegistrations.map((reg) => (
                  <RegistrationCard
                    key={reg.id}
                    reg={reg}
                    onSelect={setSelectedRecord}
                    onDelete={handleDeleteRegistration}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PREVIEW & SUBMISSION MODAL */}
      <Modal
        isOpen={previewModal}
        onClose={() => setPreviewModal(false)}
        title="Confirm Application Details"
        footer={
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', width: '100%' }}>
            <Button
              variant="secondary"
              onClick={() => setPreviewModal(false)}
              disabled={submitting}
            >
              Make Changes
            </Button>
            <Button
              variant="primary"
              onClick={handleFinalSubmit}
              loading={submitting}
            >
              Confirm & Submit Application 🚀
            </Button>
          </div>
        }
      >
        <div className="preview-modal-body">
          <div className={`preview-header-banner ${formData.category === 'academic' ? 'preview-academic' : 'preview-sports'}`}>
            <span style={{ fontSize: '1.4rem' }}>{formData.category === 'academic' ? '🎓' : '🏆'}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                {formData.category === 'academic' ? 'Academic Symposium & Event Application' : 'Sports Tournament Application'}
              </div>
              <div style={{ fontSize: '.8rem', opacity: 0.9 }}>
                {formData.fullName} ({formData.rollNo.toUpperCase()})
              </div>
            </div>
          </div>

          <div className="preview-details-grid" style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="preview-row">
              <span className="preview-label">Student Name:</span>
              <span className="preview-val"><b>{formData.fullName}</b></span>
            </div>
            <div className="preview-row">
              <span className="preview-label">Roll Number:</span>
              <span className="preview-val mono">{formData.rollNo.toUpperCase()}</span>
            </div>
            <div className="preview-row">
              <span className="preview-label">Department & Year:</span>
              <span className="preview-val">{formData.branch} ({formData.year})</span>
            </div>
            <div className="preview-row">
              <span className="preview-label">Email & Phone:</span>
              <span className="preview-val">{formData.email} · {formData.phone}</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />

            {formData.category === 'academic' ? (
              <>
                <div className="preview-row">
                  <span className="preview-label">Academic Track:</span>
                  <span className="preview-val"><b>{formData.academicTrack}</b></span>
                </div>
                <div className="preview-row">
                  <span className="preview-label">Format:</span>
                  <span className="preview-val">{formData.academicMode} {formData.academicMode === 'Team' ? `(${formData.academicTeamName} - ${formData.academicTeamSize})` : ''}</span>
                </div>
                <div className="preview-row">
                  <span className="preview-label">Topic Title:</span>
                  <span className="preview-val">{formData.academicTopic}</span>
                </div>
                {formData.academicMentor && (
                  <div className="preview-row">
                    <span className="preview-label">Mentor:</span>
                    <span className="preview-val">{formData.academicMentor}</span>
                  </div>
                )}
                <div className="preview-row">
                  <span className="preview-label">Abstract:</span>
                  <span className="preview-val" style={{ fontSize: '.84rem', color: 'var(--ink-soft)' }}>{formData.academicAbstract}</span>
                </div>
              </>
            ) : (
              <>
                <div className="preview-row">
                  <span className="preview-label">Sport / Event:</span>
                  <span className="preview-val"><b>{formData.sportTrack}</b></span>
                </div>
                <div className="preview-row">
                  <span className="preview-label">Format & Role:</span>
                  <span className="preview-val">{formData.sportMode} · {formData.playerRole}</span>
                </div>
                {formData.sportMode === 'Team / Squad' && (
                  <div className="preview-row">
                    <span className="preview-label">Squad & Captain:</span>
                    <span className="preview-val">{formData.sportTeamName} (Captain: {formData.sportCaptain})</span>
                  </div>
                )}
                <div className="preview-row">
                  <span className="preview-label">Jersey Size:</span>
                  <span className="preview-val">{formData.kitSize}</span>
                </div>
                <div className="preview-row">
                  <span className="preview-label">Emergency Contact:</span>
                  <span className="preview-val">{formData.emergencyName} ({formData.emergencyPhone})</span>
                </div>
              </>
            )}

            <div className="preview-row">
              <span className="preview-label">Motivation:</span>
              <span className="preview-val" style={{ fontSize: '.84rem', color: 'var(--ink-soft)' }}>{formData.motivation}</span>
            </div>
          </div>
        </div>
      </Modal>

      {/* DETAILED STUDENT VIEW MODAL */}
      <Modal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title={selectedRecord ? `${selectedRecord.fullName} - ${selectedRecord.regCode}` : 'Registration Details'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
            <Button variant="primary" onClick={() => setSelectedRecord(null)}>Close</Button>
          </div>
        }
      >
        {selectedRecord && (
          <div className="student-detail-modal-body">
            <div className={`detail-modal-header ${selectedRecord.category === 'academic' ? 'badge-academic' : 'badge-sports'}`}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                {selectedRecord.category === 'academic' ? '🎓 Academic Event Registration' : '🏆 Sports Tournament Registration'}
              </div>
              <div className="mono" style={{ fontSize: '.82rem' }}>Registration ID: {selectedRecord.regCode}</div>
            </div>

            <div className="detail-sections" style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="detail-group">
                <label className="form-label">Student Information</label>
                <div><b>Name:</b> {selectedRecord.fullName} ({selectedRecord.gender})</div>
                <div><b>Roll Number:</b> {selectedRecord.rollNo}</div>
                <div><b>Branch & Year:</b> {selectedRecord.branch} · {selectedRecord.year}</div>
                <div><b>Contact:</b> {selectedRecord.email} · {selectedRecord.phone}</div>
              </div>

              <div className="detail-group">
                <label className="form-label">Event & Participation</label>
                <div><b>Discipline / Track:</b> {selectedRecord.track}</div>
                <div><b>Participation Mode:</b> {selectedRecord.mode} {selectedRecord.teamName ? `(${selectedRecord.teamName})` : ''}</div>
                {selectedRecord.category === 'sports' && (
                  <>
                    <div><b>Playing Role:</b> {selectedRecord.playerRole}</div>
                    <div><b>Jersey Size:</b> {selectedRecord.kitSize}</div>
                    <div><b>Emergency Contact:</b> {selectedRecord.emergencyName} - {selectedRecord.emergencyPhone}</div>
                  </>
                )}
                {selectedRecord.category === 'academic' && (
                  <>
                    <div><b>Research / Project Topic:</b> {selectedRecord.topic}</div>
                    {selectedRecord.mentor && <div><b>Faculty Mentor:</b> {selectedRecord.mentor}</div>}
                    <div style={{ marginTop: '6px' }}><b>Abstract:</b> <p style={{ margin: '4px 0', fontSize: '.88rem', color: 'var(--ink-soft)' }}>{selectedRecord.abstract}</p></div>
                  </>
                )}
              </div>

              <div className="detail-group">
                <label className="form-label">Motivation & Prior Track Record</label>
                <div><b>Experience:</b> {selectedRecord.experience}</div>
                <div style={{ marginTop: '4px' }}><b>Motivation Statement:</b> {selectedRecord.motivation}</div>
                <div style={{ marginTop: '6px', fontSize: '.8rem', color: 'var(--ink-soft)' }}>Registered on {selectedRecord.date}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
