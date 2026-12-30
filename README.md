# Creative developer portfolio

A static portfolio, three case studies and three engineering notes with Astro, React, TypeScript, Tailwind and native CSS animations. Anshul Choudhari’s project descriptions link to public repositories. The SVG previews are illustrative.

## Local setup

Use Bun 1.5, Node 24.14 or newer, npm 11, Git, Python 3 for browser tests and Gitleaks 8.28 or later on PATH for commits.

```sh
bun install --frozen-lockfile
bun run taste
bun run dev
```

The optional design toolkit stays outside the production output. The installer restores [Taste Skill 2.6](https://github.com/Leonxlnx/taste-skill/tree/033b4aa63209158a6a8dd90c8a20bc2e782efbca/skills/taste-skill) from a fixed revision and retains its MIT license. Review its scripts before using them. The repository's Codex Stop hook runs verification on supported, trusted clients with project hooks enabled. Husky installs Git hooks during npm setup. Use Conventional Commit subjects such as `feat: update work samples`.

Keep `package-lock.json` for npm verification and CI. Update `bun.lock` alongside it for Bun and Vercel.

## Personalization

- Edit `src/content/profile.ts` for identity, introduction, skills, experience and projects. The profile schema accepts optional HTTPS URLs for github, linkedin, resume and each project's live and source links.
- Edit articles in `src/content/notes.ts`. The DevTrack dashboard comes from [its public repository](https://github.com/anshulchaudhari001/DevTrack-Project). The landscape uses an original, procedurally generated height map.
- Change color tokens and responsive typography in `src/styles/site.css`. Project reveals use CSS view timelines. Lenis smooths desktop wheel and anchor scrolling. Touch scrolling stays native. Reduced motion disables Lenis.
- The technology logos come from [Simple Icons](https://simpleicons.org/) and belong to their respective brands. Manrope and IBM Plex Mono are self-hosted under the SIL Open Font License. License notices are in public/fonts.

## Verification

```sh
npm run verify
npx playwright install chromium
npm run e2e
npm audit --audit-level=high
node .agents/skills/design-taste-frontend/scripts/look.mjs dist/index.html --kind portfolio --full
```

Set CHROMIUM_PATH to use a local executable for Playwright. Visual baselines use Linux Chromium. Inspect changes at 390, 768 and 1440 pixels before updating with `npm run e2e -- --update-snapshots`. Use `npm run preview` to serve the built site and run Lighthouse against the printed URL. Measure field performance again after deployment.

## Deployment

Import the repository into Vercel with Node 24, bun install --frozen-lockfile, bun run build and dist as the output directory. No API keys are required. Check the live HTTPS redirect, headers and browser console before sharing the site. The local server does not apply Vercel response headers.
