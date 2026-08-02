import Scoreboard from '../components/Scoreboard.jsx'

export default function Results({ state, isHost }) {
  const final = state.finalResults
  if (!final) return null
  const winners = final.winners

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'center' }}>
      <div className="card" style={{ textAlign: 'center', width: '100%' }}>
        <div style={{ fontSize: '3rem' }}>🏆</div>
        <h2>Game Over!</h2>
        {winners.length > 0 ? (
          <p style={{ fontSize: '1.2rem' }}>
            {winners.map((w) => `${w.avatar} ${w.name}`).join(' & ')} {winners.length > 1 ? 'are' : 'is'} the Story Warrior{winners.length > 1 ? 's' : ''}!
          </p>
        ) : (
          <p style={{ color: 'var(--text-dim)' }}>No points were scored this game.</p>
        )}
      </div>

      <Scoreboard players={final.leaderboard} highlightWinners={winners.map((w) => w.id)} />

      {isHost && <p style={{ color: 'var(--text-dim)' }}>Create a new room from the home screen to start another episode.</p>}
    </div>
  )
}
