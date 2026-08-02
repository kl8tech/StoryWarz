import { useEffect, useState } from 'react'
import { emitAck } from '../lib/socket.js'
import MysteryScreen from '../components/MysteryScreen.jsx'
import StoryDisplay from '../components/StoryDisplay.jsx'
import PlayerGrid from '../components/PlayerGrid.jsx'
import DrawCanvas from '../components/DrawCanvas.jsx'
import Scoreboard from '../components/Scoreboard.jsx'
import DoublePointsFlash from '../components/DoublePointsFlash.jsx'

export default function PlayerGame({ state, code, playerId, playerToken }) {
  const [tab, setTab] = useState('pick')
  const [selectedId, setSelectedId] = useState(null)
  const [drawing, setDrawing] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setSelectedId(null)
    setDrawing(null)
    setTab('pick')
    setError('')
  }, [state.currentRoundIndex])

  const isAuthor = state.you?.isAuthorThisRound
  const alreadyLocked = Boolean(state.myLock)

  async function handleLock() {
    setBusy(true)
    setError('')
    try {
      await emitAck('player:lockAnswer', {
        code,
        playerId,
        playerToken,
        guessedPlayerId: selectedId,
        drawingDataUrl: tab === 'draw' ? drawing : null
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  let content = null

  if (state.roundPhase === 'mystery') {
    content = <MysteryScreen roundNumber={state.roundNumber} totalStories={state.totalStories} />
  } else if (state.roundPhase === 'story') {
    if (isAuthor) {
      content = (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <StoryDisplay text={state.currentStory?.text} roundNumber={state.roundNumber} totalStories={state.totalStories} doublePoints={state.doublePoints} />
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem' }}>😈</div>
            <h3>This one's yours!</h3>
            <p style={{ color: 'var(--text-dim)' }}>Play it cool — the more people you fool, the more points you score.</p>
          </div>
        </div>
      )
    } else if (alreadyLocked) {
      const guessedPlayer = state.players.find((p) => p.id === state.myLock?.guessedPlayerId)
      content = (
        <div className="answer-card">
          <p className="answer-card-label">Locked in — hold this up for the room!</p>
          {state.myLock?.drawingDataUrl && (
            <img src={state.myLock.drawingDataUrl} alt="My drawn answer" className="answer-card-drawing" />
          )}
          <div className="answer-card-pick">
            <span className="answer-card-avatar">{guessedPlayer?.avatar}</span>
            <span className="answer-card-name">{guessedPlayer?.name}</span>
          </div>
        </div>
      )
    } else {
      content = (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <StoryDisplay text={state.currentStory?.text} roundNumber={state.roundNumber} totalStories={state.totalStories} doublePoints={state.doublePoints} />

          {error && <div className="error-banner">{error}</div>}

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className={`btn ${tab === 'pick' ? '' : 'ghost'}`} onClick={() => setTab('pick')}>
              Pick a Player
            </button>
            <button className={`btn ${tab === 'draw' ? '' : 'ghost'}`} onClick={() => setTab('draw')}>
              Draw It
            </button>
          </div>

          {tab === 'pick' && (
            <PlayerGrid players={state.players} selectedId={selectedId} onSelect={setSelectedId} excludeId={playerId} />
          )}

          {tab === 'draw' && (
            <>
              <p style={{ color: 'var(--text-dim)' }}>Doodle your guess for the room to see, then still pick who you think it is below.</p>
              <DrawCanvas onChange={setDrawing} />
              <PlayerGrid players={state.players} selectedId={selectedId} onSelect={setSelectedId} excludeId={playerId} />
            </>
          )}

          <button className="btn gold" disabled={busy || !selectedId} onClick={handleLock} style={{ fontSize: '1.1rem', padding: '1em' }}>
            {busy ? 'Locking in...' : 'Lock In Answer'}
          </button>
        </div>
      )
    }
  } else if (state.roundPhase === 'revealed' && state.roundResults) {
    const author = state.players.find((p) => p.id === state.roundResults.authorPlayerId)
    const myResult = state.roundResults.results.find((r) => r.playerId === playerId)
    const didIScore = isAuthor ? state.roundResults.authorPoints > 0 : Boolean(myResult?.correct)
    content = (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className={`reveal-verdict ${didIScore ? 'verdict-correct' : 'verdict-wrong'}`}>
          <div className="reveal-verdict-icon">{didIScore ? '✅' : '❌'}</div>
          <h2>
            It was {author ? `${author.avatar} ${author.name}` : 'unknown'}!
            {state.roundResults.multiplier > 1 && <span className="pill active" style={{ marginLeft: '0.6rem' }}>x{state.roundResults.multiplier}</span>}
          </h2>
          {isAuthor && (
            <p>
              You fooled {state.roundResults.fooledCount} player(s) → +{state.roundResults.authorPoints} pts
            </p>
          )}
          {!isAuthor && myResult && (
            <p>{myResult.correct ? `Correct! +${myResult.pointsAwarded} pts` : "You got fooled — no points this round."}</p>
          )}
        </div>
        <Scoreboard players={state.players} />
      </div>
    )
  }

  return (
    <>
      <DoublePointsFlash active={state.doublePoints} />
      {content}
    </>
  )
}
