import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

const initialState = {
  items: loadFromStorage('cc_problems', []),
}

const problemsSlice = createSlice({
  name: 'problems',
  initialState,
  reducers: {
    addProblem: {
      reducer(state, action) {
        state.items.push(action.payload)
      },
      prepare(category, body) {
        return {
          payload: {
            id: Date.now(),
            category,
            body,
            replies: [],
          },
        }
      },
    },
    addReply(state, action) {
      const { problemId, text } = action.payload
      const item = state.items.find((p) => p.id === problemId)
      if (item) {
        if (!item.replies) item.replies = []
        item.replies.push(text)
      }
    },
  },
})

export const { addProblem, addReply } = problemsSlice.actions
export default problemsSlice.reducer
