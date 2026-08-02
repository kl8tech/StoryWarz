import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getSocket, emitAck } from '../lib/socket.js'
import { loadHostSession } from '../lib/storage.js'
import Logo from '../components/Logo.jsx'
import HostSetup from './HostSetup.jsx'
import HostDashboard from './HostDashboard.jsx'
import Results from './Results.jsx'
import { useDocumentTitle } from '../lib/useDocumentTitle.js'

export default function HostRoom() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState(null)
  const [connError, setConnError] = useState('')
  const [session] = useState(() => loadHostSession(code))
  useDocumentTitle(`Room ${code} (Host) — Story Warz`)

  const resume = useCallback(() => {
    if (!session?.hostToken) return
    emitAck('host:resume', { code, hostToken: session.hostToken })
      .then((res) => {
        setState(res.state)
        setConnError('')
      })
      .catch((err) => setConnError(err.message))
  }, [code, session?.hostToken])

  useEffect(() => {
    if (!session?.hostToken) {
      navigate('/host')
      return
    }
    const socket = getSocket()
    socket.on('game:state', setState)
    socket.on('connect', resume)
    resume()
    return () => {
      socket.off('game:state', setState)
      socket.off('connect', resume)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  if (connError) {
    return (
      <div className="page" style={{ justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
        <Logo />
        <div className="error-banner">{connError}</div>
        <button className="btn" onClick={() => navigate('/host')}>
          Host a new game
        </button>
      </div>
    )
  }

  if (!state) {
    return (
      <div className="page" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Logo />
        <p style={{ color: 'var(--text-dim)' }}>Connecting...</p>
      </div>
    )
  }

  return (
    <div className="page" style={{ gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <Logo size={1.1} />
        <span className="pill">Admin: {state.hostName}</span>
      </div>
      {state.status === 'setup' && <HostSetup state={state} code={code} hostToken={session.hostToken} />}
      {state.status === 'playing' && <HostDashboard state={state} code={code} hostToken={session.hostToken} />}
      {state.status === 'finished' && <Results state={state} isHost />}
    </div>
  )
}
