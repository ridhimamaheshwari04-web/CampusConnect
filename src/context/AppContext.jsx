import React, { createContext, useContext } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  logout as logoutAction,
  updateStreak as updateStreakAction,
  login as loginThunk,
  signup as signupThunk,
  loginAsGuest as loginAsGuestThunk,
} from '../redux/slices/authSlice'
import { toggleTheme as toggleThemeAction } from '../redux/slices/themeSlice'
import {
  addTask as addTaskAction,
  toggleTask as toggleTaskAction,
  deleteTask as deleteTaskAction,
  editTask as editTaskAction,
} from '../redux/slices/tasksSlice'
import { addNote as addNoteAction, deleteNote as deleteNoteAction } from '../redux/slices/notesSlice'
import { addPost as addPostAction, addComment as addCommentAction } from '../redux/slices/discussionsSlice'
import {
  addNotice as addNoticeAction,
  deleteNotice as deleteNoticeAction,
  addExam as addExamAction,
  deleteExam as deleteExamAction,
} from '../redux/slices/noticesSlice'
import { addFlashcard as addFlashcardAction, deleteFlashcard as deleteFlashcardAction } from '../redux/slices/flashcardsSlice'
import { logSession as logSessionAction } from '../redux/slices/pomodoroSlice'
import { addProblem as addProblemAction, addReply as addReplyAction } from '../redux/slices/problemsSlice'
import { addSkill as addSkillAction } from '../redux/slices/skillsSlice'

const AppContext = createContext(null)

/**
 * AppProvider wraps children and exposes Redux Toolkit state & action dispatchers
 * via the familiar useApp() hook, providing full backward compatibility alongside
 * direct useDispatch / useSelector usage in components.
 */
export function AppProvider({ children }) {
  const dispatch = useDispatch()

  // Redux Selectors
  const user = useSelector((state) => state.auth.user)
  const users = useSelector((state) => state.auth.users)
  const streak = useSelector((state) => state.auth.streak)
  const theme = useSelector((state) => state.theme.theme)
  const tasks = useSelector((state) => state.tasks.items)
  const notes = useSelector((state) => state.notes.items)
  const posts = useSelector((state) => state.discussions.items)
  const notices = useSelector((state) => state.notices.notices)
  const exams = useSelector((state) => state.notices.exams)
  const flashcards = useSelector((state) => state.flashcards.items)
  const sessions = useSelector((state) => state.pomodoro.sessions)
  const problems = useSelector((state) => state.problems.items)
  const skills = useSelector((state) => state.skills.skills)
  const sampleSkills = useSelector((state) => state.skills.sampleSkills)
  const samplePeers = useSelector((state) => state.skills.samplePeers)

  // Auth actions
  const login = (email, password) => dispatch(loginThunk(email, password))
  const signup = (params) => dispatch(signupThunk(params))
  const loginAsGuest = () => dispatch(loginAsGuestThunk())
  const logout = () => dispatch(logoutAction())
  const updateStreak = () => dispatch(updateStreakAction())

  // Theme actions
  const toggleTheme = () => dispatch(toggleThemeAction())

  // Task actions
  const addTask = (task) => dispatch(addTaskAction(task))
  const toggleTask = (id, done) => dispatch(toggleTaskAction({ id, done }))
  const deleteTask = (id) => dispatch(deleteTaskAction(id))
  const editTask = (id, title) => dispatch(editTaskAction({ id, title }))

  // Notes actions
  const addNote = (title, body) => dispatch(addNoteAction(title, body))
  const deleteNote = (id) => dispatch(deleteNoteAction(id))

  // Discussion actions
  const addPost = (post) => dispatch(addPostAction(post))
  const addComment = (postId, text) => dispatch(addCommentAction({ postId, text }))

  // Flashcards actions
  const addFlashcard = (q, a) => dispatch(addFlashcardAction(q, a))
  const deleteFlashcard = (id) => dispatch(deleteFlashcardAction(id))

  // Pomodoro actions
  const logSession = (subject) => dispatch(logSessionAction(subject))

  // Notice board & Exams actions
  const addNotice = (notice) => dispatch(addNoticeAction(notice))
  const deleteNotice = (id) => dispatch(deleteNoticeAction(id))
  const addExam = (name, date) => dispatch(addExamAction(name, date))
  const deleteExam = (id) => dispatch(deleteExamAction(id))

  // Problems actions
  const addProblem = (category, body) => dispatch(addProblemAction(category, body))
  const addReply = (problemId, text) => dispatch(addReplyAction({ problemId, text }))

  // Skill swap actions
  const addSkill = (name, teach, learn) => dispatch(addSkillAction(name, teach, learn))

  const value = {
    user,
    users,
    login,
    signup,
    loginAsGuest,
    logout,
    theme,
    toggleTheme,
    streak,
    updateStreak,
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    editTask,
    notes,
    addNote,
    deleteNote,
    posts,
    addPost,
    addComment,
    flashcards,
    addFlashcard,
    deleteFlashcard,
    sessions,
    logSession,
    notices,
    addNotice,
    deleteNotice,
    exams,
    addExam,
    deleteExam,
    problems,
    addProblem,
    addReply,
    skills,
    addSkill,
    samplePeers,
    sampleSkills,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
