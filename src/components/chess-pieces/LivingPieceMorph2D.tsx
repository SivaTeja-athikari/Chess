import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieceType, Color, Square } from '../../types/chess';
import { ChessPiece2D } from './ChessPiece2D';
import { WizardStatue2D } from './WizardStatue2D';
import { sound } from '../../services/soundEngine';

export interface LivingPieceMorph2DProps {
  attackerType: PieceType;
  attackerColor: Color;
  victimType: PieceType;
  victimColor: Color;
  fromSquare: Square;
  toSquare: Square;
  orientation: Color;
  onFinished: () => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function getSquareCoords(sq: Square, orientation: Color) {
  const file = sq[0];
  const rank = sq[1];
  let fileIdx = FILES.indexOf(file);
  let rankIdx = 8 - parseInt(rank, 10);
  if (orientation === 'b') {
    fileIdx = 7 - fileIdx;
    rankIdx = 7 - rankIdx;
  }
  return {
    fileIdx,
    rankIdx,
    pctX: fileIdx * 12.5,
    pctY: rankIdx * 12.5,
    centerPctX: (fileIdx + 0.5) * 12.5,
    centerPctY: (rankIdx + 0.5) * 12.5,
  };
}

// -------------------------------------------------------------
// Main Two-Box Cinematic Duel System
// -------------------------------------------------------------
export const LivingPieceMorph2D: React.FC<LivingPieceMorph2DProps> = ({
  attackerType,
  attackerColor,
  victimType,
  victimColor,
  fromSquare,
  toSquare,
  orientation,
  onFinished,
}) => {
  // Acts:
  // Act 1: 'transmute' (0 - 450ms) -> Both boxes glow, transform into living warriors, attacker charges
  // Act 2: 'clash' (450 - 1100ms) -> Skill strike 1 & metal parry, spark explosion, defender counter
  // Act 3: 'finisher' (1100 - 1800ms) -> Guard broken, lethal finisher with authentic roar/sound, victim demise
  // Act 4: 'victory' (1800 - 2250ms) -> Attacker celebrates on toSquare and transmutes into Staunton piece
  const [act, setAct] = useState<'transmute' | 'clash' | 'finisher' | 'victory'>('transmute');
  const [clashSubPhase, setClashSubPhase] = useState<'strike1' | 'counter2'>('strike1');
  const [showImpactFlash, setShowImpactFlash] = useState(false);

  const fromCoords = useMemo(() => getSquareCoords(fromSquare, orientation), [fromSquare, orientation]);
  const toCoords = useMemo(() => getSquareCoords(toSquare, orientation), [toSquare, orientation]);

  // Exact square-unit deltas (since each piece container is 12.5% = 1 square, 100% = 1 square)
  const dFiles = toCoords.fileIdx - fromCoords.fileIdx;
  const dRanks = toCoords.rankIdx - fromCoords.rankIdx;
  const targetX = `${dFiles * 100}%`;
  const targetY = `${dRanks * 100}%`;
  const clashX = `${dFiles * 68}%`;
  const clashY = `${dRanks * 68}%`;

  // Midpoint clash contact point in board percentage for sparks
  const clashPctX = fromCoords.centerPctX + (toCoords.centerPctX - fromCoords.centerPctX) * 0.68;
  const clashPctY = fromCoords.centerPctY + (toCoords.centerPctY - fromCoords.centerPctY) * 0.68;

  // Facing direction so attacker & defender face each other
  const attackerScaleX = dFiles < 0 ? -1 : 1;
  const defenderScaleX = -attackerScaleX;
  const knockDirX = dFiles === 0 ? 0.4 : Math.sign(dFiles);
  const knockDirY = dRanks === 0 ? 0.2 : Math.sign(dRanks);

  useEffect(() => {
    // Act 2: Martial Skill Exchange & Weapon Parry (at 450ms)
    const tClash = setTimeout(() => {
      setAct('clash');
      setClashSubPhase('strike1');
      sound.playCombatParry(); // Real steel clash audio!
    }, 450);

    // Defender counter-blow (at 800ms)
    const tCounter = setTimeout(() => {
      setClashSubPhase('counter2');
      sound.playCombatParry();
    }, 800);

    // Act 3: Guard Broken & Lethal Finisher (at 1150ms)
    const tFinisher = setTimeout(() => {
      setAct('finisher');
      setShowImpactFlash(true);
      sound.playCombatFinisher(attackerType, victimType); // Real animal/human audio!

      setTimeout(() => setShowImpactFlash(false), 160);
    }, 1150);

    // Act 4: Victory Settle & Staunton Transmutation (at 1800ms)
    const tVictory = setTimeout(() => {
      setAct('victory');
    }, 1800);

    // Completion (at 2250ms)
    const tEnd = setTimeout(() => {
      onFinished();
    }, 2250);

    return () => {
      clearTimeout(tClash);
      clearTimeout(tCounter);
      clearTimeout(tFinisher);
      clearTimeout(tVictory);
      clearTimeout(tEnd);
    };
  }, [attackerType, victimType, onFinished]);

  const isElephant = attackerType === 'r';
  const isHorse = attackerType === 'n';

  return (
    <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden select-none">
      {/* 0. Hollywood Spotlight Vignette & Cinema Letterbox Bars */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: act === 'victory' ? 0 : 1 }}
        transition={{ duration: 0.28 }}
        style={{
          background: `radial-gradient(circle 28% at ${toCoords.centerPctX}% ${toCoords.centerPctY}%, transparent 15%, rgba(5, 6, 10, 0.58) 100%)`,
        }}
        className="absolute inset-0 z-0 pointer-events-none"
      />
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: act === 'victory' ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        style={{ transformOrigin: 'top' }}
        className="absolute top-0 left-0 right-0 h-[4.5%] bg-black/80 z-40 pointer-events-none"
      />
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: act === 'victory' ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        style={{ transformOrigin: 'bottom' }}
        className="absolute bottom-0 left-0 right-0 h-[4.5%] bg-black/80 z-40 pointer-events-none"
      />

      {/* 1. Subtle Carved-Stone Awakening Glow on Origin & Target Squares */}
      {act !== 'victory' && (
        <>
          <motion.div
            style={{ left: `${fromCoords.pctX}%`, top: `${fromCoords.pctY}%` }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: [0.35, 0.6, 0.35], scale: 1 }}
            transition={{ repeat: Infinity, duration: 1.4 }}
            className="absolute w-[12.5%] h-[12.5%] rounded-lg bg-amber-500/10 ring-1 ring-amber-400/40 z-10"
          />
          <motion.div
            style={{ left: `${toCoords.pctX}%`, top: `${toCoords.pctY}%` }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: [0.4, 0.7, 0.4], scale: 1 }}
            transition={{ repeat: Infinity, duration: 1.1 }}
            className="absolute w-[12.5%] h-[12.5%] rounded-lg bg-stone-900/25 ring-1 ring-amber-300/35 z-10"
          />
        </>
      )}

      {/* 2. Stone-Dust Footstep Trail along March Path */}
      {(act === 'transmute' || act === 'clash') &&
        [0.22, 0.44].map((t, idx) => (
          <motion.div
            key={`step-${idx}`}
            style={{
              left: `${fromCoords.centerPctX + (toCoords.centerPctX - fromCoords.centerPctX) * t}%`,
              top: `${fromCoords.centerPctY + (toCoords.centerPctY - fromCoords.centerPctY) * t}%`,
            }}
            initial={{ scale: 0.3, opacity: 0.7 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 0.55, delay: idx * 0.14, ease: 'easeOut' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[radial-gradient(circle,rgba(214,211,209,0.5)_0%,transparent_70%)] z-10 will-change-transform"
          />
        ))}

      {/* 3. Subtle Torchlight Impact Flash on Guard Break */}
      {showImpactFlash && (
        <motion.div
          initial={{ opacity: 0.45 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 bg-amber-100/30 z-50 pointer-events-none"
        />
      )}

      {/* 4. Living Stone Attacker (Charges from Box 1 to Box 2, Clashes, & Smashes) */}
      <motion.div
        style={{ left: `${fromCoords.pctX}%`, top: `${fromCoords.pctY}%` }}
        className="absolute w-[12.5%] h-[12.5%] z-30 flex items-center justify-center overflow-visible"
        initial={{ x: '0%', y: '0%', scale: 0.75, opacity: 0 }}
        animate={
          act === 'transmute'
            ? {
                x: clashX,
                y: clashY,
                scale: [1.0, 1.16, 1.12],
                opacity: 1,
              }
            : act === 'clash'
            ? {
                x: clashX,
                y: clashY,
                scale: clashSubPhase === 'strike1' ? 1.24 : 1.18,
                rotate: clashSubPhase === 'strike1' ? attackerScaleX * 8 : -attackerScaleX * 6,
                opacity: 1,
              }
            : act === 'finisher'
            ? isElephant
              ? {
                  x: targetX,
                  y: targetY,
                  scale: [1.22, 1.48, 1.18],
                  rotate: [0, -attackerScaleX * 10, 0],
                }
              : isHorse
              ? {
                  x: targetX,
                  y: targetY,
                  scale: [1.2, 1.38, 1.18],
                  rotate: [0, -attackerScaleX * 18, attackerScaleX * 12, 0],
                }
              : {
                  x: targetX,
                  y: targetY,
                  scale: [1.18, 1.36, 1.15],
                  rotate: [0, attackerScaleX * 14, 0],
                }
            : {
                x: targetX,
                y: targetY,
                scale: 1.0,
                rotate: 0,
                opacity: 1,
              }
        }
        transition={{
          duration: act === 'transmute' ? 0.42 : act === 'clash' ? 0.32 : act === 'finisher' ? 0.48 : 0.35,
          ease: act === 'finisher' ? [0.22, 1, 0.36, 1] : 'easeInOut',
        }}
      >
        {/* Dynamic Ground Contact Shadow */}
        <div className="absolute bottom-[6%] w-[68%] h-[18%] rounded-full bg-[radial-gradient(ellipse,rgba(0,0,0,0.65)_0%,transparent_72%)] pointer-events-none" />

        {act === 'victory' ? (
          <ChessPiece2D type={attackerType} color={attackerColor} />
        ) : (
          <div
            style={{ transform: `scaleX(${attackerScaleX})` }}
            className="w-full h-full flex items-center justify-center"
          >
            <WizardStatue2D
              type={attackerType}
              color={attackerColor}
              actionState={
                act === 'transmute'
                  ? 'charging'
                  : act === 'clash'
                  ? clashSubPhase === 'strike1'
                    ? 'strike'
                    : 'parry'
                  : 'finisher'
              }
            />
          </div>
        )}
      </motion.div>

      {/* 5. Living Stone Defender (Faces Attacker, Parries, Shatters) */}
      <AnimatePresence>
        {act !== 'victory' && (
          <motion.div
            style={{ left: `${toCoords.pctX}%`, top: `${toCoords.pctY}%` }}
            className="absolute w-[12.5%] h-[12.5%] z-25 flex items-center justify-center overflow-visible"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={
              act === 'transmute'
                ? { scale: 1.04, opacity: 1 }
                : act === 'clash'
                ? clashSubPhase === 'strike1'
                  ? { x: knockDirX * 5, y: knockDirY * 3, rotate: -defenderScaleX * 10, scale: 1.12, opacity: 1 }
                  : { x: -knockDirX * 4, y: -knockDirY * 2, rotate: defenderScaleX * 12, scale: 1.15, opacity: 1 }
                : act === 'finisher'
                ? isElephant
                  ? { scaleY: 0.12, scaleX: 1.65, y: 14, opacity: 0 }
                  : isHorse
                  ? { x: knockDirX * 36, y: knockDirY * 18 - 22, rotate: knockDirX * 85, opacity: 0 }
                  : { x: knockDirX * 22, y: knockDirY * 12, rotate: knockDirX * 48, scale: 0.65, opacity: 0 }
                : { scale: 1.0, opacity: 1 }
            }
            transition={{
              duration: act === 'finisher' ? 0.35 : 0.28,
              ease: 'easeOut',
            }}
          >
            {/* Dynamic Ground Contact Shadow */}
            <div className="absolute bottom-[6%] w-[66%] h-[18%] rounded-full bg-[radial-gradient(ellipse,rgba(0,0,0,0.65)_0%,transparent_72%)] pointer-events-none" />

            <div
              style={{ transform: `scaleX(${defenderScaleX})` }}
              className="w-full h-full flex items-center justify-center"
            >
              <WizardStatue2D
                type={victimType}
                color={victimColor}
                actionState={
                  act === 'transmute'
                    ? 'idle'
                    : act === 'clash'
                    ? clashSubPhase === 'strike1'
                      ? 'parry'
                      : 'strike'
                    : 'dying'
                }
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. Hot Flint/Steel Sparks at Clash Midpoint */}
      {act === 'clash' && (
        <div
          style={{
            left: `${clashPctX}%`,
            top: `${clashPctY}%`,
          }}
          className="absolute z-40 pointer-events-none"
        >
          {[0, 40, 85, 130, 175, 220, 265, 315].map((angle, idx) => (
            <motion.div
              key={idx}
              initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
              animate={{
                x: Math.cos((angle * Math.PI) / 180) * (24 + (idx % 3) * 8),
                y: Math.sin((angle * Math.PI) / 180) * (24 + (idx % 3) * 8),
                scale: [0, 1.2, 0],
                opacity: [1, 0.9, 0],
              }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              className="absolute w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#f59e0b]"
            />
          ))}
          <motion.div
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(253,230,138,0.65)_0%,transparent_70%)] will-change-transform"
          />
        </div>
      )}

      {/* 9. Wizard's Chess Shattering Stone Rubble & Dust Cloud on Lethal Finisher */}
      {act === 'finisher' && (
        <div
          style={{
            left: `${toCoords.centerPctX}%`,
            top: `${toCoords.centerPctY}%`,
          }}
          className="absolute z-40 pointer-events-none flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
        >
          {/* Sweeping Curved Metallic Slash Arc */}
          <motion.svg
            viewBox="-60 -60 120 120"
            initial={{ scale: 0.4, rotate: attackerScaleX * -45, opacity: 1 }}
            animate={{ scale: 1.45, rotate: attackerScaleX * 35, opacity: 0 }}
            transition={{ duration: 0.42, ease: 'easeOut' }}
            className="absolute w-28 h-28 overflow-visible"
          >
            <path
              d="M -42 -15 Q 0 -55 44 8 Q 5 -28 -42 -15 Z"
              fill="url(#slashGrad)"
            />
            <defs>
              <linearGradient id="slashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(251, 191, 36, 0)" />
                <stop offset="55%" stopColor="rgba(254, 243, 199, 0.95)" />
                <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
              </linearGradient>
            </defs>
          </motion.svg>

          {/* Radial Stone Crack Decal on Target Square */}
          <motion.svg
            viewBox="-50 -50 100 100"
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.25, opacity: [0.9, 0.8, 0] }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute w-24 h-24 overflow-visible"
          >
            {[0, 48, 95, 145, 200, 255, 310].map((deg, i) => {
              const rad = (deg * Math.PI) / 180;
              const len = 26 + (i % 3) * 10;
              const midX = Math.cos(rad + 0.12) * (len * 0.55);
              const midY = Math.sin(rad + 0.12) * (len * 0.55);
              const endX = Math.cos(rad) * len;
              const endY = Math.sin(rad) * len;
              return (
                <path
                  key={i}
                  d={`M 0 0 L ${midX} ${midY} L ${endX} ${endY}`}
                  stroke="#0c0a09"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })}
          </motion.svg>

          {/* Expanding Stone Dust Plume */}
          <motion.div
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 2.6, opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute w-20 h-20 rounded-full bg-[radial-gradient(circle,rgba(214,211,209,0.55)_0%,transparent_70%)] will-change-transform"
          />

          {/* Shattering Stone / Marble Chunks flying outward */}
          {Array.from({ length: 8 }).map((_, idx) => {
            const angle = (idx / 8) * Math.PI * 2 + (idx % 2 === 0 ? 0.2 : -0.15);
            const dist = 28 + (idx % 4) * 14;
            const size = 5 + (idx % 3) * 3;
            const isLightStone = victimColor === 'w';
            return (
              <motion.div
                key={`rubble-${idx}`}
                initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                animate={{
                  x: Math.cos(angle) * dist,
                  y: Math.sin(angle) * dist + 10,
                  rotate: (idx % 2 === 0 ? 1 : -1) * (140 + idx * 25),
                  scale: [1.1, 0.95, 0.3],
                  opacity: [1, 0.95, 0],
                }}
                transition={{ duration: 0.62, ease: 'easeOut' }}
                style={{ width: size, height: size }}
                className={`absolute rounded-[2px] shadow-md ${
                  idx % 5 === 0
                    ? isLightStone
                      ? 'bg-amber-400 border border-amber-600'
                      : 'bg-red-800 border border-red-950'
                    : isLightStone
                    ? 'bg-stone-100 border border-stone-400'
                    : 'bg-slate-800 border border-slate-950'
                }`}
              />
            );
          })}

          {isElephant ? (
            /* Expanding Heavy Ground Fissure Ring */
            <motion.div
              initial={{ scale: 0.3, opacity: 1 }}
              animate={{ scale: 3.0, opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="w-24 h-24 rounded-full border-4 border-amber-500/80 shadow-[0_0_24px_#ea580c]"
            />
          ) : (
            /* Sharp Stone-Shatter Impact Flash */
            <motion.div
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 2.2, opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="w-28 h-2.5 bg-gradient-to-r from-transparent via-amber-300 to-transparent rotate-[-35deg] shadow-[0_0_18px_#f59e0b]"
            />
          )}
        </div>
      )}
    </div>
  );
};
