import { useState } from 'react'
import { emitAck } from '../lib/socket.js'
import MysteryScreen from '../components/MysteryScreen.jsx'
import StoryDisplay from '../components/StoryDisplay.jsx'
import Scoreboard from '../components/Scoreboard.jsx'
import DoublePointsFlash from '../components/DoublePointsFlash.jsx'

export default function HostDashboard({ state, code, hostToken }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function act(event, extra) {
    setBusy(true)
    setError('')
    try {
      await emitAck(event, { code, hostToken, ...extra })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const author = state.players.find((p) => p.id === state.currentStoryAuthorId)
  const nonAuthorPlayers = state.players.filter((p) => p.id !== state.currentStoryAuthorId)
  const lockedCount = state.lockedPlayerIds.length
  const isLastRound = state.currentRoundIndex >= state.totalStories - 1

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <DoublePointsFlash active={state.doublePoints} />
      {error && <div className="error-banner">{error}</div>}

      {state.roundPhase === 'mystery' && (
        <>
          <MysteryScreen roundNumber={state.roundNumber} totalStories={state.totalStories} subtitle="Read the story out loud, then reveal it below." />
          <button className="btn" disabled={busy} onClick={() => act('host:revealStory')}>
            Reveal Story {state.roundNumber} to Everyone
          </button>
        </>
      )}

      {state.roundPhase === 'story' && (
        <>
          <div className="card" style={{ width: '100%' }}>
            <p style={{ color: 'var(--text-dim)', margin: 0 }}>Actual author (only you can see this)</p>
            <p style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent)' }}>
              {author ? `${author.avatar} ${author.name}` : 'Unknown'}
            </p>
          </div>
          <StoryDisplay text={state.currentStory?.text} roundNumber={state.roundNumber} totalStories={state.totalStories} doublePoints={state.doublePoints} />

          <div className="card" style={{ width: '100%' }}>
            <p>
              Locked in: {lockedCount} / {nonAuthorPlayers.length}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {nonAuthorPlayers.map((p) => (
                <span key={p.id} className={`pill ${state.lockedPlayerIds.includes(p.id) ? 'active' : ''}`}>
                  {p.avatar} {p.name}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              className={`btn ${state.doublePoints ? 'gold' : 'secondary'}`}
              disabled={busy || !state.isDoublePointsEligible}
              onClick={() => act('host:toggleDoublePoints')}
              title={!state.isDoublePointsEligible ? 'Unlocks in the second half of the game' : ''}
            >
              {state.doublePoints ? '🔥 Double Points ON' : 'Trigger Double Points'}
            </button>
            <button className="btn" disabled={busy} onClick={() => act('host:revealAnswers')}>
              Reveal Answers
            </button>
          </div>
        </>
      )}

      {state.roundPhase === 'revealed' && state.roundResults && (
        <>
          <div className="card" style={{ width: '100%' }}>
            <h3>
              It was {author ? `${author.avatar} ${author.name}` : 'unknown'}!
              {state.roundResults.multiplier > 1 && <span className="pill active" style={{ marginLeft: '0.6rem' }}>x{state.roundResults.multiplier}</span>}
            </h3>
            <p style={{ color: 'var(--accent-2)' }}>
              {author?.name} fooled {state.roundResults.fooledCount} player(s) → +{state.roundResults.authorPoints} pts
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.75rem' }}>
              {state.roundResults.results.map((r) => {
                const guesser = state.players.find((p) => p.id === r.playerId)
                const guessed = state.players.find((p) => p.id === r.guessedPlayerId)
                return (
                  <div key={r.playerId} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.95rem' }}>
                      <span>{guesser?.avatar}</span>
                      <span style={{ flex: 1 }}>
                        {guesser?.name} guessed {guessed ? guessed.name : 'no one'} —{' '}
                        {r.correct ? <span style={{ color: 'var(--success)' }}>correct (+{r.pointsAwarded})</span> : <span style={{ color: 'var(--danger)' }}>fooled</span>}
                      </span>
                    </div>
                    {r.drawingDataUrl && (
                      <img
                        src={r.drawingDataUrl}
                        alt={`${guesser?.name}'s doodle`}
                        style={{ width: '180px', maxWidth: '100%', borderRadius: '8px', border: '1px solid var(--border)' }}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <Scoreboard players={state.players} />

          <button className="btn gold" disabled={busy} onClick={() => act('host:nextRound')} style={{ fontSize: '1.1rem', padding: '1em' }}>
            {isLastRound ? 'Finish Game' : `Next Round →`}
          </button>
        </>
      )}
    </div>
  )
}
