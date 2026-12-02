import React from 'react';
import { Color, PieceType } from '../../types/chess';

interface ChessPiece2DProps {
  type: PieceType;
  color: Color;
  isSelected?: boolean;
  isDragging?: boolean;
  className?: string;
}

const ChessPiece2DComponent: React.FC<ChessPiece2DProps> = ({
  type,
  color,
  isSelected = false,
  className = '',
}) => {
  const isWhite = color === 'w';
  const uid = React.useId().replace(/:/g, '');

  const bodyGradId = `${uid}-b`;
  const sphereGradId = `${uid}-s`;
  const trimGradId = `${uid}-t`;

  // Championship Staunton Luxury Palette
  const strokeMain = isWhite ? '#2a2118' : '#06080c';
  const innerRim = isWhite ? 'rgba(255, 255, 255, 0.72)' : 'rgba(226, 232, 240, 0.22)';
  const detailLine = isWhite ? '#8b6f47' : 'rgba(148, 163, 184, 0.55)';
  const feltColor = isWhite ? '#14532d' : '#7f1d1d';
  const accentFill = isWhite ? `url(#${trimGradId})` : `url(#${trimGradId})`;

  const renderPieceSvg = () => {
    switch (type) {
      /* ============================================================
       *  PAWN (Championship Staunton Pawn)
       * ============================================================ */
      case 'p':
        return (
          <g>
            {/* Soft Contact Shadow */}
            <ellipse cx="50" cy="90" rx="25" ry="4.2" fill="rgba(0,0,0,0.34)" />
            {/* Felt Base Rim */}
            <ellipse cx="50" cy="88.2" rx="22" ry="2.6" fill={feltColor} stroke={strokeMain} strokeWidth="1.2" />
            {/* Stepped Plinth Base */}
            <path
              d="M27.5 86 C27.5 81.5 34.5 79.5 50 79.5 C65.5 79.5 72.5 81.5 72.5 86 C72.5 88.2 64 89 50 89 C36 89 27.5 88.2 27.5 86 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Metallic Base Collar */}
            <path
              d="M32 79.5 C32 76 37 74.5 50 74.5 C63 74.5 68 76 68 79.5 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Flared Staunton Stem */}
            <path
              d="M36.5 74.5 C38.5 63.5 43 55 43.5 45 L56.5 45 C57 55 61.5 63.5 63.5 74.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Inner Specular Rim on Stem */}
            <path
              d="M40 72 C41.5 63 45 55 45.5 47"
              stroke={innerRim}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
            {/* Neck Astragal Collar */}
            <ellipse
              cx="50"
              cy="43.8"
              rx="11.2"
              ry="3"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
            />
            {/* 3D-Shaded Spherical Head */}
            <circle
              cx="50"
              cy="29.5"
              r="11.5"
              fill={`url(#${sphereGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
            />
            {/* Crisp Specular Crescent */}
            <path
              d="M43.2 25.5 A7.5 7.5 0 0 1 51.5 21"
              stroke={innerRim}
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );

      /* ============================================================
       *  ROOK (Championship Staunton Fortress)
       * ============================================================ */
      case 'r':
        return (
          <g>
            <ellipse cx="50" cy="90" rx="28" ry="4.2" fill="rgba(0,0,0,0.36)" />
            <ellipse cx="50" cy="88.2" rx="24.5" ry="2.6" fill={feltColor} stroke={strokeMain} strokeWidth="1.2" />
            {/* Plinth Base */}
            <path
              d="M24.5 86 C24.5 81.5 32 79.5 50 79.5 C68 79.5 75.5 81.5 75.5 86 C75.5 88.2 66 89 50 89 C34 89 24.5 88.2 24.5 86 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Metallic Base Molding */}
            <path
              d="M29.5 79.5 C29.5 76 35 74.5 50 74.5 C65 74.5 70.5 76 70.5 79.5 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Architectural Tapered Tower */}
            <path
              d="M34 74.5 L37.5 39 L62.5 39 L66 74.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Corbel Collar */}
            <path
              d="M31.5 39 L37.5 39 L62.5 39 L68.5 39 L66.5 34 L33.5 34 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Classic 3-Merlon Battlements */}
            <path
              d="M31 34 L31 18.5 L39 18.5 L39 24.5 L45.5 24.5 L45.5 18.5 L54.5 18.5 L54.5 24.5 L61 24.5 L61 18.5 L69 18.5 L69 34 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Masonry Detail & Specular Highlight */}
            <line x1="36.5" y1="67.5" x2="63.5" y2="67.5" stroke={detailLine} strokeWidth="1.3" strokeLinecap="round" />
            <line x1="38.5" y1="44" x2="61.5" y2="44" stroke={detailLine} strokeWidth="1.2" strokeLinecap="round" />
            <line x1="40.5" y1="65" x2="42" y2="46" stroke={innerRim} strokeWidth="1.9" strokeLinecap="round" />
          </g>
        );

      /* ============================================================
       *  KNIGHT (Championship Staunton Carved Stallion)
       * ============================================================ */
      case 'n':
        return (
          <g>
            <ellipse cx="50" cy="90" rx="28" ry="4.2" fill="rgba(0,0,0,0.36)" />
            <ellipse cx="50" cy="88.2" rx="24.5" ry="2.6" fill={feltColor} stroke={strokeMain} strokeWidth="1.2" />
            {/* Plinth Base */}
            <path
              d="M24.5 86 C24.5 81.5 32 79.5 50 79.5 C68 79.5 75.5 81.5 75.5 86 C75.5 88.2 66 89 50 89 C34 89 24.5 88.2 24.5 86 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Metallic Base Molding */}
            <path
              d="M29.5 79.5 C29.5 76 35 74.5 50 74.5 C65 74.5 70.5 76 70.5 79.5 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Noble Staunton Horse Silhouette with Chiseled Jaw */}
            <path
              d="M32 74.5 C32 63.5 36.5 55.5 42.5 50 C39 48.5 35.5 48.5 32 49.5 C27 51 23 47.5 23 43.5 C23 39.5 27.5 34.5 31.5 30 C35 26 38.5 21.5 40.5 16.5 L44.5 10 L49 16.5 C56.5 15.5 64 19.5 68.5 27.5 C73.5 36.5 74.5 51.5 69 74.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Back Ear Accent */}
            <path
              d="M49 16.5 L54 11 L56.5 17.5"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Sculpted Mane & Shoulder Ridge */}
            <path
              d="M54 21 C61.5 25.5 66 37 64.5 53 C63.5 61 62.5 67 61.5 72"
              stroke={detailLine}
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M42.5 50 C46 47 49 44.5 50 40.5"
              stroke={detailLine}
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
            {/* Crisp Eye & Nostril */}
            <circle cx="38" cy="29.5" r="2.2" fill={strokeMain} />
            <circle cx="37.4" cy="28.8" r="0.7" fill={isWhite ? '#ffffff' : '#cbd5e1'} />
            <ellipse cx="28" cy="42.5" rx="1.6" ry="2.2" transform="rotate(-25 28 42.5)" fill={strokeMain} />
            {/* Specular Rim */}
            <path
              d="M37.5 69 C39 61 42 56 46 52"
              stroke={innerRim}
              strokeWidth="1.9"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );

      /* ============================================================
       *  BISHOP (Championship Staunton Mitre)
       * ============================================================ */
      case 'b':
        return (
          <g>
            <ellipse cx="50" cy="90" rx="27" ry="4.2" fill="rgba(0,0,0,0.36)" />
            <ellipse cx="50" cy="88.2" rx="23.5" ry="2.6" fill={feltColor} stroke={strokeMain} strokeWidth="1.2" />
            {/* Plinth Base */}
            <path
              d="M25.5 86 C25.5 81.5 32.5 79.5 50 79.5 C67.5 79.5 74.5 81.5 74.5 86 C74.5 88.2 66 89 50 89 C34 89 25.5 88.2 25.5 86 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Metallic Base Molding */}
            <path
              d="M30 79.5 C30 76 36 74.5 50 74.5 C64 74.5 70 76 70 79.5 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Tapered Body */}
            <path
              d="M35 74.5 C37 63.5 42 56 42.5 47 L57.5 47 C58 56 63 63.5 65 74.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Collar Ring */}
            <ellipse
              cx="50"
              cy="45.8"
              rx="11.5"
              ry="3"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
            />
            {/* Mitre Head with Classic Cleft */}
            <path
              d="M37 43.5 C35 32 41 20 50 15.5 C59 20 65 32 63 43.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Diagonal Mitre Cleft */}
            <path
              d="M47 26.5 L57.5 37"
              stroke={strokeMain}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            {/* Subtle Cross Motif */}
            <path
              d="M50 28.5 V35.5 M46.5 32 H53.5"
              stroke={detailLine}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* 3D Apex Finial */}
            <circle
              cx="50"
              cy="12"
              r="3.8"
              fill={`url(#${sphereGradId})`}
              stroke={strokeMain}
              strokeWidth="1.7"
            />
            {/* Specular Rim */}
            <path
              d="M41.5 38 C41 31 43.5 24 46.5 20"
              stroke={innerRim}
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );

      /* ============================================================
       *  QUEEN (Championship Staunton Coronet)
       * ============================================================ */
      case 'q':
        return (
          <g>
            <ellipse cx="50" cy="90" rx="29" ry="4.2" fill="rgba(0,0,0,0.38)" />
            <ellipse cx="50" cy="88.2" rx="25.5" ry="2.6" fill={feltColor} stroke={strokeMain} strokeWidth="1.2" />
            {/* Plinth Base */}
            <path
              d="M23.5 86 C23.5 81.5 31 79.5 50 79.5 C69 79.5 76.5 81.5 76.5 86 C76.5 88.2 67 89 50 89 C33 89 23.5 88.2 23.5 86 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Metallic Base Molding */}
            <path
              d="M28.5 79.5 C28.5 76 35 74.5 50 74.5 C65 74.5 71.5 76 71.5 79.5 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Fluted Royal Gown */}
            <path
              d="M33 74.5 C35 61.5 39 50 40 41 L60 41 C61 50 65 61.5 67 74.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Collar Ring */}
            <ellipse
              cx="50"
              cy="40"
              rx="13.5"
              ry="3"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
            />
            {/* 5-Pointed Royal Coronet */}
            <path
              d="M35 38 L24 20.5 L37 29 L50 14.5 L63 29 L76 20.5 L65 38 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Diadem Jewel Band */}
            <path
              d="M37 35 Q50 32.5 63 35"
              stroke={detailLine}
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
            />
            {/* 3D Coronet Tip Pearls */}
            <circle cx="24" cy="19" r="2.9" fill={accentFill} stroke={strokeMain} strokeWidth="1.5" />
            <circle cx="37" cy="27.5" r="2.6" fill={accentFill} stroke={strokeMain} strokeWidth="1.4" />
            <circle cx="50" cy="12.5" r="3.4" fill={accentFill} stroke={strokeMain} strokeWidth="1.5" />
            <circle cx="63" cy="27.5" r="2.6" fill={accentFill} stroke={strokeMain} strokeWidth="1.4" />
            <circle cx="76" cy="19" r="2.9" fill={accentFill} stroke={strokeMain} strokeWidth="1.5" />
            {/* Specular Rim */}
            <path
              d="M40.5 70 C41.5 59 43 49 44 44"
              stroke={innerRim}
              strokeWidth="1.9"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );

      /* ============================================================
       *  KING (Championship Staunton Sovereign)
       * ============================================================ */
      case 'k':
        return (
          <g>
            <ellipse cx="50" cy="90" rx="29" ry="4.2" fill="rgba(0,0,0,0.38)" />
            <ellipse cx="50" cy="88.2" rx="26" ry="2.6" fill={feltColor} stroke={strokeMain} strokeWidth="1.2" />
            {/* Plinth Base */}
            <path
              d="M22.5 86 C22.5 81.5 31 79.5 50 79.5 C69 79.5 77.5 81.5 77.5 86 C77.5 88.2 68 89 50 89 C32 89 22.5 88.2 22.5 86 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Metallic Base Molding */}
            <path
              d="M27.5 79.5 C27.5 76 34 74.5 50 74.5 C66 74.5 72.5 76 72.5 79.5 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Sovereign Body */}
            <path
              d="M32 74.5 C34.5 60.5 38.5 49 39.5 40 L60.5 40 C61.5 49 65.5 60.5 68 74.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Collar Ring */}
            <ellipse
              cx="50"
              cy="39"
              rx="14"
              ry="3"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.7"
            />
            {/* Imperial 3-Lobe Crown */}
            <path
              d="M36 37 C29.5 27 36 18 46 21 C48 18 52 18 54 21 C64 18 70.5 27 64 37 Z"
              fill={`url(#${bodyGradId})`}
              stroke={strokeMain}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Crown Arch Ribs */}
            <path
              d="M50 20 V36 M41 22 C43 27 44 32 44 36 M59 22 C57 27 56 32 56 36"
              stroke={detailLine}
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Classic Metallic Cross Finial */}
            <path
              d="M47.5 6.5 H52.5 V10.5 H56.5 V15 H52.5 V20 H47.5 V15 H43.5 V10.5 H47.5 Z"
              fill={accentFill}
              stroke={strokeMain}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Specular Rim */}
            <path
              d="M40 70 C41 59 42.5 49 43.5 44"
              stroke={innerRim}
              strokeWidth="1.9"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center pointer-events-none select-none will-change-transform transition-transform duration-150 ease-out ${
        isSelected ? 'scale-110 -translate-y-1' : 'scale-100 translate-y-0'
      } ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-[87%] h-[87%]">
        <defs>
          {isWhite ? (
            <>
              {/* Imperial Boxwood / Ivory Body */}
              <linearGradient id={bodyGradId} x1="12%" y1="0%" x2="88%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#f8f2e4" />
                <stop offset="75%" stopColor="#e6d7b9" />
                <stop offset="100%" stopColor="#c9b082" />
              </linearGradient>
              {/* 3D Spherical Ivory Highlight */}
              <radialGradient id={sphereGradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#f5ecda" />
                <stop offset="100%" stopColor="#c8af80" />
              </radialGradient>
              {/* Champagne Gold Trim */}
              <linearGradient id={trimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef6d8" />
                <stop offset="45%" stopColor="#deb95a" />
                <stop offset="100%" stopColor="#9c7928" />
              </linearGradient>
            </>
          ) : (
            <>
              {/* Polished Ebony / Obsidian Body */}
              <linearGradient id={bodyGradId} x1="12%" y1="0%" x2="88%" y2="100%">
                <stop offset="0%" stopColor="#485163" />
                <stop offset="30%" stopColor="#262c38" />
                <stop offset="70%" stopColor="#141821" />
                <stop offset="100%" stopColor="#080a0f" />
              </linearGradient>
              {/* 3D Spherical Obsidian Highlight */}
              <radialGradient id={sphereGradId} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#566075" />
                <stop offset="45%" stopColor="#202632" />
                <stop offset="100%" stopColor="#07090e" />
              </radialGradient>
              {/* Brushed Platinum Trim */}
              <linearGradient id={trimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="50%" stopColor="#7c8b9e" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </>
          )}
        </defs>
        {renderPieceSvg()}
      </svg>
    </div>
  );
};

export const ChessPiece2D = React.memo(ChessPiece2DComponent);
