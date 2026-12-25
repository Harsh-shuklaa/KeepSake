import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';

const NameInput = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if(name.trim()) {
        localStorage.setItem('valentineName', name.trim());
        navigate('/proposal');
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-6">
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="glass-card p-10 md:p-14 rounded-[3rem] w-full max-w-lg text-center shadow-2xl space-y-8 relative overflow-hidden group"
        >
            {/* Background Glow */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-pink-500/30 rounded-full blur-3xl pointer-events-none group-hover:bg-pink-500/50 transition duration-1000" />
            
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                <h2 className="text-3xl md:text-5xl font-serif text-white mb-2 leading-tight">
                    One small question...
                </h2>
                <p className="text-gray-300 text-lg font-sans font-light">
                    Who is this special person? 🌹
                </p>
            </motion.div>
            
            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                <div className="relative group">
                    <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Type your name..."
                        className="w-full text-center py-4 bg-transparent border-b-2 border-white/30 text-white text-3xl font-serif placeholder-white/30 focus:outline-none focus:border-pink-400 transition-all"
                        autoFocus
                    />
                    <Heart className="absolute right-0 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-pink-400 transition-colors" size={24} />
                </div>
                
                <motion.div className="h-16 flex justify-center items-end">
                    {name.trim() && (
                        <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            type="submit"
                            className="bg-white text-deepRed px-10 py-4 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(255,255,255,0.4)] hover:shadow-[0_0_30px_rgba(255,255,255,0.6)] flex items-center gap-3 transition-all"
                        >
                            Continue <ArrowRight size={20} />
                        </motion.button>
                    )}
                </motion.div>
            </form>
        </motion.div>
    </div>
  );
};

export default NameInput;
