export function saveHostSession(code, hostToken) {
  localStorage.setItem(`sw:host:${code}`, JSON.stringify({ hostToken }))
}

export function loadHostSession(code) {
  try {
    return JSON.parse(localStorage.getItem(`sw:host:${code}`))
  } catch {
    return null
  }
}

export function savePlayerSession(code, playerId, playerToken) {
  localStorage.setItem(`sw:player:${code}`, JSON.stringify({ playerId, playerToken }))
}

export function loadPlayerSession(code) {
  try {
    return JSON.parse(localStorage.getItem(`sw:player:${code}`))
  } catch {
    return null
  }
}
