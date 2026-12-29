import { z } from 'zod'
const link = z.url({ protocol: /^https$/ }).optional()
export const schema = z.object({
  name: z.string().min(1),
  email: z.email(),
  github: link,
  linkedin: link,
  resume: link,
  available: z.boolean(),
  intro: z.string(),
  bio: z.string(),
  projects: z.array(
    z.object({
      title: z.string(),
      kind: z.string(),
      image: z.enum(['orbit', 'forma', 'pulse']),
      stack: z.array(z.string()),
      story: z.string(),
      live: link,
      source: link,
    }),
  ),
  experience: z.array(z.tuple([z.string(), z.string(), z.string()])),
})
export const profile = schema.parse({
  name: 'Alex Morgan',
  email: 'alex@example.com',
  available: true,
  intro:
    'I build fast, expressive websites and interactive experiences at the intersection of design and code.',
  bio: 'I’m a full-stack developer who loves the details of an interface. I work from the first sketch through to the API behind it, with a particular interest in motion, accessibility and creative coding.',
  projects: [
    {
      title: 'Orbit',
      kind: 'Financial dashboard',
      image: 'orbit',
      stack: ['React', 'TypeScript', 'D3'],
      story:
        'How do you make a year of spending legible in seconds? Orbit pairs a single balance curve with a category breakdown. A focusable timeline lets keyboard and pointer users explore the same daily totals.',
    },
    {
      title: 'Forma',
      kind: 'Architecture studio',
      image: 'forma',
      stack: ['Astro', 'GSAP', 'Tailwind CSS'],
      story:
        'An editorial archive for an architecture studio. A restrained grid keeps the photography in focus, while transitions preserve the visitor’s place as they move between projects.',
    },
    {
      title: 'Pulse',
      kind: 'Audio workspace',
      image: 'pulse',
      stack: ['Web Audio', 'React', 'Node.js'],
      story:
        'A browser workspace for arranging field recordings. Each sound has a distinct waveform, a keyboard shortcut and a mute control. The timeline separates playback from the visual updates.',
    },
  ],
  experience: [
    ['2024 — Now', 'Independent developer', 'Creative websites and interactive tools'],
    ['2022 — 2024', 'Frontend developer', 'Design systems and data visualization'],
    ['2020 — 2022', 'Web designer', 'Brand identities and editorial websites'],
  ],
})
export const tools = {
  Frontend: ['React', 'Astro', 'TypeScript', 'Tailwind CSS'],
  Backend: ['Node.js', 'PostgreSQL', 'Redis'],
  Creative: ['Three.js', 'Figma', 'Blender', 'GSAP'],
}
