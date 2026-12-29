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
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]')
filters.forEach(
  (b) =>
    (b.onclick = () => {
      filters.forEach((f) => f.setAttribute('aria-pressed', String(f === b)))
      document
        .querySelectorAll<HTMLElement>('[data-group]')
        .forEach(
          (el) => (el.hidden = b.dataset.filter !== 'All' && b.dataset.filter !== el.dataset.group),
        )
    }),
)
// Enter once. Scrolling back, keyboard focus and deep links keep content readable.
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        if (entry.boundingClientRect.top > innerHeight * 0.55) entry.target.classList.add('enter')
      }
    },
    { rootMargin: '0px 0px -4% 0px' },
  )
  document
    .querySelectorAll('.project, .row, .split>div, #contact h2')
    .forEach((el) => observer.observe(el))
  motion.addEventListener('change', () => observer.disconnect(), { once: true })
}
