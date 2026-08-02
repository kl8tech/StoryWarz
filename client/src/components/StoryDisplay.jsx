export default function StoryDisplay({ text, roundNumber, totalStories, doublePoints }) {
  return (
    <div className="card" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span className="pill">
          Round {roundNumber} / {totalStories}
        </span>
        {doublePoints && <span className="pill active">🔥 DOUBLE POINTS</span>}
      </div>
      <p style={{ fontSize: '1.25rem', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{text}</p>
    </div>
  )
}
