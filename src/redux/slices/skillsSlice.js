import { createSlice } from '@reduxjs/toolkit'
import { loadFromStorage } from '../localStorageHelper'

export const SAMPLE_PEERS = [
  { name: 'Ananya Sharma', subject: 'Data Structures', branch: 'CSE', timing: 'Evening' },
  { name: 'Rohit Verma', subject: 'Data Structures', branch: 'IT', timing: 'Night' },
  { name: 'Priya Nair', subject: 'Thermodynamics', branch: 'Mechanical', timing: 'Morning' },
  { name: 'Karan Mehta', subject: 'Digital Electronics', branch: 'ECE', timing: 'Afternoon' },
  { name: 'Simran Kaur', subject: 'Data Structures', branch: 'CSE', timing: 'Morning' },
  { name: 'Aditya Singh', subject: 'Structural Analysis', branch: 'Civil', timing: 'Evening' },
  { name: 'Neha Gupta', subject: 'Operating Systems', branch: 'CSE', timing: 'Night' },
  { name: 'Vikram Rao', subject: 'Data Structures', branch: 'CSE', timing: 'Evening' },
  { name: 'Sanya Kapoor', subject: 'DBMS', branch: 'IT', timing: 'Afternoon' },
  { name: 'Arjun Desai', subject: 'Operating Systems', branch: 'CSE', timing: 'Evening' },
]

export const SAMPLE_SKILLS = [
  { name: 'Aarav', teach: 'Java', learn: 'Photoshop' },
  { name: 'Ishita', teach: 'Public Speaking', learn: 'Excel' },
  { name: 'Dev Malhotra', teach: 'Guitar', learn: 'Video Editing' },
  { name: 'Meera', teach: 'Excel', learn: 'Public Speaking' },
  { name: 'Yash', teach: 'Video Editing', learn: 'Guitar' },
]

const initialState = {
  skills: loadFromStorage('cc_skills', []),
  sampleSkills: SAMPLE_SKILLS,
  samplePeers: SAMPLE_PEERS,
}

const skillsSlice = createSlice({
  name: 'skills',
  initialState,
  reducers: {
    addSkill: {
      reducer(state, action) {
        state.skills.push(action.payload)
      },
      prepare(name, teach, learn) {
        return {
          payload: {
            name: name || 'You',
            teach,
            learn,
          },
        }
      },
    },
  },
})

export const { addSkill } = skillsSlice.actions
export default skillsSlice.reducer
