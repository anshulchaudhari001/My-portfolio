export const notes = [
  {
    slug: 'timer',
    category: 'JavaScript',
    title: 'Why a focus timer needs a deadline',
    paragraphs: [
      [
        'A second is easy to lose',
        'Switch to another tab during a focus session and the browser may run callbacks less frequently. Subtracting one second per callback makes the clock count callbacks instead of elapsed time.',
      ],
      [
        'Let the clock do the counting',
        'The DevTrack sample on this site adds the session length to Date.now() when you press Start. On each update it subtracts the current time from that deadline. If the browser skips ten updates, the next one still shows the right remaining time.',
      ],
      [
        'A small detail at zero',
        'The display rounds up to whole seconds. A session with half a second left still shows one second. At zero the timer stops and clears its interval. For a production tracker I would also store the deadline so a reload could restore the session.',
      ],
    ],
    project: 0,
  },
  {
    slug: 'matching',
    category: 'Text processing',
    title: 'When AWS and Amazon Web Services match',
    paragraphs: [
      [
        'One skill, several spellings',
        'A job description might ask for AWS while a résumé lists Amazon Web Services. Comparing words literally would count the skill as missing.',
      ],
      [
        'Match once per requirement',
        'The résumé sample uses a rule for each skill. A rule can accept several spellings. If the applicant writes both AWS and Amazon Web Services, that rule still contributes only one match. Word boundaries keep a word like “reactive” from counting as React.',
      ],
      [
        'Where the count stops',
        'Try writing “no experience with React” in the sample. It still finds React. That is why I label the result as a keyword match. Assessing experience requires reading the context.',
      ],
    ],
    project: 1,
  },
  {
    slug: 'follow-ups',
    category: 'Product design',
    title: 'Turning a visit note into a task',
    paragraphs: [
      [
        'Start with the sentence',
        '“Send the study on Friday” contains an action and a deadline. If those stay inside a paragraph, someone has to reread the entire note to plan the week.',
      ],
      [
        'Separate extraction from confirmation',
        'HCP CRM uses a LangGraph workflow to extract follow-ups. A representative can edit the interaction before relying on the result. The sample here uses a fixed example so you can explore the task state without entering patient information.',
      ],
      [
        'Make ambiguity visible',
        'Friday depends on the date of the visit. A useful next step would be to show a proposed calendar date alongside the original phrase and ask the representative to confirm it.',
      ],
    ],
    project: 2,
  },
]
