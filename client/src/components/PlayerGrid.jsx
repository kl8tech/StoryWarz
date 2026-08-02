export default function PlayerGrid({ players, selectedId, onSelect, disabled, excludeId }) {
  const list = players.filter((p) => p.id !== excludeId)
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
        gap: '0.75rem',
        width: '100%'
      }}
    >
      {list.map((p) => {
        const active = p.id === selectedId
        return (
          <button
            key={p.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(p.id)}
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '1rem 0.5rem',
              border: active ? '2px solid var(--accent)' : '1px solid var(--border)',
              background: active ? 'rgba(255,45,85,0.15)' : 'var(--panel)',
              opacity: disabled && !active ? 0.5 : 1
            }}
          >
            <span style={{ fontSize: '1.8rem' }}>{p.avatar}</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, textAlign: 'center' }}>{p.name}</span>
          </button>
        )
      })}
    </div>
  )
}
