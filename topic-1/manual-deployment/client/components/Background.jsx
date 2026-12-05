'use client';
function Palm({ className }) {
  const fronds = [-165, -125, -85, -45, -5, 35, 75];
  return (
    <svg className={`palm ${className}`} viewBox="0 0 240 420" fill="currentColor" aria-hidden="true">
      <path d="M112 420 C118 320 104 230 126 128 L136 130 C118 232 130 322 138 420Z" />
      <g className="fronds">
        {fronds.map((a) => (
          <path key={a} d="M130 126 C168 78 214 90 232 128 C196 106 160 112 130 132Z" transform={`rotate(${a} 130 126)`} />
        ))}
      </g>
    </svg>
  );
}

export default function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-sky" />
      <div className="bg-sun"><i /><i /><i /><i /><i /></div>
      <div className="bg-stars" />
      <div className="bg-floor" />
      <Palm className="palm-l" />
      <Palm className="palm-r" />
      <div className="bg-vignette" />
      <div className="bg-grain" />
    </div>
  );
}
