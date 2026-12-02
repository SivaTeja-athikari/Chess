import React from 'react';
import { motion } from 'framer-motion';
import { PieceType, Color } from '../../types/chess';

export type StatueActionState =
  | 'idle'
  | 'charging'
  | 'strike'
  | 'parry'
  | 'finisher'
  | 'stagger'
  | 'dying';

interface WizardStatue2DProps {
  type: PieceType;
  color: Color;
  actionState: StatueActionState;
}

const getPalette = (color: Color) => {
  const isWhite = color === 'w';
  return {
    isWhite,
    stoneLight: isWhite ? '#f8f5ed' : '#3a4254',
    stoneMid: isWhite ? '#dcd5c5' : '#1e2330',
    stoneDark: isWhite ? '#9c9382' : '#0b0e14',
    stroke: isWhite ? '#575043' : '#05070b',
    trim: isWhite ? '#d97706' : '#991b1b',
    trimBright: isWhite ? '#fbbf24' : '#ef4444',
    eyeGlow: isWhite ? '#fbbf24' : '#f87171',
    steelLight: '#f1f5f9',
    steelDark: '#64748b',
  };
};

// Shared SVG Stone & Steel Gradients
const StatueDefs: React.FC<{ idPrefix: string; color: Color }> = ({ idPrefix, color }) => {
  const p = getPalette(color);
  return (
    <defs>
      <linearGradient id={`${idPrefix}-stone`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={p.stoneLight} />
        <stop offset="55%" stopColor={p.stoneMid} />
        <stop offset="100%" stopColor={p.stoneDark} />
      </linearGradient>
      <linearGradient id={`${idPrefix}-trim`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.trimBright} />
        <stop offset="100%" stopColor={p.trim} />
      </linearGradient>
      <linearGradient id={`${idPrefix}-steel`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={p.steelLight} />
        <stop offset="50%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor={p.steelDark} />
      </linearGradient>
    </defs>
  );
};

// 1. Stone Legionnaire (Pawn)
const StoneLegionnaire: React.FC<{ color: Color; actionState: StatueActionState }> = ({
  color,
  actionState,
}) => {
  const p = getPalette(color);
  const id = `pawn-${color}`;

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)] overflow-visible">
      <StatueDefs idPrefix={id} color={color} />

      {/* Carved Pedestal Boots */}
      <path d="M37 86 L45 64 L49 86 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.4" />
      <path d="M51 86 L55 64 L63 86 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.4" />

      {/* Chiseled Cuirass Torso */}
      <path d="M35 40 L65 40 L59 68 L41 68 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.5" />
      <path d="M44 43 L50 58 L56 43 Z" fill={`url(#${id}-trim)`} />
      <rect x="40" y="64" width="20" height="5" rx="1.5" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1" />

      {/* Stone Pauldrons */}
      <path d="M27 42 Q34 33 41 42 L38 49 L29 49 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.3" />
      <path d="M59 42 Q66 33 73 42 L71 49 L62 49 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.3" />

      {/* Visored Knight Helm & Glowing Eyes */}
      <path d="M39 26 Q50 14 61 26 L59 39 L41 39 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.5" />
      <path d="M48 11 L52 11 L54 20 L46 20 Z" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1" />
      <rect x="43" y="27" width="14" height="3" rx="1" fill="#090a0f" />
      <circle cx="46.5" cy="28.5" r="1.4" fill={p.eyeGlow} />
      <circle cx="53.5" cy="28.5" r="1.4" fill={p.eyeGlow} />

      {/* Left Arm: Heavy Heater Shield */}
      <motion.g
        animate={
          actionState === 'parry'
            ? { x: [0, 7, 4], rotate: [0, -8, 0], scale: [1, 1.15, 1.1] }
            : actionState === 'stagger' || actionState === 'dying'
            ? { x: -12, rotate: -30 }
            : {}
        }
        transition={{ duration: 0.26 }}
        style={{ originX: '32px', originY: '54px' }}
      >
        <path
          d="M22 44 L38 44 L38 58 Q30 70 22 58 Z"
          fill={`url(#${id}-stone)`}
          stroke={p.trimBright}
          strokeWidth="2"
        />
        <circle cx="30" cy="53" r="3.5" fill={`url(#${id}-trim)`} />
      </motion.g>

      {/* Right Arm: Stone Broadsword */}
      <motion.g
        animate={
          actionState === 'charging'
            ? { rotate: -25, y: -3 }
            : actionState === 'strike'
            ? { rotate: [-35, 65, 10], x: [0, 10, 0] }
            : actionState === 'finisher'
            ? { rotate: [-75, 85, 25], scale: [1, 1.28, 1.05], y: [0, -10, 6] }
            : actionState === 'dying'
            ? { rotate: 50, y: 8 }
            : {}
        }
        transition={{ duration: 0.36, ease: 'easeInOut' }}
        style={{ originX: '67px', originY: '44px' }}
      >
        <rect x="64" y="42" width="6" height="15" rx="2" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1" />
        <rect x="59" y="36" width="18" height="4.5" rx="1.5" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1" />
        <polygon points="68,-10 64,36 72,36" fill={`url(#${id}-steel)`} stroke={p.stroke} strokeWidth="1.2" />
      </motion.g>
    </svg>
  );
};

// 2. Living Siege Colossus (Rook)
const StoneSiegeColossus: React.FC<{ color: Color; actionState: StatueActionState }> = ({
  color,
  actionState,
}) => {
  const p = getPalette(color);
  const id = `rook-${color}`;

  return (
    <motion.svg
      viewBox="0 0 100 100"
      className="w-full h-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)] overflow-visible"
      animate={
        actionState === 'finisher'
          ? { y: [0, -24, 6, 0], scale: [1, 1.25, 1.15, 1] }
          : actionState === 'strike'
          ? { y: [0, -10, 3, 0] }
          : {}
      }
      transition={{ duration: 0.42, ease: 'easeInOut' }}
    >
      <StatueDefs idPrefix={id} color={color} />

      {/* Massive Stone Pillar Legs */}
      <rect x="30" y="68" width="15" height="22" rx="2" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <rect x="55" y="68" width="15" height="22" rx="2" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />

      {/* Fortress Monolith Torso */}
      <path d="M24 34 L76 34 L69 70 L31 70 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.8" />
      <polygon points="44,44 56,44 52,58 48,58" fill={p.eyeGlow} opacity="0.85" />

      {/* Battlement Crown Head */}
      <path d="M34 16 L41 16 L41 22 L46 22 L46 16 L54 16 L54 22 L59 22 L59 16 L66 16 L66 34 L34 34 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <rect x="40" y="26" width="20" height="3.5" rx="1" fill="#090a0f" />
      <circle cx="45" cy="27.8" r="1.6" fill={p.eyeGlow} />
      <circle cx="55" cy="27.8" r="1.6" fill={p.eyeGlow} />

      {/* Heavy Twin Siege Hammer / Gauntlet */}
      <motion.g
        animate={
          actionState === 'finisher'
            ? { y: [0, -26, 22, 0], rotate: [0, -35, 55, 0] }
            : actionState === 'strike'
            ? { y: [0, -12, 10, 0], rotate: [0, -20, 30, 0] }
            : {}
        }
        transition={{ duration: 0.4 }}
        style={{ originX: '74px', originY: '42px' }}
      >
        <rect x="70" y="20" width="5" height="44" rx="2" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1.2" />
        <rect x="60" y="10" width="26" height="14" rx="2" fill={`url(#${id}-stone)`} stroke={p.trimBright} strokeWidth="1.8" />
      </motion.g>
    </motion.svg>
  );
};

// 3. Carved Stone War-Steed & Lancer (Knight)
const StoneWarSteed: React.FC<{ color: Color; actionState: StatueActionState }> = ({
  color,
  actionState,
}) => {
  const p = getPalette(color);
  const id = `knight-${color}`;

  return (
    <motion.svg
      viewBox="0 0 100 100"
      className="w-full h-full drop-shadow-[0_7px_14px_rgba(0,0,0,0.88)] overflow-visible"
      animate={
        actionState === 'charging'
          ? { y: [0, -10, 0, -8, 0], rotate: [-4, 4, -4] }
          : actionState === 'finisher'
          ? { rotate: [0, -36, 18, 0], y: [0, -22, 6, 0], scale: [1, 1.24, 1] }
          : actionState === 'strike'
          ? { rotate: [0, -22, 12, 0], y: [0, -10, 0] }
          : {}
      }
      transition={{ duration: 0.44, ease: 'easeInOut' }}
    >
      <StatueDefs idPrefix={id} color={color} />

      {/* Sculpted Hind & Fore Legs */}
      <path d="M26 62 L18 90 L26 90 L35 64 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.4" />
      <path d="M64 60 L78 88 L70 90 L57 62 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.4" />

      {/* Armored Horse Barrel & Chamfron */}
      <path d="M22 46 Q46 38 68 48 L64 66 Q44 68 24 62 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <path d="M54 44 L66 18 L82 28 L76 42 L62 48 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <path d="M50 22 Q58 14 66 18 L60 36 L48 38 Z" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1.2" />
      <circle cx="71" cy="27" r="2" fill={p.eyeGlow} />

      {/* Armored Stone Rider & Lance */}
      <path d="M36 22 L52 22 L49 44 L37 44 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.4" />
      <circle cx="44" cy="15" r="7" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.4" />
      <circle cx="46" cy="15" r="1.4" fill={p.eyeGlow} />
      <polygon points="48,30 98,22 48,35" fill={`url(#${id}-steel)`} stroke={p.trimBright} strokeWidth="1.2" />
    </motion.svg>
  );
};

// 4. Stone Templar Cleric (Bishop)
const StoneTemplar: React.FC<{ color: Color; actionState: StatueActionState }> = ({
  color,
  actionState,
}) => {
  const p = getPalette(color);
  const id = `bishop-${color}`;

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)] overflow-visible">
      <StatueDefs idPrefix={id} color={color} />

      {/* Carved Stone Robes */}
      <path d="M32 36 L68 36 L75 90 L25 90 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <path d="M46 36 L54 36 L58 90 L42 90 Z" fill={`url(#${id}-trim)`} opacity="0.9" />

      {/* Mitre / Hooded Stone Head */}
      <path d="M38 28 Q50 8 62 28 L58 38 L42 38 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <circle cx="46" cy="26" r="1.5" fill={p.eyeGlow} />
      <circle cx="54" cy="26" r="1.5" fill={p.eyeGlow} />

      {/* Heavy Battle Crozier / Halberd */}
      <motion.g
        animate={
          actionState === 'finisher'
            ? { rotate: [-45, 70, 15], scale: [1, 1.25, 1] }
            : actionState === 'strike'
            ? { rotate: [-25, 45, 0] }
            : {}
        }
        transition={{ duration: 0.38 }}
        style={{ originX: '68px', originY: '52px' }}
      >
        <rect x="66" y="14" width="5" height="72" rx="2" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1.2" />
        <path d="M68 12 Q84 4 82 22 Q74 28 68 22 Z" fill={`url(#${id}-steel)`} stroke={p.stroke} strokeWidth="1.4" />
      </motion.g>
    </svg>
  );
};

// 5. Sovereign Stone Valkyrie (Queen)
const StoneValkyrieQueen: React.FC<{ color: Color; actionState: StatueActionState }> = ({
  color,
  actionState,
}) => {
  const p = getPalette(color);
  const id = `queen-${color}`;

  return (
    <motion.svg
      viewBox="0 0 100 100"
      className="w-full h-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)] overflow-visible"
      animate={
        actionState === 'finisher'
          ? { rotate: [0, 360], scale: [1, 1.32, 1.1] }
          : actionState === 'strike'
          ? { rotate: [-12, 18, 0] }
          : {}
      }
      transition={{ duration: 0.45 }}
    >
      <StatueDefs idPrefix={id} color={color} />

      {/* Flowing Sculpted Stone Cape */}
      <path d="M26 36 L74 36 L86 92 L14 92 Z" fill={p.stoneDark} stroke={p.stroke} strokeWidth="1.5" />
      <path d="M36 34 L64 34 L68 90 L32 90 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <path d="M44 38 L50 56 L56 38 Z" fill={`url(#${id}-trim)`} />

      {/* Coronet & Glowing Eyes */}
      <circle cx="50" cy="24" r="10" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.5" />
      <polygon points="36,18 42,6 50,14 58,6 64,18" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1.2" />
      <circle cx="46.5" cy="24" r="1.5" fill={p.eyeGlow} />
      <circle cx="53.5" cy="24" r="1.5" fill={p.eyeGlow} />

      {/* Royal Greatsword */}
      <motion.g
        animate={
          actionState === 'finisher' || actionState === 'strike'
            ? { rotate: [-40, 75, 10] }
            : {}
        }
        transition={{ duration: 0.36 }}
        style={{ originX: '70px', originY: '48px' }}
      >
        <rect x="64" y="42" width="14" height="4.5" rx="1.5" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1" />
        <polygon points="71,-14 66,42 76,42" fill={`url(#${id}-steel)`} stroke={p.stroke} strokeWidth="1.3" />
      </motion.g>
    </motion.svg>
  );
};

// 6. Imperial Stone Monarch (King)
const StoneMonarchKing: React.FC<{ color: Color; actionState: StatueActionState }> = ({
  color,
  actionState,
}) => {
  const p = getPalette(color);
  const id = `king-${color}`;

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.92)] overflow-visible">
      <StatueDefs idPrefix={id} color={color} />

      {/* Royal Stone Mantle */}
      <path d="M24 38 Q50 30 76 38 L84 92 L16 92 Z" fill={p.stoneDark} stroke={p.stroke} strokeWidth="1.6" />
      <path d="M36 38 L64 38 L67 92 L33 92 Z" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <line x1="50" y1="38" x2="50" y2="92" stroke={p.trimBright} strokeWidth="2.8" />

      {/* Crowned Head & Glowing Eyes */}
      <circle cx="50" cy="25" r="11" fill={`url(#${id}-stone)`} stroke={p.stroke} strokeWidth="1.6" />
      <polygon points="36,18 42,6 50,14 58,6 64,18" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1.3" />
      <circle cx="46.5" cy="25" r="1.6" fill={p.eyeGlow} />
      <circle cx="53.5" cy="25" r="1.6" fill={p.eyeGlow} />

      {/* Two-Handed Sovereign Greatsword */}
      <motion.g
        animate={
          actionState === 'finisher'
            ? { y: [0, -22, 16, 0], scale: [1, 1.3, 1.08, 1], rotate: [0, -22, 32, 0] }
            : actionState === 'strike'
            ? { y: [0, -10, 10, 0] }
            : {}
        }
        transition={{ duration: 0.45, ease: 'easeInOut' }}
        style={{ originX: '50px', originY: '32px' }}
      >
        <polygon points="50,-22 44,24 56,24" fill={`url(#${id}-steel)`} stroke={p.stroke} strokeWidth="1.5" />
        <rect x="36" y="24" width="28" height="6" rx="2.5" fill={`url(#${id}-trim)`} stroke={p.stroke} strokeWidth="1" />
        <rect x="47" y="30" width="6" height="13" rx="2" fill={`url(#${id}-trim)`} />
      </motion.g>
    </svg>
  );
};

export const WizardStatue2D: React.FC<WizardStatue2DProps> = ({
  type,
  color,
  actionState,
}) => {
  switch (type) {
    case 'p':
      return <StoneLegionnaire color={color} actionState={actionState} />;
    case 'r':
      return <StoneSiegeColossus color={color} actionState={actionState} />;
    case 'b':
      return <StoneTemplar color={color} actionState={actionState} />;
    case 'n':
      return <StoneWarSteed color={color} actionState={actionState} />;
    case 'q':
      return <StoneValkyrieQueen color={color} actionState={actionState} />;
    case 'k':
      return <StoneMonarchKing color={color} actionState={actionState} />;
    default:
      return <StoneLegionnaire color={color} actionState={actionState} />;
  }
};
