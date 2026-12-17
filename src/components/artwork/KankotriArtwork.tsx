import React from 'react';
import type { ArtworkKey } from '../../types';

interface KankotriArtworkProps {
  artworkKey: ArtworkKey;
  color?: string;
  accentColor?: string;
  className?: string;
}

export const KankotriArtwork: React.FC<KankotriArtworkProps> = ({
  artworkKey,
  color = '#862C43',
  accentColor = '#D1A65A',
  className = 'w-full h-full',
}) => {
  switch (artworkKey) {
    case 'ganesh-traditional':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Halo mandala */}
          <circle cx="60" cy="48" r="32" stroke={accentColor} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
          <circle cx="60" cy="48" r="25" stroke={color} strokeWidth="1" opacity="0.25" />
          {/* Crown / Mukut */}
          <path d="M46 31 L60 12 L74 31 Z" fill={accentColor} opacity="0.9" />
          <path d="M51 31 L60 18 L69 31 Z" fill={color} />
          <circle cx="60" cy="11" r="2.5" fill={color} />
          {/* Ears */}
          <path d="M40 36 C25 32, 22 50, 35 58 C40 60, 44 55, 44 48 Z" fill={color} opacity="0.16" stroke={color} strokeWidth="1.8" />
          <path d="M80 36 C95 32, 98 50, 85 58 C80 60, 76 55, 76 48 Z" fill={color} opacity="0.16" stroke={color} strokeWidth="1.8" />
          {/* Head & Trunk */}
          <ellipse cx="60" cy="47" rx="17" ry="15" fill="#FDF8F0" stroke={color} strokeWidth="2" />
          <path
            d="M57 50 C57 62, 54 70, 65 73 C71 74.5, 75 70, 73 65 C71 62, 67 64, 67 67"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Tilak */}
          <path d="M57 38 C57 42, 63 42, 63 38" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="60" cy="39" r="1.5" fill={accentColor} />
          {/* Eyes */}
          <path d="M49 45 Q52 43 55 45" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M65 45 Q68 43 71 45" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          {/* Seated Body & Lotus Base */}
          <path d="M42 78 C42 64, 78 64, 78 78 L83 92 C72 96, 48 96, 37 92 Z" fill={color} opacity="0.14" stroke={color} strokeWidth="1.8" />
          <path d="M26 98 Q43 91 60 98 Q77 91 94 98 Q77 107 60 103 Q43 107 26 98 Z" fill={accentColor} opacity="0.35" stroke={accentColor} strokeWidth="1.5" />
          <path d="M35 104 Q60 110 85 104" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'ganesh-minimal':
      return (
        <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M50 18 C54 18, 56 23, 50 26 C44 23, 46 18, 50 18 Z"
            fill={accentColor}
          />
          <path
            d="M36 32 C42 26, 58 26, 64 32 C68 38, 64 46, 55 48 C48 50, 44 58, 48 66 C52 74, 65 76, 70 68"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path d="M32 38 C22 38, 22 54, 34 56" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M68 38 C78 38, 78 54, 66 56" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M34 78 Q50 86 66 78" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'border-mandala':
      return (
        <svg viewBox="0 0 400 560" className={className} preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="10" width="380" height="540" stroke={color} strokeWidth="2" />
          <rect x="18" y="18" width="364" height="524" stroke={accentColor} strokeWidth="1.2" strokeDasharray="6 3" />
          {/* Corner ornaments */}
          {[
            [18, 18, 1, 1],
            [382, 18, -1, 1],
            [18, 542, 1, -1],
            [382, 542, -1, -1],
          ].map(([cx, cy, sx, sy], i) => (
            <g key={i} transform={`translate(${cx}, ${cy}) scale(${sx}, ${sy})`}>
              <path d="M0 0 L38 0 C22 6, 6 22, 0 38 Z" fill={accentColor} opacity="0.25" />
              <path d="M0 0 C18 0, 28 10, 32 22 C20 22, 10 32, 0 32" stroke={color} strokeWidth="1.6" fill="none" />
              <circle cx="10" cy="10" r="2.5" fill={color} />
            </g>
          ))}
        </svg>
      );

    case 'border-arch':
      return (
        <svg viewBox="0 0 400 560" className={className} preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M20 540 L20 120 C20 75, 85 75, 115 48 C150 20, 175 18, 200 12 C225 18, 250 20, 285 48 C315 75, 380 75, 380 120 L380 540 Z"
            stroke={accentColor}
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d="M28 532 L28 125 C28 84, 90 84, 119 58 C152 30, 177 28, 200 22 C223 28, 248 30, 281 58 C310 84, 372 84, 372 125 L372 532 Z"
            stroke={color}
            strokeWidth="1.2"
            strokeDasharray="4 3"
            fill="none"
          />
          <circle cx="200" cy="14" r="4" fill={color} />
        </svg>
      );

    case 'floral-toran':
      return (
        <svg viewBox="0 0 320 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 10 Q80 42 160 14 Q240 42 312 10" stroke={color} strokeWidth="2" />
          {[32, 64, 96, 128, 160, 192, 224, 256, 288].map((x, idx) => {
            const y = idx === 4 ? 16 : idx % 2 === 0 ? 22 : 28;
            return (
              <g key={x}>
                <path d={`M${x} ${y} L${x - 7} ${y + 18} L${x} ${y + 24} L${x + 7} ${y + 18} Z`} fill={idx % 2 === 0 ? '#27845B' : accentColor} opacity="0.75" />
                <circle cx={x} cy={y} r="5.5" fill={idx % 2 === 0 ? accentColor : color} />
                <circle cx={x} cy={y} r="2" fill="#FFF7E6" />
              </g>
            );
          })}
        </svg>
      );

    case 'floral-corner':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 108 C14 66, 38 30, 106 14" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
          <path d="M22 86 C36 74, 42 54, 38 40 C26 48, 18 66, 22 86 Z" fill={color} opacity="0.22" stroke={color} strokeWidth="1.2" />
          <path d="M44 46 C62 46, 82 36, 94 24 C78 20, 56 28, 44 46 Z" fill={accentColor} opacity="0.3" stroke={accentColor} strokeWidth="1.2" />
          <circle cx="32" cy="34" r="10" fill={color} opacity="0.18" stroke={color} strokeWidth="1.5" />
          <circle cx="32" cy="34" r="4" fill={accentColor} />
          <circle cx="64" cy="24" r="6" fill={accentColor} opacity="0.4" />
          <circle cx="20" cy="64" r="5" fill={color} opacity="0.35" />
        </svg>
      );

    case 'kalash-motif':
      return (
        <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Mango leaves */}
          <path d="M50 38 C38 22, 24 22, 20 32 C30 34, 40 38, 50 38 Z" fill="#27845B" opacity="0.75" />
          <path d="M50 38 C62 22, 76 22, 80 32 C70 34, 60 38, 50 38 Z" fill="#27845B" opacity="0.75" />
          <path d="M50 34 C44 18, 56 18, 50 34 Z" fill="#27845B" opacity="0.85" />
          {/* Coconut */}
          <ellipse cx="50" cy="33" rx="9" ry="11" fill="#8B5A2B" />
          {/* Kalash pot */}
          <path d="M38 42 L62 42 L58 48 C70 54, 72 74, 58 84 L42 84 C28 74, 30 54, 42 48 Z" fill={accentColor} opacity="0.28" stroke={color} strokeWidth="2" />
          <path d="M37 64 H63" stroke={color} strokeWidth="1.5" />
          {/* Swastik dot */}
          <circle cx="50" cy="56" r="2.5" fill={color} />
          <rect x="40" y="84" width="20" height="4" rx="2" fill={color} />
        </svg>
      );

    case 'mandap-illustration':
      return (
        <svg viewBox="0 0 160 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Dome & Pillars */}
          <path d="M22 42 Q80 12 138 42 Z" fill={color} opacity="0.16" stroke={color} strokeWidth="2" />
          <path d="M80 8 L80 18" stroke={accentColor} strokeWidth="2" />
          <circle cx="80" cy="7" r="2.5" fill={accentColor} />
          {/* Toran drape */}
          <path d="M30 42 Q55 56 80 42 Q105 56 130 42" stroke={accentColor} strokeWidth="2" fill="none" />
          {/* Pillars */}
          <rect x="30" y="42" width="7" height="62" rx="1" fill={accentColor} opacity="0.35" stroke={color} strokeWidth="1.5" />
          <rect x="123" y="42" width="7" height="62" rx="1" fill={accentColor} opacity="0.35" stroke={color} strokeWidth="1.5" />
          {/* Havan Kund */}
          <path d="M66 96 L94 96 L88 104 L72 104 Z" fill={color} opacity="0.4" stroke={color} strokeWidth="1.5" />
          <path d="M80 80 C76 87, 77 94, 80 94 C83 94, 84 87, 80 80 Z" fill="#D49A36" />
          {/* Base */}
          <line x1="18" y1="104" x2="142" y2="104" stroke={color} strokeWidth="2" />
        </svg>
      );

    case 'swastik-om':
      return (
        <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="38" stroke={accentColor} strokeWidth="1.8" strokeDasharray="4 3" />
          <circle cx="50" cy="50" r="32" stroke={color} strokeWidth="1.4" />
          <path d="M50 28 V72 M28 50 H72" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M50 28 H66 M72 50 V66 M50 72 H34 M28 50 V34" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="40" r="2.2" fill={accentColor} />
          <circle cx="60" cy="40" r="2.2" fill={accentColor} />
          <circle cx="40" cy="60" r="2.2" fill={accentColor} />
          <circle cx="60" cy="60" r="2.2" fill={accentColor} />
        </svg>
      );

    case 'divider-ornate':
      return (
        <svg viewBox="0 0 280 30" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="12" y1="15" x2="112" y2="15" stroke={accentColor} strokeWidth="1.4" />
          <line x1="168" y1="15" x2="268" y2="15" stroke={accentColor} strokeWidth="1.4" />
          <path d="M120 15 L140 5 L160 15 L140 25 Z" fill={color} opacity="0.15" stroke={color} strokeWidth="1.5" />
          <circle cx="140" cy="15" r="3" fill={accentColor} />
          <circle cx="110" cy="15" r="2" fill={color} />
          <circle cx="170" cy="15" r="2" fill={color} />
        </svg>
      );

    case 'couple-silhouette':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="60" r="46" stroke={accentColor} strokeWidth="1.5" fill={accentColor} fillOpacity="0.08" />
          {/* Groom */}
          <circle cx="45" cy="40" r="8" fill={color} opacity="0.85" />
          <path d="M35 36 Q45 27 53 36 Z" fill={accentColor} />
          <path d="M33 92 L37 52 C37 49, 53 49, 53 52 L56 92 Z" fill={color} opacity="0.85" />
          {/* Bride */}
          <circle cx="75" cy="43" r="7.5" fill={color} opacity="0.85" />
          <path d="M66 52 L84 52 L92 92 L60 92 Z" fill={color} opacity="0.7" />
          <path d="M74 35 C82 37, 88 55, 90 80" stroke={accentColor} strokeWidth="2.5" fill="none" />
          {/* Varmala */}
          <path d="M51 55 Q60 66 69 55" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
};
