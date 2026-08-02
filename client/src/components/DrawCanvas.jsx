import { useEffect, useRef, useState } from 'react'

const WIDTH = 640
const HEIGHT = 400

export default function DrawCanvas({ onChange, disabled }) {
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const lastPoint = useRef(null)
  const [hasInk, setHasInk] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#141118'
  }, [])

  function getPos(e) {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = WIDTH / rect.width
    const scaleY = HEIGHT / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    }
  }

  function handleDown(e) {
    if (disabled) return
    e.preventDefault()
    drawingRef.current = true
    lastPoint.current = getPos(e)
  }

  function handleMove(e) {
    if (disabled || !drawingRef.current) return
    e.preventDefault()
    const ctx = canvasRef.current.getContext('2d')
    const point = getPos(e)
    ctx.beginPath()
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y)
    ctx.lineTo(point.x, point.y)
    ctx.stroke()
    lastPoint.current = point
    setHasInk(true)
  }

  function handleUp() {
    if (!drawingRef.current) return
    drawingRef.current = false
    if (onChange) onChange(canvasRef.current.toDataURL('image/png'))
  }

  function handleClear() {
    if (disabled) return
    const ctx = canvasRef.current.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    setHasInk(false)
    if (onChange) onChange(null)
  }

  return (
    <div style={{ width: '100%' }}>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        style={{
          width: '100%',
          aspectRatio: `${WIDTH} / ${HEIGHT}`,
          borderRadius: '12px',
          touchAction: 'none',
          cursor: disabled ? 'not-allowed' : 'crosshair',
          border: '1px solid var(--border)',
          opacity: disabled ? 0.6 : 1
        }}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerLeave={handleUp}
      />
      <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn ghost" disabled={disabled || !hasInk} onClick={handleClear}>
          Clear board
        </button>
      </div>
    </div>
  )
}
