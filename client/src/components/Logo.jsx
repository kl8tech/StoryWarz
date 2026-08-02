// Original wordmark for this fan-made companion app — not a reproduction of any
// official Story Warz / GaS Digital artwork. See the About page for attribution.
export default function Logo({ size = 1 }) {
  const width = 260 * size
  return (
    <svg
      width={width}
      style={{ maxWidth: '100%', height: 'auto' }}
      viewBox="0 0 520 190"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Story Warz"
    >
      <defs>
        <filter id="sw-rough" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.06" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id="sw-horn" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffcf4d" />
          <stop offset="100%" stopColor="#ff8a1a" />
        </linearGradient>
      </defs>

      {/* devil-horn accent, echoing the mystery icon */}
      <path d="M 250 46 C 232 30, 234 10, 250 2 C 244 16, 248 30, 262 42 Z" fill="url(#sw-horn)" stroke="#7a1a10" strokeWidth="2" />
      <path d="M 270 46 C 288 30, 286 10, 270 2 C 276 16, 272 30, 258 42 Z" fill="url(#sw-horn)" stroke="#7a1a10" strokeWidth="2" />

      <g filter="url(#sw-rough)">
        <text
          x="260"
          y="98"
          textAnchor="middle"
          fontFamily="Impact, 'Arial Black', 'Segoe UI', sans-serif"
          fontSize="76"
          fill="#ff2d55"
          stroke="#3a0a15"
          strokeWidth="3"
          paintOrder="stroke"
          letterSpacing="2"
        >
          STORY
        </text>
        <text
          x="260"
          y="166"
          textAnchor="middle"
          fontFamily="Impact, 'Arial Black', 'Segoe UI', sans-serif"
          fontSize="76"
          fill="#f4eef8"
          stroke="#241c2c"
          strokeWidth="3"
          paintOrder="stroke"
          letterSpacing="4"
        >
          WARZ
        </text>
      </g>
    </svg>
  )
}
