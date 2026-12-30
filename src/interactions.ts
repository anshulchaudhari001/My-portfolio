import './scroll'

const menu = document.querySelector<HTMLButtonElement>('.menu')!
const header = document.querySelector('header')!
function toggle(open: boolean) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
const navLinks = Array.from(header.querySelectorAll<HTMLAnchorElement>('nav a'))
menu.onclick = () => {
  const opening = !header.classList.contains('open')
  toggle(opening)
  if (opening) navLinks[0].focus({ preventScroll: true })
}
matchMedia('(max-width:960px)').addEventListener('change', () => toggle(false))
header.addEventListener('focusout', (event) => {
  if (event.relatedTarget instanceof Node && !header.contains(event.relatedTarget)) toggle(false)
})

document.addEventListener('click', (event) => {
  if (event.target instanceof Node && !menu.contains(event.target)) toggle(false)
})
const find = document.querySelector<HTMLButtonElement>('.find')!
const search = document.querySelector<HTMLDialogElement>('.search')!
const input = search.querySelector('input')!
const options = Array.from(search.querySelectorAll('a'))
function filter() {
  for (const link of options)
    link.hidden = !link.textContent?.toLowerCase().includes(input.value.trim().toLowerCase())
  search.querySelector('p')!.hidden = options.some((link) => !link.hidden)
}
function openSearch() {
  if (document.querySelector('dialog[open]')) return
  toggle(false)
  input.value = ''
  filter()
  search.showModal()
  input.focus()
}
input.oninput = filter
if (/Mac|iPhone|iPad/.test(navigator.platform)) find.querySelector('kbd')!.textContent = '⌘ K'
find.onclick = openSearch
options.forEach((link) => (link.onclick = () => search.close()))
input.onkeydown = (e) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    search.close()
  }
  if (e.key === 'Enter') options.find((link) => !link.hidden)?.click()
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    openSearch()
  }
})
const sections = navLinks.map((link) => document.getElementById(link.hash.slice(1)))
let current = -1
function update() {
  if (sections[0]) {
    const index = sections.findLastIndex(
      (section) =>
        section && section.getBoundingClientRect().top <= Math.min(innerHeight * 0.4, 320),
    )
    if (index !== current) {
      current = index
      navLinks.forEach((link, i) => {
        if (i === index) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      })
    }
  }

  header.classList.toggle('solid', scrollY > 25)
}
update()
addEventListener('resize', update)
addEventListener('scroll', update, { passive: true })
const motion = matchMedia('(prefers-reduced-motion:no-preference)')
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]')
const skills = document.querySelectorAll<HTMLElement>('[data-group]')
filters.forEach(
  (button) =>
    (button.onclick = () => {
      filters.forEach((item) => item.setAttribute('aria-pressed', String(item === button)))
      for (const skill of skills) {
        skill.hidden =
          button.dataset.filter !== 'All' && skill.dataset.group !== button.dataset.filter
        if (!skill.hidden && motion.matches)
          skill.animate(
            [
              { opacity: 0.3, translate: '0 7px' },
              { opacity: 1, translate: '0 0' },
            ],
            240,
          )
      }
    }),
)
document.querySelectorAll<HTMLElement>('.mockup').forEach((el) => {
  const pointer = el.querySelector<HTMLElement>('.project-pointer')!
  el.onpointermove = (e) => {
    if (!motion.matches || e.pointerType === 'touch') return
    const box = el.getBoundingClientRect()
    pointer.style.transform =
      'translate(' + (e.clientX - box.left) + 'px,' + (e.clientY - box.top) + 'px)'
  }
})
