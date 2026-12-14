import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import themeReducer from './slices/themeSlice'
import tasksReducer from './slices/tasksSlice'
import notesReducer from './slices/notesSlice'
import discussionsReducer from './slices/discussionsSlice'
import noticesReducer from './slices/noticesSlice'
import flashcardsReducer from './slices/flashcardsSlice'
import pomodoroReducer from './slices/pomodoroSlice'
import problemsReducer from './slices/problemsSlice'
import skillsReducer from './slices/skillsSlice'
import { saveToStorage } from './localStorageHelper'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    tasks: tasksReducer,
    notes: notesReducer,
    discussions: discussionsReducer,
    notices: noticesReducer,
    flashcards: flashcardsReducer,
    pomodoro: pomodoroReducer,
    problems: problemsReducer,
    skills: skillsReducer,
  },
})

// Automatically synchronize state to localStorage so progress is preserved across reloads
store.subscribe(() => {
  const state = store.getState()
  saveToStorage('cc_user', state.auth.user)
  saveToStorage('cc_users', state.auth.users)
  saveToStorage('cc_streak', state.auth.streak)
  saveToStorage('cc_theme', state.theme.theme)
  saveToStorage('cc_tasks', state.tasks.items)
  saveToStorage('cc_notes', state.notes.items)
  saveToStorage('cc_posts', state.discussions.items)
  saveToStorage('cc_notices', state.notices.notices)
  saveToStorage('cc_exams', state.notices.exams)
  saveToStorage('cc_flashcards', state.flashcards.items)
  saveToStorage('cc_sessions', state.pomodoro.sessions)
  saveToStorage('cc_problems', state.problems.items)
  saveToStorage('cc_skills', state.skills.skills)
})

export default store
