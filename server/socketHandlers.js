import {
  createGame,
  getGame,
  addPlayer,
  removePlayer,
  addStory,
  removeStory,
  setStoryAuthor,
  startGame,
  revealStory,
  toggleDoublePoints,
  lockAnswer,
  revealAnswers,
  nextRound,
  serializeState
} from './gameStore.js'

function broadcastState(io, game) {
  if (game.hostSocketId) {
    const hostSocket = io.sockets.sockets.get(game.hostSocketId)
    if (hostSocket) hostSocket.emit('game:state', serializeState(game, { type: 'host' }))
  }
  for (const player of game.players.values()) {
    if (!player.socketId) continue
    const socket = io.sockets.sockets.get(player.socketId)
    if (!socket) continue
    socket.emit('game:state', serializeState(game, { type: 'player', playerId: player.id }))
  }
}

function requireHost(game, hostToken) {
  if (!game || game.hostToken !== hostToken) {
    throw new Error('Not authorized as host for this game.')
  }
}

function requirePlayer(game, playerId, playerToken) {
  const player = game?.players.get(playerId)
  if (!player || player.token !== playerToken) {
    throw new Error('Not authorized as this player.')
  }
  return player
}

function ok(cb, data) {
  if (typeof cb === 'function') cb({ ok: true, ...data })
}

function fail(cb, err) {
  if (typeof cb === 'function') cb({ ok: false, error: err.message || String(err) })
}

export function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    // Track what this socket is, for clean disconnect handling.
    socket.data.role = null // { type: 'host'|'player', code, playerId? }

    socket.on('host:create', ({ hostName } = {}, cb) => {
      try {
        const game = createGame(hostName)
        game.hostSocketId = socket.id
        socket.data.role = { type: 'host', code: game.code }
        ok(cb, { code: game.code, hostToken: game.hostToken, state: serializeState(game, { type: 'host' }) })
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:resume', ({ code, hostToken } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        game.hostSocketId = socket.id
        socket.data.role = { type: 'host', code: game.code }
        ok(cb, { state: serializeState(game, { type: 'host' }) })
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('player:join', ({ code, name, avatar } = {}, cb) => {
      try {
        const game = getGame(code)
        if (!game) throw new Error('No game found with that code.')
        if (game.status !== 'setup') throw new Error('This game has already started.')
        const player = addPlayer(game, name, avatar)
        player.socketId = socket.id
        player.connected = true
        socket.data.role = { type: 'player', code: game.code, playerId: player.id }
        ok(cb, {
          playerId: player.id,
          playerToken: player.token,
          state: serializeState(game, { type: 'player', playerId: player.id })
        })
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('player:resume', ({ code, playerId, playerToken } = {}, cb) => {
      try {
        const game = getGame(code)
        const player = requirePlayer(game, playerId, playerToken)
        player.socketId = socket.id
        player.connected = true
        socket.data.role = { type: 'player', code: game.code, playerId: player.id }
        ok(cb, { state: serializeState(game, { type: 'player', playerId: player.id }) })
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:addStory', ({ code, hostToken, text, authorPlayerId } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        addStory(game, text, authorPlayerId)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:removeStory', ({ code, hostToken, storyId } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        removeStory(game, storyId)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:setStoryAuthor', ({ code, hostToken, storyId, authorPlayerId } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        setStoryAuthor(game, storyId, authorPlayerId)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:removePlayer', ({ code, hostToken, playerId } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        removePlayer(game, playerId)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:startGame', ({ code, hostToken } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        startGame(game)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:revealStory', ({ code, hostToken } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        revealStory(game)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:toggleDoublePoints', ({ code, hostToken } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        const active = toggleDoublePoints(game)
        ok(cb, { active })
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('player:lockAnswer', ({ code, playerId, playerToken, guessedPlayerId, drawingDataUrl } = {}, cb) => {
      try {
        const game = getGame(code)
        requirePlayer(game, playerId, playerToken)
        lockAnswer(game, playerId, guessedPlayerId, drawingDataUrl)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:revealAnswers', ({ code, hostToken } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        revealAnswers(game)
        ok(cb, {})
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('host:nextRound', ({ code, hostToken } = {}, cb) => {
      try {
        const game = getGame(code)
        requireHost(game, hostToken)
        const result = nextRound(game)
        ok(cb, result)
        broadcastState(io, game)
      } catch (err) {
        fail(cb, err)
      }
    })

    socket.on('disconnect', () => {
      const role = socket.data.role
      if (!role) return
      const game = getGame(role.code)
      if (!game) return

      if (role.type === 'host' && game.hostSocketId === socket.id) {
        game.hostSocketId = null
      } else if (role.type === 'player') {
        const player = game.players.get(role.playerId)
        if (player && player.socketId === socket.id) {
          player.connected = false
          player.socketId = null
          broadcastState(io, game)
        }
      }
    })
  })
}
