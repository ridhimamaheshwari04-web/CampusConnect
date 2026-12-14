import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

const initialState = {
  items: loadFromStorage('cc_tasks', []),
}

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    addTask: {
      reducer(state, action) {
        state.items.push(action.payload)
      },
      prepare({ title, tag, due }) {
        return {
          payload: {
            id: Date.now(),
            title,
            tag: tag || '',
            due: due || '',
            done: false,
          },
        }
      },
    },
    toggleTask(state, action) {
      const { id, done } = action.payload
      const item = state.items.find((t) => t.id === id)
      if (item) {
        item.done = done
      }
    },
    deleteTask(state, action) {
      const id = action.payload
      state.items = state.items.filter((t) => t.id !== id)
    },
    editTask(state, action) {
      const { id, title } = action.payload
      const item = state.items.find((t) => t.id === id)
      if (item) {
        item.title = title
      }
    },
  },
})

export const { addTask, toggleTask, deleteTask, editTask } = tasksSlice.actions
export default tasksSlice.reducer
