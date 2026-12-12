import { useId } from "react";

/**
 * The academy's official seal, drawn as SVG so it stays sharp in print and PDF.
 * A scalloped gold rosette with the academy name set around the rim.
 */
export function CertificateSeal({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const gold = `seal-gold-${id}`;
  const goldDeep = `seal-gold-deep-${id}`;
  const rim = `seal-rim-${id}`;

  // 40-point scalloped edge.
  const points = Array.from({ length: 80 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 80 - Math.PI / 2;
    const radius = index % 2 === 0 ? 100 : 93;
    return `${(110 + radius * Math.cos(angle)).toFixed(2)},${(110 + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 220 220" className={className} role="img" aria-label="Official seal of Shia Quran Learning Center">
      <defs>
        <radialGradient id={gold} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#f6e3a8" />
          <stop offset="45%" stopColor="#d4a94f" />
          <stop offset="100%" stopColor="#9c7424" />
        </radialGradient>
        <linearGradient id={goldDeep} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b88a33" />
          <stop offset="100%" stopColor="#7d5a17" />
        </linearGradient>
        <path id={rim} d="M110,110 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
      </defs>

      <polygon points={points} fill={`url(#${gold})`} stroke={`url(#${goldDeep})`} strokeWidth="1.5" />
      <circle cx="110" cy="110" r="86" fill="none" stroke="#7d5a17" strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="110" cy="110" r="82" fill="none" stroke="#fff6d8" strokeOpacity="0.6" strokeWidth="0.8" />
      <circle cx="110" cy="110" r="56" fill="none" stroke="#7d5a17" strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="110" cy="110" r="52" fill="#053f49" />

      {/* Rim text runs once around the full circle; textLength spreads it evenly. */}
      <text fill="#5e430f" fontSize="11.5" fontWeight="700" fontFamily="inherit">
        <textPath href={`#${rim}`} startOffset="0" textLength="432" lengthAdjust="spacing">
          SHIA QURAN LEARNING CENTER ✦ OFFICIAL SEAL ✦
        </textPath>
      </text>

      {/* Eight-pointed star (two overlapping squares), a classic Islamic geometric motif. */}
      <g transform="translate(110 110)" fill="none" stroke="#e7c873" strokeWidth="1.6">
        <rect x="-30" y="-30" width="60" height="60" />
        <rect x="-30" y="-30" width="60" height="60" transform="rotate(45)" />
      </g>
      <circle cx="110" cy="110" r="21" fill="#053f49" stroke="#e7c873" strokeWidth="1" />
      <text x="110" y="115" textAnchor="middle" fill="#f3dc95" fontSize="14" fontWeight="800" letterSpacing="1.5" fontFamily="inherit">
        SQLC
      </text>
    </svg>
  );
}
