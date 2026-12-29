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
function usePointerEffect(selector: string, tilt: boolean) {
  const reduced = useReducedMotion(),
    fine = useMediaQuery('(hover:hover) and (pointer:fine)')
  useEffect(() => {
    if (reduced || !fine) return
    const cleanups = Array.from(document.querySelectorAll<HTMLElement>(selector), (el) => {
      const reset = () => {
        el.style.transform = ''
      }
      const move = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect(),
          x = (e.clientX - rect.left) / rect.width - 0.5,
          y = (e.clientY - rect.top) / rect.height - 0.5
        el.style.transform = tilt
          ? 'perspective(950px) rotateY(' + x * 7 + 'deg) rotateX(' + -y * 7 + 'deg)'
          : 'translate(' + x * 12 + 'px,' + y * 10 + 'px)'
      }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', reset)
      return () => {
        reset()
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', reset)
      }
    })
    return () => cleanups.forEach((fn) => fn())
  }, [reduced, fine, selector, tilt])
}
export const useMagneticEffect = () => usePointerEffect('[data-magnet]', false)
export const useTilt = () => usePointerEffect('.mockup', true)
