import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChessStore } from '../../stores/useChessStore';
import { X } from 'lucide-react';
import { MovieBattleCinema } from './MovieBattleCinema';

export const CinematicBattleOverlay: React.FC = () => {
  const { 
    activeCombat, 
    clearActiveCombat, 
    cinematicBattleMode,
  } = useChessStore();

  useEffect(() => {
    if (!activeCombat || !cinematicBattleMode) return;

    // Auto-dismiss after 2.1 seconds (matches 3D movie sequence length)
    const timer = setTimeout(() => {
      clearActiveCombat();
    }, 2100);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        clearActiveCombat();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeCombat, cinematicBattleMode, clearActiveCombat]);

  if (!activeCombat || !cinematicBattleMode) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={clearActiveCombat}
        className="fixed inset-0 z-50 flex flex-col justify-between pointer-events-auto bg-black/85 select-none cursor-pointer overflow-hidden"
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            clearActiveCombat();
          }}
          className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-black/60 text-stone-300 hover:text-white border border-white/10 transition-colors"
          title="Skip combat animation"
          aria-label="Skip combat animation"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Pure 3D combat animation */}
        <div className="relative flex-1 w-full h-full overflow-hidden">
          <MovieBattleCinema
            attackerColor={activeCombat.attackerColor}
            attackerType={activeCombat.attackerType}
            victimColor={activeCombat.victimColor}
            victimType={activeCombat.victimType}
            onFinished={clearActiveCombat}
          />

          {/* Cinematic Letterbox Lens Vignette */}
          <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]" />

        </div>
      </motion.div>
    </AnimatePresence>
  );
};

