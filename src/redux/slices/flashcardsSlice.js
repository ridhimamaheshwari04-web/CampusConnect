import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

const initialState = {
  items: loadFromStorage('cc_flashcards', []),
}

const flashcardsSlice = createSlice({
  name: 'flashcards',
  initialState,
  reducers: {
    addFlashcard: {
      reducer(state, action) {
        state.items.push(action.payload)
      },
      prepare(q, a) {
        return {
          payload: {
            id: Date.now(),
            q,
            a,
          },
        }
      },
    },
    deleteFlashcard(state, action) {
      const id = action.payload
      state.items = state.items.filter((c) => c.id !== id)
    },
  },
})

export const { addFlashcard, deleteFlashcard } = flashcardsSlice.actions
export default flashcardsSlice.reducer
