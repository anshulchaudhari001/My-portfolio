// @vitest-environment jsdom
import { it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useReducedMotion, useClipboard } from '../../src/hooks'
import { profile } from '../../src/content/profile'
it('reads preferences and removes listeners', () => {
  const removeEventListener = vi.fn()
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener,
  }))
  const { result, unmount } = renderHook(useReducedMotion)
  expect(result.current).toBe(true)
  unmount()
  expect(removeEventListener).toHaveBeenCalledOnce()
  vi.unstubAllGlobals()
})
it('supports copying and clipboard denial', async () => {
  const writeText = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error('denied'))
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  const { result, unmount } = renderHook(useClipboard)
  await act(() => result.current.copy(profile.email))
  expect(writeText).toHaveBeenCalledWith(profile.email)
  expect(result.current.status).toBe('Copied!')
  await act(() => result.current.copy(profile.email))
  expect(result.current.status).toMatch(/Select/)
  unmount()
})
import { schema } from '../../src/content/profile'
it('rejects invalid contact and unsafe project links', () => {
  expect(schema.safeParse({ ...profile, email: 'broken' }).success).toBe(false)
  expect(
    schema.safeParse({
      ...profile,
      projects: [{ ...profile.projects[0], live: 'javascript:void(0)' }],
    }).success,
  ).toBe(false)
})
