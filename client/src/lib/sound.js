// Small synthesized sound effects via the Web Audio API — no external audio
// files needed, and nothing lifted from the real show's actual sound design.
let ctx = null

function getCtx() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!ctx) ctx = new AudioContextClass()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone(audioCtx, { freq, type, start, duration, gain }) {
  const osc = audioCtx.createOscillator()
  const g = audioCtx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(g).connect(audioCtx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

export function playDoublePointsStinger() {
  const audioCtx = getCtx()
  if (!audioCtx) return
  const now = audioCtx.currentTime

  // low horn hit
  tone(audioCtx, { freq: 110, type: 'sawtooth', start: now, duration: 0.35, gain: 0.22 })

  // rising power-up sweep
  const sweep = audioCtx.createOscillator()
  const sweepGain = audioCtx.createGain()
  sweep.type = 'square'
  sweep.frequency.setValueAtTime(220, now + 0.05)
  sweep.frequency.exponentialRampToValueAtTime(880, now + 0.38)
  sweepGain.gain.setValueAtTime(0.0001, now + 0.05)
  sweepGain.gain.exponentialRampToValueAtTime(0.18, now + 0.12)
  sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4)
  sweep.connect(sweepGain).connect(audioCtx.destination)
  sweep.start(now + 0.05)
  sweep.stop(now + 0.42)

  // two bright stabs
  tone(audioCtx, { freq: 660, type: 'square', start: now + 0.42, duration: 0.12, gain: 0.18 })
  tone(audioCtx, { freq: 880, type: 'square', start: now + 0.58, duration: 0.24, gain: 0.2 })
}
