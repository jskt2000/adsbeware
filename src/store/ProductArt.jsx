// Product visuals.
// 1) If a photo exists at public/products/<product-id>.jpg it is shown.
//    (e.g. public/products/pulse-headphones.jpg)
// 2) Otherwise an original, generic SVG illustration is drawn (no external assets).
import { useState } from 'react';

const failed = new Set(); // remember missing photos so we don't re-request them on every render

export default function ProductArt({ product, size = 'md' }) {
  const c = product.color;
  const [noPhoto, setNoPhoto] = useState(failed.has(product.id));
  if (!noPhoto) {
    return (
      <div className={`art art-${size} art-photo`}>
        <img
          src={`${import.meta.env.BASE_URL}products/${product.id}.jpg`}
          alt={product.name}
          loading="lazy"
          onError={() => {
            failed.add(product.id);
            setNoPhoto(true);
          }}
        />
      </div>
    );
  }
  return (
    <div className={`art art-${size}`} style={{ '--accent': c }}>
      <svg viewBox="0 0 240 180" role="img" aria-label={`Illustration of ${product.name}`}>
        <rect width="240" height="180" rx="14" fill="#eef2f8" />
        <ellipse cx="120" cy="156" rx="78" ry="8" fill="#dbe3ef" />
        {ART[product.art]?.(c)}
      </svg>
    </div>
  );
}

const ART = {
  laptop: (c) => (
    <g>
      <rect x="54" y="38" width="132" height="86" rx="7" fill="#1e293b" />
      <rect x="61" y="45" width="118" height="72" rx="3" fill={c} opacity="0.9" />
      <path d="M61 95 L105 66 L130 84 L179 52 V117 H61Z" fill="#fff" opacity="0.18" />
      <path d="M40 126 H200 L192 140 H48Z" fill="#94a3b8" />
      <rect x="104" y="128" width="32" height="4" rx="2" fill="#64748b" />
    </g>
  ),
  headphones: (c) => (
    <g>
      <path d="M70 108 V92 a50 50 0 0 1 100 0 V108" fill="none" stroke="#1e293b" strokeWidth="11" strokeLinecap="round" />
      <rect x="52" y="96" width="34" height="50" rx="14" fill="#1e293b" />
      <rect x="154" y="96" width="34" height="50" rx="14" fill="#1e293b" />
      <rect x="60" y="104" width="18" height="34" rx="8" fill={c} />
      <rect x="162" y="104" width="18" height="34" rx="8" fill={c} />
    </g>
  ),
  keyboard: (c) => (
    <g>
      <rect x="34" y="70" width="172" height="66" rx="9" fill="#1e293b" />
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 11 }).map((__, k) => (
          <rect key={`${r}-${k}`} x={42 + k * 14.6} y={77 + r * 13.5} width="11" height="10" rx="2" fill={r === 0 && k === 0 ? c : '#e2e8f0'} />
        )),
      )}
      <rect x="78" y="120" width="84" height="9" rx="2" fill={c} opacity="0.85" />
    </g>
  ),
  mouse: (c) => (
    <g>
      <path d="M120 40 c-32 0 -44 26 -44 56 c0 30 16 52 44 52 s44 -22 44 -52 c0 -30 -12 -56 -44 -56z" fill="#1e293b" />
      <path d="M120 40 V86" stroke="#475569" strokeWidth="3" />
      <rect x="115" y="56" width="10" height="20" rx="5" fill={c} />
      <path d="M88 120 c8 16 20 22 32 22 s24 -6 32 -22" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  monitor: (c) => (
    <g>
      <rect x="36" y="30" width="168" height="100" rx="7" fill="#1e293b" />
      <rect x="43" y="37" width="154" height="84" rx="3" fill={c} opacity="0.9" />
      <circle cx="160" cy="62" r="13" fill="#fff" opacity="0.25" />
      <path d="M43 121 L95 78 L128 104 L157 84 L197 116 V121Z" fill="#fff" opacity="0.22" />
      <rect x="112" y="130" width="16" height="16" fill="#475569" />
      <rect x="86" y="145" width="68" height="7" rx="3" fill="#475569" />
    </g>
  ),
  hub: (c) => (
    <g>
      <rect x="44" y="76" width="152" height="40" rx="12" fill="#94a3b8" />
      <rect x="44" y="76" width="152" height="40" rx="12" fill="none" stroke="#64748b" strokeWidth="2" />
      {[64, 88, 112, 136].map((x) => (
        <rect key={x} x={x} y="90" width="16" height="10" rx="2" fill="#1e293b" />
      ))}
      <rect x="160" y="91" width="22" height="8" rx="4" fill="#1e293b" />
      <path d="M44 96 H22 Q14 96 14 106 V140" fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
      <circle cx="186" cy="84" r="3" fill={c} />
    </g>
  ),
  charger: (c) => (
    <g>
      <rect x="84" y="46" width="72" height="92" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
      <rect x="104" y="30" width="8" height="18" rx="2" fill="#94a3b8" />
      <rect x="128" y="30" width="8" height="18" rx="2" fill="#94a3b8" />
      <rect x="108" y="104" width="24" height="7" rx="3.5" fill="#1e293b" />
      <rect x="108" y="118" width="24" height="7" rx="3.5" fill="#1e293b" />
      <path d="M123 64 L110 86 H121 L116 100 L131 78 H120Z" fill={c} />
    </g>
  ),
  webcam: (c) => (
    <g>
      <rect x="62" y="52" width="116" height="50" rx="25" fill="#1e293b" />
      <circle cx="120" cy="77" r="18" fill="#334155" />
      <circle cx="120" cy="77" r="11" fill={c} />
      <circle cx="116" cy="73" r="3.5" fill="#fff" opacity="0.7" />
      <circle cx="160" cy="77" r="3" fill="#22c55e" />
      <path d="M108 102 L100 132 H140 L132 102Z" fill="#475569" />
      <rect x="88" y="130" width="64" height="8" rx="4" fill="#334155" />
    </g>
  ),
};
