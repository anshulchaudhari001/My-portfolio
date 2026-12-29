import { z } from 'zod'
const link = z.url({ protocol: /^https$/ }).optional()
export const schema = z.object({
  name: z.string().min(1),
  email: z.email(),
  github: link,
  linkedin: link,
  resume: link,

  intro: z.string(),
  bio: z.string(),
  projects: z.array(
    z.object({
      title: z.string(),
      kind: z.string(),
      image: z.enum(['devtrack', 'resume', 'hcp']),
      stack: z.array(z.string()),
      summary: z.string(),
      problem: z.string(),
      story: z.string(),
      live: link,
      source: link,
    }),
  ),
  experience: z.array(z.tuple([z.string(), z.string(), z.string()])),
})
const github = 'https://github.com/anshulchaudhari001'
export const profile = schema.parse({
  name: 'Anshul Choudhari',
  email: 'anshulchaudhari97@gmail.com',
  github,
  linkedin: 'https://www.linkedin.com/in/anshul-choudhari-aa1046230/',
  resume: 'https://drive.google.com/file/d/1-b1juHk3cy12xpc4FFQ-q__lMt8d-fRN/view?usp=sharing',
  intro:
    'I build web apps with React, Node.js and Spring Boot. Try the interactive demos below, from a focus timer to a résumé checker.',
  bio: 'I started with computer networks and cybersecurity. Now I build web apps, from the React components people use to the APIs that handle their data. I’m especially interested in the small decisions that make a tool easier to trust, like showing exactly which skills matched a job description.',
  projects: [
    {
      title: 'DevTrack',
      kind: 'Developer productivity',
      image: 'devtrack',
      stack: ['React', 'Node.js', 'MongoDB'],
      summary:
        'A workspace for planning tasks, timing focus sessions and reviewing GitHub activity.',
      problem:
        'A commit history shows what shipped. It leaves out time spent planning, debugging and reading code.',
      story:
        'DevTrack brings a Kanban board, a focus timer and GitHub activity into one dashboard. Developers can pick a task, start a session and compare time spent with their repository activity at the end of the week.',
      source: github + '/DevTrack-Project',
      live: 'https://dev-track-project.vercel.app',
    },
    {
      title: 'ATS Resume Maker',
      kind: 'Job search',
      image: 'resume',
      stack: ['JavaScript', 'Express', 'Node.js'],
      summary: 'A résumé editor that compares your skills with a job description as you type.',
      problem:
        'A keyword check can flag “AWS” as missing when the résumé already says “Amazon Web Services”.',
      story:
        'The editor reads PDF and DOCX files, checks common synonyms and highlights matches and gaps. The score gives technical skills 70% of the weight. Applicants can inspect the terms behind the score before deciding what to rewrite.',
      source: github + '/ATS-Friendly-Resume-Maker',
    },
    {
      title: 'HCP CRM',
      kind: 'Healthcare software',
      image: 'hcp',
      stack: ['React', 'FastAPI', 'LangGraph'],
      summary:
        'A tool that turns field representatives’ visit notes into structured records and follow-ups.',
      problem:
        'After a visit, a representative may have a paragraph of notes with the next action buried in the middle.',
      story:
        'A LangGraph workflow extracts a summary, sentiment and follow-up actions. The React interface lets a representative log or edit the interaction, and a FastAPI backend stores the record in PostgreSQL.',
      source: github + '/hcp-crm-ai',
    },
  ],
  experience: [
    [
      'BlackFly Solutions',
      'Web development intern',
      'Built reusable React components and connected them to REST APIs.',
    ],
    [
      'Prodigy Infotech',
      'Cybersecurity intern',
      'Worked on cybersecurity projects in June and July 2024.',
    ],
    [
      'MSIT Services',
      'Networking intern',
      'Configured routers, switches and firewalls in March and April 2023.',
    ],
  ],
})
export const tools = {
  Frontend: ['React', 'Astro', 'TypeScript', 'Tailwind CSS'],
  Backend: ['Node.js', 'Express', 'Spring Boot'],
  Databases: ['MongoDB', 'PostgreSQL', 'MySQL'],
}
