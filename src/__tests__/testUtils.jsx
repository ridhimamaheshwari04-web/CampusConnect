import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../redux/slices/authSlice.js'
import themeReducer from '../redux/slices/themeSlice.js'
import tasksReducer from '../redux/slices/tasksSlice.js'
import notesReducer from '../redux/slices/notesSlice.js'
import discussionsReducer from '../redux/slices/discussionsSlice.js'
import noticesReducer from '../redux/slices/noticesSlice.js'
import flashcardsReducer from '../redux/slices/flashcardsSlice.js'
import pomodoroReducer from '../redux/slices/pomodoroSlice.js'
import problemsReducer from '../redux/slices/problemsSlice.js'
import skillsReducer from '../redux/slices/skillsSlice.js'
import { AppProvider } from '../context/AppContext.jsx'
import { ToastProvider } from '../context/ToastContext.jsx'

export function createTestStore(preloadedState = {}) {
  return configureStore({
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
    preloadedState,
  })
}

export function renderWithProviders(
  ui,
  { initialEntries = ['/'], routePath = '*', preloadedState = {}, store = createTestStore(preloadedState) } = {}
) {
  function Wrapper() {
    return (
      <Provider store={store}>
        <MemoryRouter
          initialEntries={initialEntries}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <AppProvider>
            <ToastProvider>
              {routePath === '*' ? (
                ui
              ) : (
                <Routes>
                  <Route path={routePath} element={ui} />
                </Routes>
              )}
            </ToastProvider>
          </AppProvider>
        </MemoryRouter>
      </Provider>
    )
  }

  return { store, ...render(<Wrapper />) }
}
