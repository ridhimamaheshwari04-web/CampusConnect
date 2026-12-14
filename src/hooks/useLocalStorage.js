import { useState, useEffect } from 'react'

export function useLocalStorage(key, initialValue){
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // storage might be full or blocked - fail silently, same as before
    }
  }, [key, value])

  return [value, setValue]
}
