import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

const SLICES = [
  { label: 'Ice Cream Date 🍦', color: '#ec4899', reward: 'Harsh owes you an Ice Cream Date! 🍦💖' },
  { label: 'Cute Selfie 📸', color: '#f43f5e', reward: 'Abhi ek cute si selfie bhejo Harsh ko! 📸🥺' },
  { label: 'Unlimited Hugs 🤗', color: '#a855f7', reward: '1 Unlimited Hugs Pass unlocked! 🤗❤️' },
  { label: 'Late Night Drive 🚗', color: '#fb7185', reward: 'Agli date: Late Night Drive + Music! 🚗🌙' },
  { label: 'Movie Night 🎬', color: '#db2777', reward: 'Movie + Caramel Popcorn on Harsh! 🎬🍿' },
  { label: '1 Wish Granted ✨', color: '#c026d3', reward: 'Jo chaho maang lo — 1 Wish Granted! ✨👑' },
];

const SpinWheelGame = () => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);

    const extraSpins = 5 * 360;
    const randomAngle = Math.floor(Math.random() * 360);
    const nextRotation = rotation + extraSpins + randomAngle;
    setRotation(nextRotation);

    setTimeout(() => {
      const normalized = (360 - (nextRotation % 360)) % 360;
      const sliceAngle = 360 / SLICES.length;
      const index = Math.floor(normalized / sliceAngle) % SLICES.length;
      setWinner(SLICES[index]);
      setSpinning(false);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ec4899', '#f43f5e', '#a855f7', '#ffffff'],
      });
    }, 3500);
  };

  const gradientStops = SLICES.map((s, i) => {
    const start = (i * 100) / SLICES.length;
    const end = ((i + 1) * 100) / SLICES.length;
    return `${s.color} ${start}% ${end}%`;
  }).join(', ');

  return (
    <div className="glass-card p-6 sm:p-10 rounded-[2rem] max-w-xl mx-auto text-center space-y-6">
      <div>
        <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d1b2e]">
          Romantic Spin Wheel 🎡
        </h3>
        <p className="text-gray-600 text-sm sm:text-base mt-1">
          Wheel ghumao aur dekho aaj kya surprise milta hai! 💖
        </p>
      </div>

      {/* Wheel Container */}
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto flex items-center justify-center">
        {/* Pointer */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[22px] border-t-[#2d1b2e] drop-shadow" />

        {/* Spinning Disc */}
        <div
          className="w-full h-full rounded-full border-4 border-white shadow-xl relative overflow-hidden"
          style={{
            background: `conic-gradient(${gradientStops})`,
            transform: `rotate(${rotation}deg)`,
            transition: 'transform 3.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)',
          }}
        >
          {SLICES.map((slice, i) => {
            const angle = i * (360 / SLICES.length) + 30;
            return (
              <div
                key={i}
                className="absolute inset-0 flex items-start justify-center pt-5 pointer-events-none"
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <span className="text-[11px] sm:text-xs font-bold text-white drop-shadow text-center max-w-[76px] leading-tight">
                  {slice.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Center Cap */}
        <div className="absolute w-12 h-12 rounded-full bg-white border-4 border-pink-400 shadow-md z-10 flex items-center justify-center text-pink-500 font-bold">
          ❤️
        </div>
      </div>

      <button
        onClick={spinWheel}
        disabled={spinning}
        className="px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-base sm:text-lg shadow-lg hover:opacity-95 transition disabled:opacity-60 inline-flex items-center gap-2"
      >
        <RotateCw size={18} className={spinning ? 'animate-spin' : ''} />
        {spinning ? 'Ghoom raha hai...' : 'Spin the Wheel 🎡'}
      </button>

      {winner && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 sm:p-5 rounded-2xl bg-pink-50 border border-pink-200 text-[#2d1b2e] space-y-1"
        >
          <p className="text-xs uppercase tracking-widest text-pink-600 font-bold flex items-center justify-center gap-1">
            <Sparkles size={14} /> Result Unlocked!
          </p>
          <p className="text-lg sm:text-xl font-serif font-bold text-pink-700">{winner.label}</p>
          <p className="text-sm text-gray-700">{winner.reward}</p>
        </motion.div>
      )}
    </div>
  );
};

export default SpinWheelGame;
