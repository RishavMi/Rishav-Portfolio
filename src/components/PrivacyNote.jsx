export default function PrivacyNote({ children }) {
  return (
    <p className="mt-3 text-sm text-[var(--color-muted)]">
      {children}{' '}
      <a className="font-semibold text-[var(--color-navy)]" href="/privacy">
        Privacy
      </a>
    </p>
  )
}
