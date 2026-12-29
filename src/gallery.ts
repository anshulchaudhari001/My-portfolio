// Native scrolling drives both axes. Sticky positioning keeps the reading order intact.
const work = document.querySelector<HTMLElement>('#work')!
const deck = work.querySelector<HTMLElement>('.showcase')!
const reel = work.querySelector<HTMLElement>('.reel')!
const panels = Array.from(work.querySelectorAll<HTMLElement>('.project'))
const counter = work.querySelector('output')!
const rail = work.querySelector<HTMLElement>('.orbit-line')!

const [back, next] = work.querySelectorAll<HTMLButtonElement>('.gallery-nav button')
const hero = document.querySelector<HTMLElement>('#home')!
const stage = hero.querySelector<HTMLElement>('.stage')!
const last = panels.length - 1
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (t: number) => t * t * (3 - 2 * t)
const wide = matchMedia(
  '(min-width: 961px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)',
)

function setup() {
  if (!wide.matches || last < 1) return
  work.classList.add('cinematic')
  hero.classList.add('travel')
  const controls = new AbortController()
  const { signal } = controls
  let start = 0,
    step = 0,
    originX = 0,
    originY = 0,
    size = 0,
    index = -1,
    frame = 0
  function render() {
    frame = 0
    const offset = scrollY - start
    const position = clamp(offset / (step * last)) * last
    const current = Math.round(position)
    const slide = Math.floor(position)
    // A short hold at each stop gives visitors time to read the title.
    const progress = slide + ease(clamp((position - slide - 0.08) / 0.84))
    if (current !== index) {
      index = current
      panels.forEach((panel, i) => {
        if (
          i !== current &&
          panel.contains(document.activeElement) &&
          !panel.querySelector('dialog[open]')
        )
          next.focus({ preventScroll: true })
        panel.inert = i !== current
      })
      counter.value = index + 1 + ' / ' + panels.length
      back.setAttribute('aria-disabled', String(index === 0))
      next.setAttribute('aria-disabled', String(index === last))
    }
    const t = ease(clamp(scrollY / start))
    const path = progress / last
    const target = rail.getBoundingClientRect()
    const dx = target.left + target.width * path - originX
    const dy = target.top + target.height / 2 + scrollY - originY
    const scale = 1 - (1 - 51 / size) * t
    stage.style.transform =
      'translateY(-48%) translate3d(' +
      (dx * t + Math.sin(t * Math.PI) * 65) +
      'px,' +
      dy * t +
      'px,0) rotate(' +
      (t * 100 + progress * 130) +
      'deg) scale(' +
      scale +
      ')'
    hero.style.setProperty('--travel', String(t))
    reel.style.transform = 'translate3d(' + -100 * progress + '%,0,0)'
    deck.style.setProperty('--path', String(path))
    deck.style.setProperty('--tone', String(221 + progress * 31))

    panels.forEach((panel, i) =>
      panel.style.setProperty('--distance', String(Math.min(1, Math.abs(progress - i)))),
    )
  }
  function measure() {
    step = Math.round(innerHeight * 0.88)
    work.style.height = innerHeight + last * step + 'px'
    start = work.getBoundingClientRect().top + scrollY
    size = stage.offsetWidth
    const box = hero.getBoundingClientRect()
    originX = box.left + stage.offsetLeft + size * 0.5
    originY = box.top + scrollY + stage.offsetTop + size * 0.02
    render()
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function go(direction: number) {
    const destination = index + direction
    if (destination >= 0 && destination <= last)
      window.scrollTo({ top: start + step * destination, behavior: 'smooth' })
  }
  back.addEventListener('click', () => go(-1), { signal })
  next.addEventListener('click', () => go(1), { signal })
  deck.addEventListener(
    'keydown',
    (event) => {
      if (document.querySelector('dialog[open]') || event.altKey || event.metaKey || event.ctrlKey)
        return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        go(event.key === 'ArrowLeft' ? -1 : 1)
      }
    },
    { signal },
  )
  window.addEventListener('scroll', schedule, { passive: true, signal })
  window.addEventListener('resize', measure, { signal })
  window.addEventListener('pageshow', measure, { signal })
  measure()
  return () => {
    controls.abort()
    cancelAnimationFrame(frame)
    work.classList.remove('cinematic')
    work.style.height = ''
    hero.classList.remove('travel')
    hero.style.removeProperty('--travel')
    stage.style.transform = ''
    reel.style.transform = ''
    panels.forEach((panel) => {
      panel.inert = false
      panel.style.removeProperty('--distance')
    })
  }
}
let cleanup = setup()
wide.addEventListener('change', () => {
  cleanup?.()
  cleanup = setup()
})
