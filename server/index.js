import express from 'express'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerSocketHandlers } from './socketHandlers.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 4000
const clientDist = path.join(__dirname, '..', 'client', 'dist')

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer)

registerSocketHandlers(io)

app.get('/healthz', (req, res) => res.json({ ok: true }))

// In production, the client is pre-built into client/dist and served here.
app.use(express.static(clientDist))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/socket.io') || req.path.startsWith('/healthz')) return next()
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) next()
  })
})

httpServer.listen(PORT, () => {
  console.log(`Story Warz server listening on http://localhost:${PORT}`)
})
