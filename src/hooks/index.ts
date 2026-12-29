import { useState, useEffect, useRef, type RefObject } from 'react'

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
export function useMousePosition() {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        pointer.current.x = (e.clientX / innerWidth) * 2 - 1
        pointer.current.y = (e.clientY / innerHeight) * 2 - 1
      }
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return pointer
}
export function useIntersectionObserver(ref: RefObject<Element | null>) {
  const [visible, set] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver((entries) => set(entries[0].isIntersecting))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
  return visible
}
export function usePageVisibility() {
  const [visible, set] = useState(false)
  useEffect(() => {
    const update = () => set(!document.hidden)
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  return visible
}
export function useWebGLSupport() {
  const [supported, set] = useState(false)
  useEffect(() => {
    if (matchMedia('(max-width:760px), (pointer:coarse)').matches) {
      set(typeof WebGL2RenderingContext !== 'undefined')
      return
    }
    const gl = document.createElement('canvas').getContext('webgl2')
    set(!!gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }, [])
  return supported
}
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
export function useScrollProgress() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const update = () => {
      if (ref.current)
        ref.current.style.transform =
          'scaleX(' +
          Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) +
          ')'
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return ref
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
