import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Moon, Star, ArrowLeft } from 'lucide-react';
import { valentineData } from '../data/valentineData';

const SecretPage = () => {
  const navigate = useNavigate();

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      className="min-h-screen bg-[#050510] text-white relative overflow-hidden flex flex-col items-center py-20 px-4"
    >
      {/* Starry Background */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 animate-pulse-slow"></div>
      <div className="absolute top-10 right-10 w-20 h-20 bg-yellow-100 rounded-full blur-[80px] opacity-20"></div>

      {/* Content */}
      <div className="relative z-10 max-w-2xl w-full text-center">
        <motion.div
           initial={{ opacity: 0, scale: 0.5 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 1 }}
           className="mb-12"
        >
             <Moon size={60} className="mx-auto text-yellow-200 mb-6 drop-shadow-[0_0_15px_rgba(255,255,0,0.5)]" />
             <h1 className="text-4xl md:text-5xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-amber-100 mb-2">
                 The Secret Side 🌙
             </h1>
             <p className="text-gray-400 text-sm tracking-widest uppercase">Things I don't say enough</p>
        </motion.div>

        <div className="space-y-6">
            {valentineData.secret.compliments.map((text, index) => (
                <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-card p-6 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-4 text-left"
                >
                    <Star size={20} className="text-yellow-400 shrink-0" fill="currentColor" />
                    <p className="text-lg md:text-xl font-light text-gray-200">{text}</p>
                </motion.div>
            ))}
        </div>

        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/final')}
            className="mt-16 text-gray-500 hover:text-white flex items-center gap-2 mx-auto transition-colors"
        >
            <ArrowLeft size={20} /> Back to Earth
        </motion.button>
      </div>
    </motion.div>
  );
};

export default SecretPage;
