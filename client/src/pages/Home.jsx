import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { useDocumentTitle } from '../lib/useDocumentTitle.js'

export default function Home() {
  const navigate = useNavigate()
  useDocumentTitle('Story Warz — Whose Story Is It Anyway?')
  return (
    <div className="page" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '2rem' }}>
      <Logo size={2.4} />
      <p style={{ color: 'var(--text-dim)', maxWidth: 420 }}>
        Whose story is it anyway? Read it out, guess the storyteller, or bluff your way to the win.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: 320 }}>
        <button className="btn" onClick={() => navigate('/host')}>
          Host a Game
        </button>
        <button className="btn secondary" onClick={() => navigate('/join')}>
          Join a Game
        </button>
      </div>
      <button className="btn ghost" onClick={() => navigate('/about')} style={{ marginTop: '0.5rem' }}>
        Credits
      </button>
    </div>
  )
}
