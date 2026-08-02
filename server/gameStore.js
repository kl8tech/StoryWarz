import { nanoid } from 'nanoid'
import { generateRoomCode, generateToken } from './roomCode.js'
import { scoreRound, isDoublePointsEligible } from './scoring.js'

const MAX_PLAYERS = 10
const AVATARS = ['🎤', '🃏', '🔥', '🎭', '🧨', '🦴', '👹', '🍺', '🐍', '💀']

/** @type {Map<string, object>} */
const games = new Map()

export function createGame(hostName) {
  const code = generateRoomCode((c) => games.has(c))
  const hostToken = generateToken()

  const game = {
    code,
    hostName: hostName?.trim() || 'Alex',
    hostToken,
    hostSocketId: null,
    status: 'setup', // setup | playing | finished
    players: new Map(), // id -> { id, name, avatar, score, connected, socketId, token }
    stories: [], // { id, text, authorPlayerId }
    currentRoundIndex: -1,
    roundPhase: null, // 'mystery' | 'story' | 'revealed'
    doublePoints: false,
    locks: new Map(), // playerId -> { guessedPlayerId, drawingDataUrl }
    lastRoundResults: null,
    createdAt: Date.now()
  }

  games.set(code, game)
  return game
}

export function getGame(code) {
  if (!code) return undefined
  return games.get(code.toUpperCase())
}

export function deleteGame(code) {
  games.delete(code)
}

export function addPlayer(game, name, avatar) {
  if (game.players.size >= MAX_PLAYERS) {
    throw new Error('This game is full (10 players max).')
  }
  const trimmed = (name || '').trim()
  if (!trimmed) throw new Error('Enter a name to join.')
  const taken = [...game.players.values()].some(
    (p) => p.name.toLowerCase() === trimmed.toLowerCase()
  )
  if (taken) throw new Error('Someone already joined with that name.')

  const id = nanoid(8)
  const token = generateToken()
  const usedAvatars = new Set([...game.players.values()].map((p) => p.avatar))
  const avatarChoice =
    avatar && !usedAvatars.has(avatar)
      ? avatar
      : AVATARS.find((a) => !usedAvatars.has(a)) || AVATARS[game.players.size % AVATARS.length]

  const player = {
    id,
    name: trimmed,
    avatar: avatarChoice,
    score: 0,
    connected: true,
    socketId: null,
    token
  }
  game.players.set(id, player)
  return player
}

export function removePlayer(game, playerId) {
  game.players.delete(playerId)
  game.locks.delete(playerId)
  for (const story of game.stories) {
    if (story.authorPlayerId === playerId) story.authorPlayerId = null
  }
}

export function addStory(game, text, authorPlayerId) {
  const trimmed = (text || '').trim()
  if (!trimmed) throw new Error('Story text cannot be empty.')
  if (authorPlayerId && !game.players.has(authorPlayerId)) {
    throw new Error('Pick a valid author for the story.')
  }
  const story = { id: nanoid(8), text: trimmed, authorPlayerId: authorPlayerId || null }
  game.stories.push(story)
  return story
}

export function removeStory(game, storyId) {
  game.stories = game.stories.filter((s) => s.id !== storyId)
}

export function setStoryAuthor(game, storyId, authorPlayerId) {
  const story = game.stories.find((s) => s.id === storyId)
  if (!story) throw new Error('Story not found.')
  if (authorPlayerId && !game.players.has(authorPlayerId)) {
    throw new Error('Pick a valid author for the story.')
  }
  story.authorPlayerId = authorPlayerId || null
}

export function startGame(game) {
  if (game.stories.length === 0) throw new Error('Add at least one story before starting.')
  if (game.players.size < 2) throw new Error('Need at least 2 players to start.')
  if (game.stories.some((s) => !s.authorPlayerId)) {
    throw new Error('Every story needs an author assigned before you can start.')
  }
  game.status = 'playing'
  game.currentRoundIndex = 0
  game.roundPhase = 'mystery'
  game.doublePoints = false
  game.locks.clear()
  game.lastRoundResults = null
}

export function revealStory(game) {
  if (game.status !== 'playing') throw new Error('Game is not in progress.')
  game.roundPhase = 'story'
}

export function toggleDoublePoints(game) {
  const eligible = isDoublePointsEligible(game.currentRoundIndex, game.stories.length)
  if (!eligible) throw new Error('Double points only unlocks in the second half of the game.')
  if (game.roundPhase === 'revealed') throw new Error('Too late, this round is already revealed.')
  game.doublePoints = !game.doublePoints
  return game.doublePoints
}

export function lockAnswer(game, playerId, guessedPlayerId, drawingDataUrl) {
  if (game.roundPhase !== 'story') throw new Error('Not accepting answers right now.')
  const story = game.stories[game.currentRoundIndex]
  if (!story) throw new Error('No active story.')
  if (playerId === story.authorPlayerId) throw new Error('You wrote this one — no guessing yourself.')
  if (guessedPlayerId && !game.players.has(guessedPlayerId)) {
    throw new Error('Pick a valid player.')
  }
  game.locks.set(playerId, { guessedPlayerId: guessedPlayerId || null, drawingDataUrl: drawingDataUrl || null })
}

export function revealAnswers(game) {
  if (game.roundPhase !== 'story') throw new Error('Nothing to reveal yet.')
  const story = game.stories[game.currentRoundIndex]
  const players = [...game.players.values()]
  const result = scoreRound({ players, story, locks: game.locks, doublePoints: game.doublePoints })

  const author = game.players.get(result.authorPlayerId)
  if (author) author.score += result.authorPoints

  for (const r of result.results) {
    if (r.pointsAwarded > 0) {
      const p = game.players.get(r.playerId)
      if (p) p.score += r.pointsAwarded
    }
  }

  game.roundPhase = 'revealed'
  game.lastRoundResults = result
  return result
}

export function nextRound(game) {
  const isLast = game.currentRoundIndex >= game.stories.length - 1
  if (isLast) {
    game.status = 'finished'
    game.roundPhase = null
    return { finished: true }
  }
  game.currentRoundIndex += 1
  game.roundPhase = 'mystery'
  game.doublePoints = false
  game.locks.clear()
  game.lastRoundResults = null
  return { finished: false }
}

export function getFinalResults(game) {
  const leaderboard = [...game.players.values()]
    .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, score: p.score, connected: p.connected }))
    .sort((a, b) => b.score - a.score)
  const topScore = leaderboard[0]?.score ?? 0
  const winners = leaderboard.filter((p) => p.score === topScore && topScore > 0)
  return { leaderboard, winners }
}

/**
 * Build a state payload tailored to the viewer so players never see hidden
 * info (the true author, other players' guesses/drawings) before the reveal.
 */
export function serializeState(game, viewer) {
  const isHost = viewer?.type === 'host'
  const viewerPlayerId = viewer?.type === 'player' ? viewer.playerId : null

  const players = [...game.players.values()].map((p) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    score: p.score,
    connected: p.connected
  }))

  const currentStory = game.stories[game.currentRoundIndex] || null
  const revealed = game.roundPhase === 'revealed'
  const isEligibleDouble = isDoublePointsEligible(game.currentRoundIndex, game.stories.length)

  let storyPayload = null
  if (currentStory && (game.roundPhase === 'story' || revealed)) {
    storyPayload = { text: currentStory.text }
  }

  const isAuthorThisRound = Boolean(
    currentStory && viewerPlayerId && currentStory.authorPlayerId === viewerPlayerId
  )

  let currentStoryAuthorId = null
  if (currentStory && (revealed || isHost)) {
    currentStoryAuthorId = currentStory.authorPlayerId
  }

  const lockedPlayerIds = [...game.locks.keys()]

  const myLock =
    viewerPlayerId && game.locks.has(viewerPlayerId) ? game.locks.get(viewerPlayerId) : null

  return {
    code: game.code,
    hostName: game.hostName,
    status: game.status,
    players,
    totalStories: game.stories.length,
    currentRoundIndex: game.currentRoundIndex,
    roundNumber: game.currentRoundIndex + 1,
    roundPhase: game.roundPhase,
    doublePoints: game.doublePoints,
    isDoublePointsEligible: isEligibleDouble,
    currentStory: storyPayload,
    currentStoryAuthorId,
    lockedPlayerIds,
    myLock,
    roundResults: revealed ? game.lastRoundResults : null,
    finalResults: game.status === 'finished' ? getFinalResults(game) : null,
    isHostView: isHost,
    you: viewerPlayerId
      ? { id: viewerPlayerId, isHost: false, isAuthorThisRound }
      : isHost
        ? { id: null, isHost: true, isAuthorThisRound: false }
        : null,
    // setup-only data, harmless post-start too but mainly used pre-game
    stories: isHost
      ? game.stories.map((s) => ({ id: s.id, text: s.text, authorPlayerId: s.authorPlayerId }))
      : undefined
  }
}
