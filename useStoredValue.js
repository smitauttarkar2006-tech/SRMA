import { useEffect, useState } from 'react'

export function useStoredValue(key, initialValue) {
  const [value, setValue] = useState(() => {
    const storedValue = localStorage.getItem(key)
    if (storedValue === null) return initialValue

    try {
      return JSON.parse(storedValue)
    } catch (error) {
      console.error(`Could not read ${key} from local storage.`, error)
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}
