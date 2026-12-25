import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, Key, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { valentineData } from '../../data/valentineData';

const SecretCodeSection = ({ onUnlock }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const SECRET_CODE = "HARSHandHER";

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    
    // Check Master Code OR Date Theme Code
    const isMaster = cleanCode === SECRET_CODE;
    const isThemeCode = Object.keys(valentineData.dateThemes).includes(cleanCode);

    if (isMaster || isThemeCode) {
      setIsUnlocked(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF69B4', '#FFD700', '#ffffff']
      });
      setTimeout(() => {
        onUnlock(cleanCode); // Pass the code back to parent
      }, 1500); 
    } else {
      setError(true);
      setTimeout(() => setError(false), 1000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-black/90 z-0" />
      <div className="absolute w-72 h-72 bg-pink-500/15 rounded-full blur-3xl -top-20 -left-20 pointer-events-none" />
      <div className="absolute w-72 h-72 bg-purple-500/15 rounded-full blur-3xl -bottom-20 -right-20 pointer-events-none" />

      <AnimatePresence>
        {!isUnlocked ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
            className="relative z-10 w-full max-w-md"
          >
            <div className="glass-card p-8 md:p-12 rounded-[2rem] border border-white/10 text-center shadow-2xl">
              <div className="mb-6 flex justify-center">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                  <Lock size={40} className="text-pink-400" />
                </div>
              </div>

              <h2 className="text-3xl font-serif text-white mb-2">Restricted Access</h2>
              <p className="text-gray-400 mb-8">
                Enter the secret code Harsh gave you to unlock the premium experience. 😌
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter Secret Code..."
                    className={`w-full bg-white/5 border ${error ? 'border-red-500 animate-shake' : 'border-white/10'} rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 transition-colors text-center font-mono tracking-widest text-lg`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-pink-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <Unlock size={20} /> Unlock Universe
                </button>
              </form>
              
              {error && (
                <motion.p
                   initial={{ opacity: 0, y: -10 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="text-red-400 mt-4 text-sm font-medium"
                >
                  Access Denied. Try again. 🚫
                </motion.p>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative z-10 text-center"
          >
            <Sparkles className="text-yellow-400 mx-auto mb-6" size={80} />
            <h2 className="text-5xl font-serif text-white mb-4">Access Granted</h2>
            <p className="text-pink-200 text-xl">Welcome to your world. ❤️</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SecretCodeSection;
