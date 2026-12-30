import Lenis from 'lenis'

const motion = matchMedia('(prefers-reduced-motion: no-preference)')
let scroll: Lenis | undefined
function configure() {
  scroll?.destroy()
  scroll = motion.matches
    ? new Lenis({
        autoRaf: true,
        lerp: 0.14,
        smoothWheel: true,
        syncTouch: false,
        stopInertiaOnNavigate: true,
        prevent: (element) => element instanceof HTMLDialogElement,
      })
    : undefined
}
configure()
motion.addEventListener('change', configure)
window.addEventListener('pagehide', () => {
  scroll?.destroy()
  scroll = undefined
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) configure()
})

// Keep history, keyboard focus and modified clicks working for in-page links.
document.addEventListener('click', (event) => {
  if (
    !scroll ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  )
    return
  const anchor =
    event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
  if (!anchor?.hash || anchor.target || anchor.hasAttribute('download')) return
  const target = document.getElementById(anchor.hash.slice(1))
  if (!target) return
  event.preventDefault()
  if (location.hash !== anchor.hash) history.pushState(null, '', anchor.hash)
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1
  target.focus({ preventScroll: true })
  scroll.scrollTo(target, { duration: 0.72 })
})
