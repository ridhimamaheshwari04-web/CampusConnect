import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

const initialState = {
  sessions: loadFromStorage('cc_sessions', []),
}

const pomodoroSlice = createSlice({
  name: 'pomodoro',
  initialState,
  reducers: {
    logSession: {
      reducer(state, action) {
        state.sessions.push(action.payload)
      },
      prepare(subject) {
        const s = (subject || '').trim() || 'General'
        return {
          payload: {
            date: todayStr(),
            subject: s,
            minutes: 25,
          },
        }
      },
    },
  },
})

export const { logSession } = pomodoroSlice.actions
export default pomodoroSlice.reducer
