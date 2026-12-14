import notesReducer, { addNote, deleteNote } from '../../redux/slices/notesSlice.js'
import tasksReducer, { addTask, toggleTask, deleteTask, editTask } from '../../redux/slices/tasksSlice.js'
import flashcardsReducer, { addFlashcard, deleteFlashcard } from '../../redux/slices/flashcardsSlice.js'
import noticesReducer, { addNotice, deleteNotice, addExam, deleteExam } from '../../redux/slices/noticesSlice.js'
import pomodoroReducer, { logSession } from '../../redux/slices/pomodoroSlice.js'

describe('Redux Toolkit slices unit tests', () => {
  test('notesSlice adds and deletes notes', () => {
    let state = notesReducer({ items: [] }, addNote('OS Notes', 'Paging and segmentation'))
    expect(state.items).toHaveLength(1)
    const id = state.items[0].id
    state = notesReducer(state, deleteNote(id))
    expect(state.items).toHaveLength(0)
  })

  test('tasksSlice adds, toggles, edits, and deletes tasks', () => {
    let state = tasksReducer({ items: [] }, addTask({ title: 'Revise DBMS', tag: 'DBMS', due: '2026-12-20' }))
    expect(state.items[0].done).toBe(false)
    const id = state.items[0].id

    state = tasksReducer(state, toggleTask({ id, done: true }))
    expect(state.items[0].done).toBe(true)

    state = tasksReducer(state, editTask({ id, title: 'Revise DBMS Normalization' }))
    expect(state.items[0].title).toBe('Revise DBMS Normalization')

    state = tasksReducer(state, deleteTask(id))
    expect(state.items).toHaveLength(0)
  })

  test('flashcardsSlice adds and deletes cards', () => {
    let state = flashcardsReducer({ items: [] }, addFlashcard('What is BFS?', 'Breadth-First Search'))
    expect(state.items).toHaveLength(1)
    state = flashcardsReducer(state, deleteFlashcard(state.items[0].id))
    expect(state.items).toHaveLength(0)
  })

  test('noticesSlice manages notices and exams', () => {
    let state = noticesReducer({ notices: [], exams: [] }, addNotice({ title: 'Hackathon', type: 'Hackathon', date: '2026-12-25' }))
    expect(state.notices).toHaveLength(1)
    state = noticesReducer(state, addExam('OS Midsem', '2026-12-22'))
    expect(state.exams).toHaveLength(1)
    state = noticesReducer(state, deleteNotice(state.notices[0].id))
    state = noticesReducer(state, deleteExam(state.exams[0].id))
    expect(state.notices).toHaveLength(0)
    expect(state.exams).toHaveLength(0)
  })

  test('pomodoroSlice logs study session with fallback subject', () => {
    const state = pomodoroReducer({ sessions: [] }, logSession(''))
    expect(state.sessions).toHaveLength(1)
    expect(state.sessions[0].subject).toBe('General')
    expect(state.sessions[0].minutes).toBe(25)
  })
})
