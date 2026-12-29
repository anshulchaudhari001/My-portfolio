# Creative developer portfolio

A single static page with Astro, React, TypeScript, Tailwind, GSAP and Three.js. Alex Morgan, the experience timeline and all three project concepts are sample content.

## Local setup

Use Node 24.14 or newer, npm 11, Git, Python 3 for browser tests and Gitleaks 8.28 or later on PATH for commits.

```sh
npm ci
npm run taste
npm run dev
```

The optional design toolkit stays outside the production output. The installer restores [Taste Skill 2.6](https://github.com/Leonxlnx/taste-skill/tree/033b4aa63209158a6a8dd90c8a20bc2e782efbca/skills/taste-skill) from a fixed revision and retains its MIT license. Review its scripts before using them. The repository's Codex Stop hook runs verification on supported, trusted clients with project hooks enabled. Husky installs Git hooks during npm setup. Use Conventional Commit subjects such as `feat: update work samples`.

## Personalization

- Edit `src/content/profile.ts` for identity, availability, introduction, skills, experience and projects. Replace the example email before publishing. The profile schema accepts optional HTTPS URLs for github, linkedin, resume and each project's live and source links. Missing links are hidden.
- Replace the artwork in `public/images`, edit the mark and update the concept and sample labels in `src/pages/index.astro` when using real work. Each tool uses its lowercase name without periods or spaces for its SVG filename.
- Change color tokens and responsive typography in `src/styles/site.css`. The Three.js sculpture is loaded separately. Phones and coarse pointers start with the rendered still and a play button. Reduced motion and unavailable WebGL keep the static gallery. Change the geometry or shader in the sculpture module and regenerate the three transparent WebP stills from the canvas at `/?poster` with motion enabled. Keep a static fallback for each form.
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

After replacing the sample content, import the repository into Vercel with Node 24, npm ci, npm run build and dist as the output directory. No API keys are required. Check the live HTTPS redirect, headers and browser console before sharing the site. The local server does not apply Vercel response headers.
