import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Typewriter from '../components/Typewriter';
import { valentineData } from '../data/valentineData';

const Welcome = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [showButton, setShowButton] = useState(false);

  // Using data from central file
  const lines = valentineData.hero.title;

  return (
    <div className="flex flex-col items-center justify-center text-center max-w-lg w-full p-6 min-h-[80vh] relative z-10">
        
        {/* Animated Silhouette/Illustration Placeholder */}
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ duration: 2 }}
            className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pink-500/20 rounded-full blur-[80px] pointer-events-none"
        />

        <motion.div className="space-y-8 text-2xl md:text-4xl text-[#2d1b2e] font-serif tracking-wide leading-relaxed">
            <div className="min-h-[1.5em] text-pink-600 font-light">
                <Typewriter text={lines[0]} onComplete={() => setTimeout(() => setStep(1), 1000)} />
            </div>
            
            {step >= 1 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="min-h-[1.5em] font-semibold text-[#2d1b2e]">
                    <Typewriter text={lines[1]} onComplete={() => setTimeout(() => setStep(2), 1500)} />
                </motion.div>
            )}

            {step >= 2 && (
                 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="text-xl md:text-2xl text-gray-600 font-sans font-light mt-4">
                    <Typewriter text={lines[2]} onComplete={() => setTimeout(() => setShowButton(true), 800)} />
                 </motion.div>
            )}
        </motion.div>

      {showButton && (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, type: "spring" }}
            className="mt-16"
        >
            <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(251, 111, 146, 0.6)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              localStorage.setItem('valentineName', valentineData.herName);
              navigate('/proposal');
            }}
            className="bg-gradient-to-r from-pink-500 to-rose-500 px-10 py-5 rounded-full text-xl md:text-2xl font-serif text-white flex items-center gap-3 group shadow-xl hover:shadow-pink-500/30 transition-all duration-300 relative overflow-hidden"
            >
            <span className="relative z-10">{valentineData.hero.cta}</span>
            <ChevronRight className="relative z-10 group-hover:translate-x-1 transition-transform" />
            
            {/* Hove Shine Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shine_1.5s_infinite]" />
            </motion.button>
        </motion.div>
      )}

      <button
        onClick={() => navigate('/create')}
        className="mt-8 text-xs sm:text-sm text-pink-600 hover:text-pink-700 underline underline-offset-4 font-medium transition"
      >
        Apne partner ke liye aisa surprise banayein →
      </button>
    </div>
  );
};

export default Welcome;
