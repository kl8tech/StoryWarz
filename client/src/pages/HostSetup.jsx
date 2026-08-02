import { useState } from 'react'
import { emitAck } from '../lib/socket.js'

export default function HostSetup({ state, code, hostToken }) {
  const [storyText, setStoryText] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const joinUrl = `${window.location.origin}/join/${code}`
  const players = state.players
  const stories = state.stories || []
  const unassignedCount = stories.filter((s) => !s.authorPlayerId).length

  async function handleAddStory(e) {
    e.preventDefault()
    setError('')
    try {
      await emitAck('host:addStory', { code, hostToken, text: storyText, authorPlayerId: authorId || null })
      setStoryText('')
      setAuthorId('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleRemoveStory(storyId) {
    await emitAck('host:removeStory', { code, hostToken, storyId }).catch((err) => setError(err.message))
  }

  async function handleSetAuthor(storyId, newAuthorId) {
    await emitAck('host:setStoryAuthor', { code, hostToken, storyId, authorPlayerId: newAuthorId || null }).catch((err) =>
      setError(err.message)
    )
  }

  async function handleRemovePlayer(playerId) {
    await emitAck('host:removePlayer', { code, hostToken, playerId }).catch((err) => setError(err.message))
  }

  async function handleStart() {
    setBusy(true)
    setError('')
    try {
      await emitAck('host:startGame', { code, hostToken })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const notEnoughPlayers = players.length < 2
  const noStories = stories.length === 0
  const startBlocked = notEnoughPlayers || noStories || unassignedCount > 0

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {error && <div className="error-banner">{error}</div>}

      <div className="card" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-dim)', marginBottom: '0.3rem' }}>Room code</p>
        <div className="room-code">{code}</div>
        <p style={{ color: 'var(--text-dim)', marginTop: '0.6rem', wordBreak: 'break-all' }}>{joinUrl}</p>
      </div>

      <div className="card">
        <h3>Players ({players.length}/10)</h3>
        {players.length === 0 && <p style={{ color: 'var(--text-dim)' }}>Waiting for players to join at the room code above...</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {players.map((p) => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.4rem 0' }}>
              <span style={{ fontSize: '1.3rem' }}>{p.avatar}</span>
              <span style={{ flex: 1 }}>{p.name}</span>
              <button className="btn ghost" onClick={() => handleRemovePlayer(p.id)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Stories ({stories.length})</h3>
        <p style={{ color: 'var(--text-dim)' }}>
          Paste stories in any time — you don't need players to join first. Just assign (or change) an author for each
          one before you start. Classic Story Warz uses 8 stories, but any number works.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
          {stories.map((s, i) => (
            <div key={s.id} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', padding: '0.5rem', background: 'var(--panel-2)', borderRadius: '10px' }}>
              <span style={{ color: 'var(--text-dim)' }}>#{i + 1}</span>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <p style={{ margin: 0 }}>{s.text}</p>
                <select
                  value={s.authorPlayerId || ''}
                  onChange={(e) => handleSetAuthor(s.id, e.target.value)}
                  style={{
                    width: 'auto',
                    fontSize: '0.85rem',
                    padding: '0.3em 0.6em',
                    borderColor: s.authorPlayerId ? 'var(--border)' : 'var(--accent)'
                  }}
                >
                  <option value="">Unassigned — pick an author</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.avatar} {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn ghost" onClick={() => handleRemoveStory(s.id)}>
                ✕
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddStory} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <textarea
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            placeholder="Paste or type the story..."
            rows={4}
            required
          />
          <select value={authorId} onChange={(e) => setAuthorId(e.target.value)}>
            <option value="">Who does this story belong to? (optional — assign later)</option>
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.avatar} {p.name}
              </option>
            ))}
          </select>
          <button className="btn secondary" type="submit">
            Add Story
          </button>
        </form>
      </div>

      <button className="btn gold" onClick={handleStart} disabled={busy || startBlocked} style={{ fontSize: '1.1rem', padding: '1em' }}>
        {busy ? 'Starting...' : 'Start Game'}
      </button>
      {notEnoughPlayers && <p style={{ color: 'var(--text-dim)' }}>Need at least 2 players to start.</p>}
      {!notEnoughPlayers && noStories && <p style={{ color: 'var(--text-dim)' }}>Add at least one story to start.</p>}
      {!notEnoughPlayers && !noStories && unassignedCount > 0 && (
        <p style={{ color: 'var(--text-dim)' }}>
          {unassignedCount} {unassignedCount === 1 ? 'story needs' : 'stories need'} an author before you can start.
        </p>
      )}
    </div>
  )
}
