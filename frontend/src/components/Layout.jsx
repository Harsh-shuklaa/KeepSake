import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = ({ children }) => {

  // Easter Egg: Type "LOVE" to trigger confetti
  React.useEffect(() => {
    let keySequence = [];
    const handleKeyDown = (e) => {
      keySequence.push(e.key.toLowerCase());
      if (keySequence.length > 4) keySequence.shift();
      
      if (keySequence.join('') === 'love') {
        import('canvas-confetti').then((confetti) => {
          confetti.default({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#ff0000', '#ff69b4', '#ffffff']
          });
        });
        keySequence = [];
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="relative min-h-screen text-gray-800 overflow-hidden font-sans">
      {/* Global Background */}
      <div className="gradient-bg"></div>

      <main className="relative z-10">
        <AnimatePresence mode="wait">
             <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
             >
                 {children}
             </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Layout;
