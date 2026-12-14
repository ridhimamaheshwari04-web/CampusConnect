import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

const initialState = {
  items: loadFromStorage('cc_notes', []),
}

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    addNote: {
      reducer(state, action) {
        state.items.push(action.payload)
      },
      prepare(title, body) {
        return {
          payload: {
            id: Date.now(),
            title,
            body,
          },
        }
      },
    },
    deleteNote(state, action) {
      const id = action.payload
      state.items = state.items.filter((x) => x.id !== id)
    },
  },
})

export const { addNote, deleteNote } = notesSlice.actions
export default notesSlice.reducer
