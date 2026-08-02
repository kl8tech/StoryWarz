import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { emitAck } from '../lib/socket.js'
import { saveHostSession } from '../lib/storage.js'
import Logo from '../components/Logo.jsx'
import { useDocumentTitle } from '../lib/useDocumentTitle.js'

export default function HostNew() {
  useDocumentTitle('Host a Game — Story Warz')
  const [hostName, setHostName] = useState('Alex')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleCreate(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await emitAck('host:create', { hostName })
      saveHostSession(res.code, res.hostToken)
      navigate(`/host/${res.code}`)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="page" style={{ justifyContent: 'center', alignItems: 'center', gap: '1.5rem' }}>
      <Logo size={1.6} />
      <form onSubmit={handleCreate} className="card" style={{ width: '100%', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2>Host a Game</h2>
        {error && <div className="error-banner">{error}</div>}
        <label>
          Your name (as the admin)
          <input value={hostName} onChange={(e) => setHostName(e.target.value)} maxLength={30} placeholder="Alex" />
        </label>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Creating room...' : 'Create Room'}
        </button>
      </form>
    </div>
  )
}
