export default function Scoreboard({ players, highlightWinners = [] }) {
  const sorted = [...players].sort((a, b) => b.score - a.score)
  return (
    <div className="card" style={{ width: '100%' }}>
      <h3>Scoreboard</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {sorted.map((p, i) => {
          const isWinner = highlightWinners.includes(p.id)
          return (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.5rem 0.75rem',
                borderRadius: '10px',
                background: isWinner ? 'rgba(255,176,32,0.15)' : 'var(--panel-2)',
                border: isWinner ? '1px solid var(--accent-2)' : '1px solid transparent'
              }}
            >
              <span style={{ width: '1.5rem', color: 'var(--text-dim)' }}>#{i + 1}</span>
              <span style={{ fontSize: '1.3rem' }}>{p.avatar}</span>
              <span style={{ flex: 1, fontWeight: 600 }}>
                {p.name}
                {!p.connected && <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}> (offline)</span>}
              </span>
              {isWinner && <span aria-hidden="true">🏆</span>}
              <span style={{ fontWeight: 800, color: 'var(--accent-2)' }}>{p.score}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
