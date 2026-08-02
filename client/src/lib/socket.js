import { io } from 'socket.io-client'

let socket = null

export function getSocket() {
  if (!socket) {
    socket = io({ autoConnect: true, transports: ['websocket', 'polling'] })
  }
  return socket
}

export function emitAck(event, payload = {}) {
  const s = getSocket()
  return new Promise((resolve, reject) => {
    s.emit(event, payload, (res) => {
      if (res?.ok) resolve(res)
      else reject(new Error(res?.error || 'Something went wrong.'))
    })
  })
}
