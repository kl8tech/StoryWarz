import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getSocket, emitAck } from '../lib/socket.js'
import { loadPlayerSession } from '../lib/storage.js'
import Logo from '../components/Logo.jsx'
import PlayerGame from './PlayerGame.jsx'
import Results from './Results.jsx'
import { useDocumentTitle } from '../lib/useDocumentTitle.js'

export default function PlayerRoom() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState(null)
  const [connError, setConnError] = useState('')
  const [session] = useState(() => loadPlayerSession(code))
  useDocumentTitle(`Room ${code} — Story Warz`)

  const resume = useCallback(() => {
    if (!session?.playerId) return
    emitAck('player:resume', { code, playerId: session.playerId, playerToken: session.playerToken })
      .then((res) => {
        setState(res.state)
        setConnError('')
      })
      .catch((err) => setConnError(err.message))
  }, [code, session?.playerId, session?.playerToken])

  useEffect(() => {
    if (!session?.playerId) {
      navigate(`/join/${code}`)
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
        <button className="btn" onClick={() => navigate(`/join/${code}`)}>
          Rejoin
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
        <span className="pill">
          {state.you && !state.you.isHost ? state.players.find((p) => p.id === state.you.id)?.avatar : ''} You
        </span>
      </div>

      {state.status === 'setup' && (
        <div className="card" style={{ width: '100%', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-dim)' }}>Waiting for {state.hostName} to start the game...</p>
          <div className="room-code" style={{ margin: '0.75rem 0' }}>
            {code}
          </div>
          <p>{state.players.length} player(s) in the room</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '0.75rem' }}>
            {state.players.map((p) => (
              <span key={p.id} className="pill">
                {p.avatar} {p.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {state.status === 'playing' && <PlayerGame state={state} code={code} playerId={session.playerId} playerToken={session.playerToken} />}
      {state.status === 'finished' && <Results state={state} />}
    </div>
  )
}
