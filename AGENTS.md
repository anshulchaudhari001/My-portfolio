# Portfolio development

Use Node 24 and the npm lockfile. Run `npm run taste` to restore the pinned project-local design-taste-frontend skill if missing. Use that skill for design work and review desktop and phone layouts, word wrapping, art direction and motion. Keep the user's brief and accessibility requirements first.

- Preserve unrelated edits. Keep sample work labeled until actual content replaces it.
- Prefer static Astro HTML. Use React only for stateful interactions and keep rendering logic separate from validated profile data. Reuse styles, tokens and components.
- Use strict TypeScript, no unexplained any, no unnecessary dependencies. Clean up timers, event listeners, animation loops and graphics allocations.
- Preserve keyboard navigation, visible focus, reduced motion and the static hero fallback.
- Never commit secrets, expose credentials to the client, inject untrusted HTML or weaken CSP for convenience. Review scripts and lockfile changes.
- Run npm run verify before completion. For UI changes run npm run e2e and inspect differences before updating baselines. Report failed checks. Keep deployment separate from development.
