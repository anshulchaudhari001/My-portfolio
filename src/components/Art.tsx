import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import {
  useIntersectionObserver,
  useMousePosition,
  useMediaQuery,
  usePageVisibility,
  useReducedMotion,
  useWebGLSupport,
  useMagneticEffect,
  useTilt,
  useScrollProgress,
  useClipboard,
} from '../hooks'
const names = ['Flux Knot', 'Helix', 'Trinity']
export default function Art() {
  const [form, set] = useState(0),
    [ready, show] = useState(false),
    [failed, fail] = useState(false),
    [manualPause, pause] = useState<boolean | null>(null)
  const mobile = useMediaQuery('(max-width:760px), (pointer:coarse)')
  const paused = manualPause ?? mobile
  const canvas = useRef<HTMLCanvasElement>(null)
  const pointer = useMousePosition(),
    visible = useIntersectionObserver(canvas),
    active = usePageVisibility(),
    reduced = useReducedMotion(),
    supported = useWebGLSupport()
  useMagneticEffect()
  useTilt()
  const progress = useScrollProgress()
  useEffect(() => {
    const el = canvas.current
    const lost = () => {
      show(false)
      pause(true)
    }
    el?.addEventListener('webglcontextlost', lost)
    return () => el?.removeEventListener('webglcontextlost', lost)
  }, [])
  const animate = !failed && supported && !reduced && !paused && visible && active
  useEffect(() => {
    if (!animate) return
    let stop: (() => void) | undefined,
      canceled = false
    import('./sculpture')
      .then(({ mount }) => {
        if (canceled || !canvas.current) return
        stop = mount(canvas.current, form, pointer.current)
        show(true)
      })
      .catch(() => {
        if (!canceled) {
          fail(true)
          show(false)
        }
      })
    return () => {
      canceled = true
      stop?.()
      show(false)
    }
  }, [form, animate, pointer])
  return (
    <>
      <span className="progress" ref={progress} />
      <div className="stage" aria-hidden="true">
        <img
          fetchPriority="high"
          width="1000"
          height="1000"
          src={'/images/form' + form + '.webp'}
          alt=""
          className={ready ? 'hidden' : ''}
        />
        <canvas ref={canvas} className={ready ? '' : 'invisible'} />
      </div>
      <div className="controls">
        <span className="mono" aria-live="polite">
          Fig. 0{form + 1} <i /> {names[form]}
        </span>
        <button aria-label="Previous sculpture" onClick={() => set((form + 2) % 3)}>
          <ArrowLeft size={18} />
        </button>
        <button aria-label="Next sculpture" onClick={() => set((form + 1) % 3)}>
          <ArrowRight size={18} />
        </button>
        {!failed && supported && !reduced && (
          <button
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </div>
    </>
  )
}
export function Copy({ email }: { email: string }) {
  const { status, copy } = useClipboard()
  return (
    <button className="copy" aria-live="polite" onClick={() => copy(email)}>
      {status || 'Copy email'}
    </button>
  )
}
