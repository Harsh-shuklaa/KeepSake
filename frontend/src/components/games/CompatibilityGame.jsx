import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

const CompatibilityGame = () => {
  const [compatibility, setCompatibility] = useState(95);
  const [compatResult, setCompatResult] = useState('');

  const calculateCompatibility = () => {
    if (compatibility >= 90) setCompatResult('Soulmates. Shaadi pakki hai 💍😭❤️');
    else if (compatibility >= 75) setCompatResult('Dangerously cute couple 😌💖');
    else if (compatibility >= 50) setCompatResult('Thoda effort aur, baaki sab mast hai 😤💕');
    else setCompatResult('Aisa mat karo Mtto, slider 100 par le jao 🥺❤️');
  };

  return (
    <div className="glass-card p-8 md:p-10 rounded-[2rem] max-w-lg mx-auto text-center flex flex-col justify-between">
      <div>
        <h3 className="text-2xl font-serif font-bold flex justify-center gap-2 items-center mb-3 text-[#2d1b2e]">
          <Flame className="text-pink-500" /> Love Meter
        </h3>

        <p className="text-gray-600 mb-6 text-sm sm:text-base">
          Slider ghumao aur dekho humara couple score! 😭❤️
        </p>

        <input
          type="range"
          min="0"
          max="100"
          value={compatibility}
          onChange={(e) => setCompatibility(Number(e.target.value))}
          className="w-full accent-pink-500 h-2 bg-pink-100 rounded-lg appearance-none cursor-pointer"
        />

        <p className="mt-4 text-4xl font-bold text-pink-600">{compatibility}%</p>
      </div>

      <div>
        <button
          onClick={calculateCompatibility}
          className="mt-6 px-8 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-95 transition font-bold shadow-lg w-full text-white"
        >
          Check Result 💖
        </button>

        {compatResult && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-lg sm:text-xl font-serif text-[#2d1b2e] font-semibold bg-pink-50 p-4 rounded-2xl border border-pink-200"
          >
            {compatResult}
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default CompatibilityGame;
