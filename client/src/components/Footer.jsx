export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        padding: '1.25rem 1rem 1.5rem',
        textAlign: 'center',
        color: 'var(--text-dim)',
        fontSize: '0.85rem'
      }}
    >
      <p style={{ margin: 0 }}>
        Made by{' '}
        <a href="https://kl8tech.group" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-dim)', textDecoration: 'underline' }}>
          KL8 Tech Group
        </a>
        {' · '}
        <a href="https://kl8tech.group" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-dim)', textDecoration: 'underline' }}>
          Contact
        </a>
      </p>
    </footer>
  )
}
