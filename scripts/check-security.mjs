import { globSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const pages = globSync('dist/**/index.html')
assert.ok(pages.includes('dist/index.html'))
for (const path of pages) {
  const html = readFileSync(path, 'utf8')
  const policy = html.match(/http-equiv="content-security-policy" content="([^"]+)"/i)?.[1] || ''
  for (const directive of [
    "default-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "script-src 'self'",
    "'sha256-",
  ])
    assert.ok(policy.includes(directive), directive)
  assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval|\*/)
  assert.doesNotMatch(html, /<script[^>]+src="(?:https?:)?\/\//i)
}
const headers = JSON.parse(readFileSync('vercel.json', 'utf8')).headers[0].headers
for (const key of [
  'Strict-Transport-Security',
  'X-Content-Type-Options',
  'X-Frame-Options',
  'Referrer-Policy',
  'Permissions-Policy',
  'Content-Security-Policy',
])
  assert.ok(
    headers.some((h) => h.key === key && h.value),
    key,
  )
assert.ok(
  headers.some(
    (h) => h.key === 'Content-Security-Policy' && h.value.includes("frame-ancestors 'none'"),
  ),
)
