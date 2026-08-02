export default function MysteryScreen({ roundNumber, totalStories, subtitle }) {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem',
        padding: '3rem 1.5rem',
        width: '100%'
      }}
    >
      <div className="pulse spin" style={{ fontSize: '6rem', lineHeight: 1 }} aria-hidden="true">
        😈
      </div>
      <div style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--accent-2)' }}>?</div>
      <h2 style={{ textAlign: 'center' }}>
        Round {roundNumber} of {totalStories}
      </h2>
      <p style={{ color: 'var(--text-dim)', textAlign: 'center' }}>
        {subtitle || 'Whose story is it anyway? Get ready...'}
      </p>
    </div>
  )
}
