import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
        "img-src 'self' data:",
      ],
    },
  },
  integrations: [react()],
  vite: { plugins: [tailwind()] },
  build: { inlineStylesheets: 'never' },
})
