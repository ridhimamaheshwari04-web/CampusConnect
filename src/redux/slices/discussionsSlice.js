import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

const initialState = {
  items: loadFromStorage('cc_posts', []),
}

const discussionsSlice = createSlice({
  name: 'discussions',
  initialState,
  reducers: {
    addPost: {
      reducer(state, action) {
        state.items.push(action.payload)
      },
      prepare({ name, title, body }) {
        return {
          payload: {
            id: Date.now(),
            name: name || 'Anonymous',
            title,
            body,
            comments: [],
          },
        }
      },
    },
    addComment(state, action) {
      const { postId, text } = action.payload
      const post = state.items.find((p) => p.id === postId)
      if (post) {
        if (!post.comments) post.comments = []
        post.comments.push({ name: 'You', text })
      }
    },
  },
})

export const { addPost, addComment } = discussionsSlice.actions
export default discussionsSlice.reducer
