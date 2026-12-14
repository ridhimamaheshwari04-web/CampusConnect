import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

function defaultNotices() {
  const d1 = new Date(); d1.setDate(d1.getDate() + 5)
  const d2 = new Date(); d2.setDate(d2.getDate() + 2)
  const d3 = new Date(); d3.setDate(d3.getDate() + 9)
  return [
    {
      id: 1,
      title: 'Inter-College Hackathon: CodeSprint',
      type: 'Hackathon',
      date: d1.toISOString().slice(0, 10),
      venue: 'Main Auditorium',
      desc: '24-hour hackathon, teams of 4. Prize pool ₹50,000. Registration link on notice board.',
    },
    {
      id: 2,
      title: 'DBMS Surprise Quiz',
      type: 'Quiz',
      date: d2.toISOString().slice(0, 10),
      venue: 'Room 204',
      desc: 'Covers normalization and ER diagrams. Bring your ID card.',
    },
    {
      id: 3,
      title: 'Resume Building Workshop',
      type: 'Workshop',
      date: d3.toISOString().slice(0, 10),
      venue: 'Seminar Hall',
      desc: 'Placement cell session — free for all final years.',
    },
  ]
}

function defaultExams() {
  const d = new Date()
  d.setDate(d.getDate() + 18)
  return [
    {
      id: 1,
      name: 'End Semester Exams',
      date: d.toISOString().slice(0, 10),
    },
  ]
}

const initialState = {
  notices: loadFromStorage('cc_notices', defaultNotices()),
  exams: loadFromStorage('cc_exams', defaultExams()),
}

const noticesSlice = createSlice({
  name: 'notices',
  initialState,
  reducers: {
    addNotice: {
      reducer(state, action) {
        state.notices.push(action.payload)
      },
      prepare(notice) {
        return {
          payload: {
            id: Date.now(),
            ...notice,
          },
        }
      },
    },
    deleteNotice(state, action) {
      const id = action.payload
      state.notices = state.notices.filter((n) => n.id !== id)
    },
    addExam: {
      reducer(state, action) {
        state.exams.push(action.payload)
      },
      prepare(name, date) {
        return {
          payload: {
            id: Date.now(),
            name,
            date,
          },
        }
      },
    },
    deleteExam(state, action) {
      const id = action.payload
      state.exams = state.exams.filter((x) => x.id !== id)
    },
  },
})

export const { addNotice, deleteNotice, addExam, deleteExam } = noticesSlice.actions
export default noticesSlice.reducer
