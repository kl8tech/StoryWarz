import { useEffect, useState } from 'react'
import { playDoublePointsStinger } from '../lib/sound.js'

// Fires a full-screen flash + stinger the instant `active` flips from
// false -> true. Mount this once per screen (host and player views).
export default function DoublePointsFlash({ active }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!active) return
    setVisible(true)
    playDoublePointsStinger()
    const t = setTimeout(() => setVisible(false), 2200)
    return () => clearTimeout(t)
  }, [active])

  if (!visible) return null

  return (
    <div className="dp-flash-overlay" aria-hidden="true">
      <div className="dp-flash-content">
        <div className="dp-flash-icon">😈</div>
        <div className="dp-flash-text">
          DOUBLE
          <br />
          POINTS
        </div>
      </div>
    </div>
  )
}
