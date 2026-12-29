const menu = document.querySelector<HTMLButtonElement>('.menu')!
const header = document.querySelector('header')!
function toggle(open: boolean) {
  menu.setAttribute('aria-expanded', String(open))
  header.classList.toggle('open', open)
}
menu.onclick = () => toggle(!header.classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Node && menu.contains(e.target))) toggle(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
})
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('nav a'))
const sections = links.map((a) => document.querySelector(a.hash)!)
let previous = -1
function active() {
  const current = sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.38)
  header.classList.toggle('solid', scrollY > 15)
  if (previous === current) return
  previous = current
  links.forEach((link, i) => {
    if (current === i) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
active()
window.addEventListener('scroll', active, { passive: true })
const dialogs = document.querySelectorAll('dialog')
document
  .querySelectorAll<HTMLButtonElement>('[data-open]')
  .forEach((b) => (b.onclick = () => dialogs[Number(b.dataset.open)].showModal()))
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]')
const skills = document.querySelectorAll<HTMLElement>('[data-group]')
const playing = new Set<Animation>()
function cancelSkills() {
  playing.forEach((a) => a.cancel())
  playing.clear()
}
function animateSkills() {
  cancelSkills()
  if (!motion.matches) return
  let index = 0
  for (const skill of skills) {
    if (skill.hidden) continue
    const animation = skill.animate(
      [
        { opacity: 0.55, translate: '0 16px' },
        { opacity: 1, translate: '0 0' },
      ],
      {
        duration: 380,
        delay: index++ * 32,
        easing: 'cubic-bezier(.18,.76,.25,1)',
        fill: 'backwards',
      },
    )
    playing.add(animation)
    animation.onfinish = () => playing.delete(animation)
  }
}
motion.addEventListener('change', cancelSkills)
filters.forEach((button) => {
  button.onclick = () => {
    if (button.getAttribute('aria-pressed') === 'true') return
    filters.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)))
    for (const skill of skills) {
      skill.hidden =
        button.dataset.filter !== 'All' && skill.dataset.group !== button.dataset.filter
    }
    animateSkills()
  }
})

// No hidden initial states, including when arriving at a deep link.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        if (!motion.matches || boundingClientRect.top < innerHeight * 0.48) continue
        if (target.matches('.tech')) animateSkills()
        else target.classList.add('enter')
      }
    },
    { rootMargin: '0px 0px -5% 0px' },
  )
  const targets = ['.tech', '#about > div', '#contact h2', '#contact > div', 'details']
  if (!CSS.supports('animation-timeline: view()'))
    targets.push('.project', '.row', 'section:not(#contact) h2')
  document.querySelectorAll(targets.join(',')).forEach((el) => observer.observe(el))
}

// Pointer effects only update the hovered element, at most once per frame.
const pointerMotion = matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
)
function bindPointerMotion() {
  if (!pointerMotion.matches) return
  const controller = new AbortController()
  const { signal } = controller
  for (const el of document.querySelectorAll<HTMLElement>('.hero,.mockup,[data-magnet]')) {
    const target = el.querySelector<HTMLElement>('.horizon') ?? el
    let frame = 0
    function reset() {
      cancelAnimationFrame(frame)
      target.style.removeProperty('--x')
      target.style.removeProperty('--y')
    }
    el.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          const box = el.getBoundingClientRect()
          target.style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5))
          target.style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5))
        })
      },
      { signal },
    )
    el.addEventListener('pointerleave', reset, { signal })
    el.addEventListener('pointercancel', reset, { signal })
    signal.addEventListener('abort', reset)
  }
  return () => controller.abort()
}
let cleanup = bindPointerMotion()
pointerMotion.addEventListener('change', () => {
  cleanup?.()
  cleanup = bindPointerMotion()
})
