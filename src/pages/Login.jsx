import { useState, useEffect, useRef, useCallback } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import FormInput from '../components/ui/FormInput.jsx'
import FormSelect from '../components/ui/FormSelect.jsx'
import {
  validateEmailOrRoll,
  validatePassword,
  validateRequiredText,
} from '../utils/validators.js'

const BRANCH_OPTIONS = ['CSE', 'ECE', 'Mechanical', 'Civil', 'IT']

export default function Login() {
  const { user, login, signup, loginAsGuest } = useApp()
  const toast = useToast()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // 'login' | 'signup'

  const loginInputRef = useRef(null)

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginTouched, setLoginTouched] = useState({})
  const [loginErrors, setLoginErrors] = useState({})
  const [loginError, setLoginError] = useState('')

  const [signupForm, setSignupForm] = useState({
    name: '',
    branch: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [signupTouched, setSignupTouched] = useState({})
  const [signupErrors, setSignupErrors] = useState({})
  const [signupError, setSignupError] = useState('')

  useEffect(() => {
    if (mode === 'login') {
      loginInputRef.current?.focus()
    }
  }, [mode])

  const validateLoginField = useCallback((name, value) => {
    if (name === 'email') return validateEmailOrRoll(value)
    if (name === 'password') return validatePassword(value, 4)
    return ''
  }, [])

  const validateSignupField = useCallback((name, value, allValues) => {
    if (name === 'name') return validateRequiredText(value, 'Full name', 2)
    if (name === 'branch') return validateRequiredText(value, 'Branch', 1)
    if (name === 'email') return validateEmailOrRoll(value)
    if (name === 'password') return validatePassword(value, 4)
    if (name === 'confirm') {
      if (!value) return 'Please confirm your password'
      if (value !== allValues.password) return "Passwords don't match"
    }
    return ''
  }, [])

  const handleLoginChange = useCallback(
    (e) => {
      const { name, value } = e.target
      setLoginForm((prev) => ({ ...prev, [name]: value }))
      if (loginTouched[name]) {
        setLoginErrors((prev) => ({ ...prev, [name]: validateLoginField(name, value) }))
      }
    },
    [loginTouched, validateLoginField]
  )

  const handleLoginBlur = useCallback(
    (e) => {
      const { name, value } = e.target
      setLoginTouched((prev) => ({ ...prev, [name]: true }))
      setLoginErrors((prev) => ({ ...prev, [name]: validateLoginField(name, value) }))
    },
    [validateLoginField]
  )

  const handleSignupChange = useCallback(
    (e) => {
      const { name, value } = e.target
      setSignupForm((prev) => {
        const next = { ...prev, [name]: value }
        if (signupTouched[name]) {
          setSignupErrors((errPrev) => ({
            ...errPrev,
            [name]: validateSignupField(name, value, next),
          }))
        }
        return next
      })
    },
    [signupTouched, validateSignupField]
  )

  const handleSignupBlur = useCallback(
    (e) => {
      const { name, value } = e.target
      setSignupTouched((prev) => ({ ...prev, [name]: true }))
      setSignupErrors((prev) => ({
        ...prev,
        [name]: validateSignupField(name, value, signupForm),
      }))
    },
    [signupForm, validateSignupField]
  )

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  function handleLogin(e) {
    e.preventDefault()
    setLoginError('')
    const nextErrors = {
      email: validateLoginField('email', loginForm.email),
      password: validateLoginField('password', loginForm.password),
    }
    setLoginTouched({ email: true, password: true })
    setLoginErrors(nextErrors)

    if (nextErrors.email || nextErrors.password) {
      const msg = nextErrors.email || nextErrors.password
      setLoginError(msg)
      toast.error(msg)
      return
    }

    const result = login(loginForm.email, loginForm.password)
    if (!result.ok) {
      setLoginError(result.error)
      toast.error(result.error)
      return
    }
    toast.success('Welcome back to CampusConnect! 🎉')
    navigate('/dashboard')
  }

  function handleSignup(e) {
    e.preventDefault()
    setSignupError('')
    const nextErrors = {
      name: validateSignupField('name', signupForm.name, signupForm),
      branch: validateSignupField('branch', signupForm.branch, signupForm),
      email: validateSignupField('email', signupForm.email, signupForm),
      password: validateSignupField('password', signupForm.password, signupForm),
      confirm: validateSignupField('confirm', signupForm.confirm, signupForm),
    }
    setSignupTouched({
      name: true,
      branch: true,
      email: true,
      password: true,
      confirm: true,
    })
    setSignupErrors(nextErrors)

    const firstErr = Object.values(nextErrors).find(Boolean)
    if (firstErr) {
      setSignupError(firstErr)
      toast.error(firstErr)
      return
    }

    const result = signup({
      name: signupForm.name.trim(),
      branch: signupForm.branch,
      email: signupForm.email,
      password: signupForm.password,
      confirm: signupForm.confirm,
    })
    if (!result.ok) {
      setSignupError(result.error)
      toast.error(result.error)
      return
    }
    toast.success(`Welcome aboard, ${signupForm.name.trim()}! Your account has been created. 🎓`)
    navigate('/dashboard')
  }

  function handleGuest() {
    loginAsGuest()
    toast.info('Logged in as Guest Explorer. Welcome!')
    navigate('/dashboard')
  }

  return (
    <main className="login-app">
      <aside className="login-brand" aria-label="CampusConnect overview">
        <div className="lb-top">
          <div className="lb-tag">CampusConnect</div>
          <h1>
            Study together.
            <br />
            <em>Grow</em> together.
          </h1>
          <p className="lb-sub">
            Track tasks, share notes, find study partners and keep your streak alive — all in one
            place built for your campus.
          </p>
        </div>
        <div className="lb-pins">
          <article className="lb-pin p1">
            <b>🔥 12 day streak</b>Don&apos;t break the chain today.
          </article>
          <article className="lb-pin p2">
            <b>📌 DBMS Surprise Quiz</b>In 2 days · Room 204
          </article>
          <article className="lb-pin p3">
            <b>⭐ 500+ Students</b>Collaborating daily
          </article>
        </div>
        <footer className="lb-foot">CampusConnect — a student-built study companion</footer>
      </aside>

      <section className="login-formside" aria-label="Authentication portal">
        <div className="login-box">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => setMode('login')}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => setMode('signup')}
            >
              Sign Up
            </button>
          </div>

          {mode === 'login' && (
            <form className="auth-form active" onSubmit={handleLogin} noValidate>
              <p className="lb-hello">Welcome back 👋</p>
              <p className="lb-sub2">Log in to pick up your streak where you left off.</p>
              {loginError && (
                <div className="auth-error show" role="alert">
                  {loginError}
                </div>
              )}

              <FormInput
                ref={loginInputRef}
                label="Email or Roll Number"
                name="email"
                value={loginForm.email}
                onChange={handleLoginChange}
                onBlur={handleLoginBlur}
                error={loginErrors.email}
                touched={loginTouched.email}
                placeholder="you@college.edu or 2024CS042"
                required
              />

              <FormInput
                label="Password"
                name="password"
                type="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                onBlur={handleLoginBlur}
                error={loginErrors.password}
                touched={loginTouched.password}
                placeholder="Enter your password"
                required
              />

              <button type="submit" className="btn">
                Log In
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form className="auth-form active" onSubmit={handleSignup} noValidate>
              <p className="lb-hello">Create your account 🎓</p>
              <p className="lb-sub2">Takes less than a minute to get started.</p>
              {signupError && (
                <div className="auth-error show" role="alert">
                  {signupError}
                </div>
              )}

              <FormInput
                label="Full Name"
                name="name"
                value={signupForm.name}
                onChange={handleSignupChange}
                onBlur={handleSignupBlur}
                error={signupErrors.name}
                touched={signupTouched.name}
                placeholder="e.g. Ananya Sharma"
                required
              />

              <div className="grid2">
                <FormSelect
                  label="Branch"
                  name="branch"
                  value={signupForm.branch}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  options={BRANCH_OPTIONS}
                  placeholder="Select branch"
                  error={signupErrors.branch}
                  touched={signupTouched.branch}
                  required
                />

                <FormInput
                  label="Email or Roll Number"
                  name="email"
                  value={signupForm.email}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  error={signupErrors.email}
                  touched={signupTouched.email}
                  placeholder="you@college.edu"
                  required
                />
              </div>

              <div className="grid2">
                <FormInput
                  label="Password"
                  name="password"
                  type="password"
                  value={signupForm.password}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  error={signupErrors.password}
                  touched={signupTouched.password}
                  placeholder="Min 4 chars"
                  required
                />
                <FormInput
                  label="Confirm Password"
                  name="confirm"
                  type="password"
                  value={signupForm.confirm}
                  onChange={handleSignupChange}
                  onBlur={handleSignupBlur}
                  error={signupErrors.confirm}
                  touched={signupTouched.confirm}
                  placeholder="Re-enter password"
                  required
                />
              </div>

              <button type="submit" className="btn">
                Create Account
              </button>
            </form>
          )}

          <div className="auth-switch">
            {mode === 'login' ? (
              <>
                New here?{' '}
                <button type="button" className="link-inline-btn" onClick={() => setMode('signup')}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button type="button" className="link-inline-btn" onClick={() => setMode('login')}>
                  Log in
                </button>
              </>
            )}
          </div>
          <div className="auth-guest">
            <button type="button" className="link-inline-btn muted" onClick={handleGuest}>
              Continue as guest
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
