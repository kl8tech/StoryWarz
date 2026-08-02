import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { emitAck } from '../lib/socket.js'
import { savePlayerSession } from '../lib/storage.js'
import Logo from '../components/Logo.jsx'
import { useDocumentTitle } from '../lib/useDocumentTitle.js'

const AVATARS = ['🎤', '🃏', '🔥', '🎭', '🧨', '🦴', '👹', '🍺', '🐍', '💀']

const RECURRING_PRESETS = [
  { name: 'Big Jay Oakerson', avatar: '🎤' },
  { name: 'Luis J. Gomez', avatar: '🃏' }
]

export default function PlayerJoin() {
  useDocumentTitle('Join a Game — Story Warz')
  const params = useParams()
  const [code, setCode] = useState(params.code || '')
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleJoin(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const upperCode = code.trim().toUpperCase()
      const res = await emitAck('player:join', { code: upperCode, name, avatar })
      savePlayerSession(upperCode, res.playerId, res.playerToken)
      navigate(`/play/${upperCode}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="page" style={{ justifyContent: 'center', alignItems: 'center', gap: '1.5rem' }}>
      <Logo size={1.6} />
      <form onSubmit={handleJoin} className="card" style={{ width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2>Join a Game</h2>
        {error && <div className="error-banner">{error}</div>}
        <label>
          Room code
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={4}
            placeholder="ABCD"
            style={{ textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 700 }}
            required
          />
        </label>
        <label>
          Your name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Big Jay Oakerson" required />
        </label>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {RECURRING_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.name}
              className="pill"
              onClick={() => {
                setName(preset.name)
                setAvatar(preset.avatar)
              }}
            >
              {preset.avatar} I'm {preset.name.split(' ')[0]}
            </button>
          ))}
        </div>
        <div>
          <span style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-dim)' }}>Pick an avatar</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {AVATARS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAvatar(a)}
                style={{
                  fontSize: '1.4rem',
                  padding: '0.5rem 0.7rem',
                  borderRadius: '10px',
                  background: avatar === a ? 'rgba(255,45,85,0.2)' : 'var(--panel-2)',
                  border: avatar === a ? '2px solid var(--accent)' : '1px solid var(--border)'
                }}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Joining...' : 'Join Game'}
        </button>
      </form>
    </div>
  )
}
