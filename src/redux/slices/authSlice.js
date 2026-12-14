import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

const initialState = {
  user: loadFromStorage('cc_user', null),
  users: loadFromStorage('cc_users', []),
  streak: loadFromStorage('cc_streak', { last: null, count: 0 }),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action) {
      state.user = action.payload
    },
    addUser(state, action) {
      state.users.push(action.payload)
    },
    logout(state) {
      state.user = null
    },
    updateStreak(state) {
      const today = new Date().toISOString().slice(0, 10)
      if (state.streak && state.streak.last === today) return

      const y = new Date()
      y.setDate(y.getDate() - 1)
      const yesterday = y.toISOString().slice(0, 10)

      const count = (state.streak && state.streak.last === yesterday) ? state.streak.count + 1 : 1
      state.streak = { last: today, count }
    },
  },
  extraReducers: (builder) => {
    // Automatically advance study streak whenever student performs a productive activity
    builder.addMatcher(
      (action) =>
        [
          'notes/addNote',
          'discussions/addPost',
          'flashcards/addFlashcard',
          'pomodoro/logSession',
          'notices/addNotice',
          'notices/addExam',
          'problems/addProblem',
          'skills/addSkill',
        ].includes(action.type),
      (state) => {
        const today = new Date().toISOString().slice(0, 10)
        if (state.streak && state.streak.last === today) return

        const y = new Date()
        y.setDate(y.getDate() - 1)
        const yesterday = y.toISOString().slice(0, 10)

        const count = (state.streak && state.streak.last === yesterday) ? state.streak.count + 1 : 1
        state.streak = { last: today, count }
      }
    )
  },
})

export const { setUser, addUser, logout, updateStreak } = authSlice.actions

// Thunk action creators for login and signup logic
export const login = (email, password) => (dispatch, getState) => {
  const { users } = getState().auth
  const normalizedEmail = (email || '').trim().toLowerCase()
  const match = users.find(
    (u) => u.email === normalizedEmail && u.password === password
  )

  if (!match) {
    return {
      ok: false,
      error: "That email/roll number and password don't match any account.",
    }
  }

  dispatch(setUser({ name: match.name, email: match.email, branch: match.branch }))
  return { ok: true }
}

export const signup = ({ name, branch, email, password, confirm }) => (dispatch, getState) => {
  const normalizedEmail = (email || '').trim().toLowerCase()
  if (!name || !normalizedEmail || !password || !confirm) {
    return { ok: false, error: 'Please fill in all required fields.' }
  }
  if (password.length < 4) {
    return { ok: false, error: 'Password should be at least 4 characters.' }
  }
  if (password !== confirm) {
    return { ok: false, error: "Passwords don't match." }
  }

  const { users } = getState().auth
  if (users.some((u) => u.email === normalizedEmail)) {
    return {
      ok: false,
      error: 'An account with this email/roll number already exists. Try logging in instead.',
    }
  }

  const newUser = { name, branch, email: normalizedEmail, password }
  dispatch(addUser(newUser))
  dispatch(setUser({ name, email: normalizedEmail, branch }))
  return { ok: true }
}

export const loginAsGuest = () => (dispatch) => {
  dispatch(setUser({ name: 'Guest', email: '', branch: '' }))
}

export default authSlice.reducer
