import { useState, useEffect } from 'react'

export function useMediaQuery(query: string) {
  const [matches, set] = useState(false)
  useEffect(() => {
    const m = matchMedia(query)
    const update = () => set(m.matches)
    update()
    m.addEventListener('change', update)
    return () => m.removeEventListener('change', update)
  }, [query])
  return matches
}
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
export function useClipboard() {
  const [status, set] = useState('')
  useEffect(() => {
    if (status) {
      const id = setTimeout(() => set(''), 2500)
      return () => clearTimeout(id)
    }
  }, [status])
  return {
    status,
    copy: async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        set('Copied!')
      } catch {
        set('Select email to copy')
      }
    },
  }
}
