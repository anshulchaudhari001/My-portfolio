import { useClipboard } from '../hooks'
export function Copy({ email }: { email: string }) {
  const { status, copy } = useClipboard()
  return (
    <button className="copy" aria-live="polite" onClick={() => copy(email)}>
      {status || 'Copy email'}
    </button>
  )
}
