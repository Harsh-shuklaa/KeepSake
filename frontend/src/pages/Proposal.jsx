import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Confetti from 'react-confetti';
import { Heart, X, MessageCircleHeart } from 'lucide-react';
import { valentineData } from '../data/valentineData';

const Proposal = () => {
  const navigate = useNavigate();
  const [noCount, setNoCount] = useState(0);
  const [yesPressed, setYesPressed] = useState(false);
  const [herName, setHerName] = useState('');
  const [showNoModal, setShowNoModal] = useState(false);
  
  // Confetti/Success state
  const [successStep, setSuccessStep] = useState(0);

  useEffect(() => {
     const name = localStorage.getItem('valentineName') || valentineData.herName;
     setHerName(name);
  }, []);

  const handleNoClick = () => {
    setNoCount(prev => prev + 1);
    setShowNoModal(true);
  };

  const handleCloseModal = () => {
      setShowNoModal(false);
  };

  const handleYesClick = () => {
    setYesPressed(true);
    // Success sequence
    setTimeout(() => setSuccessStep(1), 500); // Processing...
    setTimeout(() => setSuccessStep(2), 2500); // Loading...
    setTimeout(() => setSuccessStep(3), 4500); // Success!
  };

  const activeMessage = valentineData.proposal.noMessages[Math.min(noCount - 1, valentineData.proposal.noMessages.length - 1)];
  
  // Dynamic Sadness
  // Dynamic Sadness & Rain
  const bitternessLevel = Math.min(noCount * 0.15, 0.95);
  const sadImages = [
      "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbmM2Z2k3Zm5wZnJqZ2h5Z2Z5Z2Z5Z2Z5Z2Z5Z2Z5Z2Z5/26FLdmIp6wJr91JAI/giphy.gif", // Cute
      "https://media.giphy.com/media/OPU6wzx8JrHna/giphy.gif", // Confused/Sad
      "https://media.giphy.com/media/d2lcHJTG5Tscg/giphy.gif", // Tears
      "https://media.giphy.com/media/UEbFaKjKEUueY/giphy.gif", // Rain/Depressed
      "https://media.giphy.com/media/7SF5scGB2AFrgsXP63/giphy.gif" // Broken
  ];
  const currentImage = yesPressed ? valentineData.success.coupleHug : (noCount === 0 ? sadImages[0] : sadImages[Math.min(noCount, sadImages.length - 1)]);
  const showRain = noCount >= 3;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative w-full min-h-screen flex items-center justify-center p-4 overflow-hidden"
    >
      {/* Dark Overlay for Sadness */}
      <div 
        className="absolute inset-0 bg-black pointer-events-none transition-opacity duration-1000 z-0" 
        style={{ opacity: bitternessLevel }}
      />

       {/* Rain Effect */}
       {showRain && !yesPressed && (
          <div className="absolute inset-0 z-0 pointer-events-none opacity-40 bg-[url('https://media.giphy.com/media/KwZ5t7qLqS2u2hW7F2/giphy.gif')] bg-cover mix-blend-screen" />
       )}

      {yesPressed && <Confetti numberOfPieces={valentineData.success.confettiCount} recycle={successStep < 3} />}

      <AnimatePresence mode="wait">
        {!yesPressed ? (
            <motion.div 
               key="proposal-card"
               initial={{ opacity: 0, scale: 0.9 }} 
               animate={{ opacity: 1, scale: 1 }} 
               exit={{ opacity: 0, scale: 1.05 }}
               className="glass-card p-8 md:p-10 rounded-[2.5rem] text-center max-w-2xl w-full border border-pink-200/70 shadow-xl relative z-10"
            >
                <div className="flex justify-center mb-8">
                    <div className="relative">
                        <div className={`absolute inset-0 bg-pink-500 blur-3xl rounded-full animate-pulse-slow ${noCount > 2 ? 'opacity-0' : 'opacity-20'}`}></div>
                         <img 
                            src={currentImage} 
                            alt="Couple"
                            className={`w-48 h-48 object-cover rounded-full border-4 shadow-lg relative z-10 transition-all duration-500 ${noCount > 0 ? 'border-gray-500 grayscale-[80%]' : 'border-white/50'}`}
                         />
                    </div>
                </div>

                <h1 className="text-4xl md:text-6xl font-serif text-[#2d1b2e] mb-4 leading-tight">
                    Hey <span className="text-pink-600">{herName}</span>...
                </h1>
                <p className="text-xl md:text-2xl text-gray-600 font-light mb-10 font-sans">
                    {noCount === 0 ? valentineData.proposal.title : "Why are you doing this to me? 🥺"}
                </p>

                <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                    <motion.button
                        whileHover={{ scale: 1.1, boxShadow: "0 0 30px rgba(72, 187, 120, 0.5)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleYesClick}
                        className="bg-green-500 text-white px-12 py-4 rounded-full text-2xl font-bold shadow-lg w-full md:w-auto hover:bg-green-400 transition-colors relative overflow-hidden"
                    >
                        <span className="relative z-10">{valentineData.proposal.yesBtn}</span>
                        <div className="absolute inset-0 bg-white/20 -translate-x-full hover:animate-[shine_1s_infinite]"/>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleNoClick}
                        className="bg-pink-100 text-pink-700 border border-pink-200 px-10 py-4 rounded-full text-xl font-medium hover:bg-red-100 transition-all w-full md:w-auto"
                        style={{ transform: `scale(${Math.max(0.5, 1 - noCount * 0.1)})` }}
                    >
                        {valentineData.proposal.noBtn}
                    </motion.button>
                </div>
            </motion.div>
        ) : (
            <motion.div
                key="success-card"
                className="text-center text-[#2d1b2e] z-20"
            >
                {successStep === 0 && <h2 className="text-4xl text-[#2d1b2e] font-serif">Wait for it... 🫣</h2>}
                {successStep === 1 && <h2 className="text-4xl text-pink-600 font-bold">Processing Happiness... 🔄</h2>}
                {successStep === 2 && <h2 className="text-5xl text-rose-500 font-bold">Loading Love... 💖</h2>}
                
                {successStep >= 3 && (
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring" }}
                        className="glass-card p-12 rounded-[3rem] max-w-3xl"
                    >
                         <h1 className="text-4xl md:text-6xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-red-400 mb-6 drop-shadow-sm">
                             {valentineData.success.finalTitle}
                         </h1>
                         <img 
                            src={valentineData.success.coupleHug} 
                            alt="Hug" 
                            className="w-full max-w-md mx-auto rounded-2xl shadow-2xl border-4 border-white/20 mb-8"
                         />
                         <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/final')}
                            className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-10 py-4 rounded-full text-xl font-bold shadow-xl"
                         >
                             Open Your Surprise 💌
                         </motion.button>
                    </motion.div>
                )}
            </motion.div>
        )}
      </AnimatePresence>

      {/* NO MODAL */}
      <AnimatePresence>
        {showNoModal && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
                onClick={handleCloseModal}
            >
                <motion.div 
                    initial={{ scale: 0.5, y: 100 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.5, y: 100 }}
                    className="bg-[#1a0b2e] border border-white/10 p-8 rounded-3xl max-w-sm w-full text-center relative shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button onClick={handleCloseModal} className="absolute top-4 right-4 text-white/50 hover:text-white">
                        <X size={24} />
                    </button>
                    <img 
                        src={activeMessage?.image || "https://media.giphy.com/media/OPU6wzx8JrHna/giphy.gif"} 
                        alt="Sad"
                        className="w-40 h-40 object-cover mx-auto rounded-xl mb-6 shadow-lg border-2 border-white/20"
                    />
                    <h3 className="text-2xl font-bold text-white mb-2">{activeMessage?.text}</h3>
                    <p className="text-gray-400 text-sm mb-6">Attempt {noCount}/10 used</p>
                    <button 
                        onClick={handleCloseModal}
                        className="w-full bg-pink-600 hover:bg-pink-500 text-white py-3 rounded-xl font-bold transition-colors"
                    >
                        Okay, I'll think about it 🥺
                    </button>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Proposal;
