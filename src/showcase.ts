export {}

const cases = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[data-case]'))
const caseHash = (item: HTMLDialogElement) => '#project-' + item.dataset.case
function revealCase(item: HTMLDialogElement) {
  item.showModal()
  item.scrollTop = 0
}
function fromLink() {
  const match = cases.find((item) => caseHash(item) === location.hash)
  for (const item of cases) if (item.open && item !== match) item.close()
  if (match && !match.open) {
    match.closest('article')?.scrollIntoView({ behavior: 'instant' })
    revealCase(match)
  }
}
document.querySelectorAll<HTMLButtonElement>('[data-open]').forEach((button) => {
  button.onclick = () => {
    const item = cases[Number(button.dataset.open)]
    history.replaceState(history.state, '', caseHash(item))
    revealCase(item)
  }
})
for (const item of cases) {
  const share = item.querySelector<HTMLButtonElement>('.share')!
  let fallback: HTMLInputElement | undefined
  share.onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      share.textContent = 'Link copied'
    } catch {
      fallback ??= document.createElement('input')
      fallback.readOnly = true
      fallback.value = location.href
      fallback.setAttribute('aria-label', 'Project link')
      item.append(fallback)
      fallback.select()
    }
  }
  item.addEventListener('close', () => {
    if (location.hash === caseHash(item)) history.replaceState(history.state, '', '#work')
    share.textContent = 'Copy link'
    fallback?.remove()
  })
}
window.addEventListener('hashchange', fromLink)
fromLink()

const start = document.querySelector<HTMLButtonElement>('[data-start]')!
const clock = document.querySelector<HTMLElement>('.clock')!
const duration = 25 * 60 * 1000
let remaining = duration
let deadline = 0
let timer: number | undefined
function draw() {
  const seconds = Math.ceil(remaining / 1000)
  clock.textContent = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
function stop() {
  window.clearInterval(timer)
  timer = undefined
  start.textContent = remaining > 0 && remaining < duration ? 'Resume' : 'Start'
}
function tick() {
  remaining = Math.max(0, deadline - Date.now())
  if (!remaining) stop()
  draw()
}
start.onclick = () => {
  if (timer !== undefined) {
    tick()
    stop()
    return
  }
  deadline = Date.now() + (remaining || duration)
  start.textContent = 'Pause'
  timer = window.setInterval(tick, 250)
  tick()
}
document.querySelector<HTMLButtonElement>('[data-reset]')!.onclick = () => {
  remaining = duration
  stop()
  draw()
}
start.closest('dialog')!.addEventListener('close', stop)
const skills = document.querySelector<HTMLInputElement>('.demo input[type=text]')!
function score() {
  const matches = [
    /\breact(?:js|\.js)?\b/i,
    /\bnode(?:js|\.js)?\b/i,
    /\b(aws|amazon web services)\b/i,
  ].filter((pattern) => pattern.test(skills.value))
  skills.closest('section')!.querySelector('output')!.textContent =
    matches.length + ' of 3 skills matched'
}
skills.oninput = score
score()
const log = document.querySelector<HTMLButtonElement>('[data-log]')!
const record = document.querySelector<HTMLElement>('.record')!
const check = record.querySelector('input')!
check.onchange = () => {
  record.querySelector('output')!.textContent = check.checked ? 'Completed' : 'Pending'
}
log.onclick = () => {
  record.hidden = !record.hidden
  log.textContent = record.hidden ? 'Log sample visit' : 'Reset visit'
  check.checked = false
  record.querySelector('output')!.textContent = 'Pending'
}
