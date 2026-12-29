import './gallery'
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
function active() {
  const current = sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.38)
  links.forEach((link, i) => {
    if (current === i) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
  header.classList.toggle('solid', scrollY > 15)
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
if (
  matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 761px) and (pointer:fine)')
    .matches
) {
  Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
    ([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger)
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        document.querySelectorAll('.row,section:not(#work) h2').forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0.25,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 96%', once: true },
          })
        })
      })
    },
  )
}
