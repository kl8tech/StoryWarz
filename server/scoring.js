// Pure scoring functions for a single round.
// Rules: +2 to each non-author player who correctly guesses the author.
//        +1 to the author for every non-author player who locked in a wrong guess.
//        Both multiplied by 2 when doublePoints is active.

export function isDoublePointsEligible(roundIndex, totalRounds) {
  if (totalRounds <= 0) return false
  return roundIndex + 1 >= Math.ceil(totalRounds / 2)
}

/**
 * @param {object[]} players - all players in the game
 * @param {{ authorPlayerId: string }} story - the story being scored
 * @param {Map<string, { guessedPlayerId: string, drawingDataUrl?: string }>} locks - playerId -> locked answer
 * @param {boolean} doublePoints
 */
export function scoreRound({ players, story, locks, doublePoints }) {
  const multiplier = doublePoints ? 2 : 1
  const results = []
  let fooledCount = 0

  for (const player of players) {
    if (player.id === story.authorPlayerId) continue

    const lock = locks.get(player.id)
    if (!lock) {
      results.push({
        playerId: player.id,
        guessedPlayerId: null,
        drawingDataUrl: null,
        participated: false,
        correct: false,
        pointsAwarded: 0
      })
      continue
    }

    const correct = lock.guessedPlayerId === story.authorPlayerId
    const pointsAwarded = correct ? 2 * multiplier : 0
    if (!correct) fooledCount++

    results.push({
      playerId: player.id,
      guessedPlayerId: lock.guessedPlayerId,
      drawingDataUrl: lock.drawingDataUrl || null,
      participated: true,
      correct,
      pointsAwarded
    })
  }

  const authorPoints = fooledCount * 1 * multiplier

  return {
    authorPlayerId: story.authorPlayerId,
    authorPoints,
    fooledCount,
    multiplier,
    results
  }
}
