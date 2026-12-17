/** Hand-drawn style village landscape used above the site footer. */
export default function Village({ className = '' }) {
  return (
    <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="vhill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CFE6C4" />
          <stop offset="1" stopColor="#B5D8A5" />
        </linearGradient>
        <linearGradient id="vhill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8CC37A" />
          <stop offset="1" stopColor="#6BAE5A" />
        </linearGradient>
        <radialGradient id="vsun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE9A8" />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="1010" cy="120" r="90" fill="url(#vsun)" />
      <circle cx="1010" cy="120" r="34" fill="#FBD98A" opacity=".75" />
      <path d="M0 150 C180 95 320 120 470 110 S760 70 920 105 1250 90 1440 120 V260 H0Z" fill="url(#vhill1)" />
      <path d="M0 185 C200 150 360 170 560 160 S900 140 1100 165 1330 150 1440 160 V260 H0Z" fill="url(#vhill2)" />
      {/* paddy rows */}
      <g stroke="#5E9E4C" strokeWidth="2" opacity=".55">
        {Array.from({ length: 26 }).map((_, i) => (
          <path key={i} d={`M${i * 60 - 40} 260 Q ${i * 60 + 10} 215 ${i * 60 + 70} 200`} fill="none" />
        ))}
      </g>
      {/* hut */}
      <g transform="translate(150 120)">
        <rect x="10" y="30" width="70" height="40" fill="#D9B98A" />
        <rect x="38" y="46" width="14" height="24" fill="#8A6236" />
        <path d="M0 34 L45 4 L90 34Z" fill="#8A6236" />
        <path d="M4 34 L45 8 L86 34" fill="none" stroke="#6E4A24" strokeWidth="3" />
      </g>
      <g transform="translate(260 132) scale(.7)">
        <rect x="10" y="30" width="70" height="40" fill="#E2C79C" />
        <path d="M0 34 L45 4 L90 34Z" fill="#9A7040" />
      </g>
      {/* trees */}
      {[
        [90, 118, 1],
        [360, 110, 1.2],
        [640, 100, 0.9],
        [1180, 108, 1.1],
        [1320, 118, 0.9],
        [1390, 112, 1.3],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x="-3" y="10" width="6" height="42" fill="#6E4A24" />
          <circle cx="0" cy="4" r="20" fill="#3F8F3A" />
          <circle cx="-14" cy="14" r="14" fill="#4FA24A" />
          <circle cx="14" cy="14" r="14" fill="#358034" />
        </g>
      ))}
      {/* palms */}
      {[
        [520, 90],
        [1250, 84],
      ].map(([x, y], i) => (
        <g key={`p${i}`} transform={`translate(${x} ${y})`} stroke="#2F6F2E" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M0 80 Q4 40 0 0" stroke="#7A5A2E" strokeWidth="5" />
          <path d="M0 0 Q-24 -6 -38 10 M0 0 Q24 -6 38 10 M0 0 Q-14 -20 -30 -18 M0 0 Q14 -20 30 -18 M0 0 Q0 -18 4 -30" />
        </g>
      ))}
    </svg>
  )
}
