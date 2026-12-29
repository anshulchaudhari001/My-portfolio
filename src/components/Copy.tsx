import { useClipboard, useTilt, useMagneticEffect } from '../hooks'
export function Copy({ email }: { email: string }) {
  useTilt()
  useMagneticEffect()
  const { status, copy } = useClipboard()
  return (
    <button className="copy" aria-live="polite" onClick={() => copy(email)}>
      {status || 'Copy email'}
    </button>
  )
}
