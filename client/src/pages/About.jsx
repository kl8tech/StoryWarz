import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { useDocumentTitle } from '../lib/useDocumentTitle.js'

export default function About() {
  const navigate = useNavigate()
  useDocumentTitle('Credits — Story Warz')
  return (
    <div className="page" style={{ alignItems: 'center', gap: '1.5rem' }}>
      <Logo size={1.6} />

      <div className="card" style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2>Credits</h2>
        <p>
          This is a fan-made digital companion inspired by <strong>Story Warz</strong>, the live game show and podcast
          created by <strong>Big Jay Oakerson</strong> and <strong>Luis J. Gomez</strong>, recorded live from The Stand
          Comedy Club in New York City and produced by the <strong>GaS Digital Network</strong>.
        </p>
        <p style={{ color: 'var(--text-dim)' }}>
          All rights to the Story Warz name, format, and branding belong to their respective owners. This app is not
          affiliated with, endorsed by, or produced by GaS Digital Network, Big Jay Oakerson, or Luis J. Gomez — it's
          an unofficial tool built by a fan to play a version of the game with friends. The logo and artwork here are
          original creations for this app, not the show's official branding.
        </p>
        <p>
          Want the real thing? New episodes stream live every Monday at 8 PM ET at{' '}
          <a href="https://gasdigital.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-2)' }}>
            gasdigital.com/LIVE
          </a>
          , with live shows every Wednesday at the New York Comedy Club.
        </p>
      </div>

      <button className="btn secondary" onClick={() => navigate('/')}>
        Back Home
      </button>
    </div>
  )
}
