import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, RotateCcw, User, Cpu, Gift } from 'lucide-react';
import confetti from 'canvas-confetti';

const PHOTO_PAIRS = [
  '/photos/1st date/WhatsApp Image 2026-12-18 at 14.01.40.jpeg',
  '/photos/1st date/WhatsApp Image 2026-12-18 at 14.01.37 (1).jpeg',
  '/photos/1st date/WhatsApp Image 2026-12-18 at 14.01.39 (1).jpeg',
  '/photos/2nd date/WhatsApp Image 2026-12-18 at 14.02.21 (1).jpeg',
  '/photos/2nd date/WhatsApp Image 2026-12-18 at 14.02.23 (2).jpeg',
  '/photos/2nd date/WhatsApp Image 2026-12-18 at 14.02.23 (3).jpeg',
];

const LoveMemoryGame = () => {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);

  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameMessage, setGameMessage] = useState('Tumhari baari! Ek photo pair dhundo 📸');
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    resetGame();
  }, []);

  const resetGame = () => {
    const shuffled = [...PHOTO_PAIRS, ...PHOTO_PAIRS]
      .sort(() => Math.random() - 0.5)
      .map((src, index) => ({ id: index, src }));

    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setPlayerScore(0);
    setAiScore(0);
    setIsPlayerTurn(true);
    setGameMessage('Tumhari baari! Ek photo pair dhundo 📸');
    setGameOver(false);
  };

  useEffect(() => {
    if (flipped.length === 2) {
      const [first, second] = flipped;
      if (cards[first].src === cards[second].src) {
        setMatched((prev) => [...prev, first, second]);
        setFlipped([]);

        if (isPlayerTurn) {
          setPlayerScore((prev) => prev + 1);
          setGameMessage('Wah! Match mil gaya 🎉 Ek aur chance!');
        } else {
          setAiScore((prev) => prev + 1);
          setGameMessage('Harsh ko match mil gaya! 😈');
        }
      } else {
        const timer = setTimeout(() => {
          setFlipped([]);
          setIsPlayerTurn((prev) => !prev);
          setGameMessage(isPlayerTurn ? 'Harsh ki baari... 🤔' : 'Tumhari baari Mtto! 💖');
        }, 900);
        return () => clearTimeout(timer);
      }
    }
  }, [flipped]);

  useEffect(() => {
    if (!isPlayerTurn && !gameOver && flipped.length === 0 && matched.length < cards.length) {
      const timer = setTimeout(() => {
        makeAiMove();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, flipped, gameOver, matched]);

  useEffect(() => {
    if (cards.length > 0 && matched.length === cards.length) {
      setGameOver(true);
      if (playerScore >= aiScore) {
        setGameMessage('Jeet gayi Mtto!! 🏆💖');
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      } else {
        setGameMessage('Harsh jeet gaya! Par treat fir bhi tumhari 🍦');
      }
    }
  }, [matched]);

  const makeAiMove = () => {
    const available = cards
      .map((_, idx) => idx)
      .filter((idx) => !matched.includes(idx) && !flipped.includes(idx));
    if (available.length < 2) return;

    const first = available[Math.floor(Math.random() * available.length)];
    const remaining = available.filter((id) => id !== first);
    const second = remaining[Math.floor(Math.random() * remaining.length)];

    setFlipped([first]);
    setTimeout(() => {
      setFlipped([first, second]);
    }, 450);
  };

  const handleCardClick = (index) => {
    if (!isPlayerTurn || gameOver) return;
    if (flipped.length >= 2 || flipped.includes(index) || matched.includes(index)) return;
    setFlipped((prev) => [...prev, index]);
  };

  return (
    <div className="glass-card p-5 sm:p-8 rounded-[2rem] max-w-2xl mx-auto flex flex-col items-center">
      <div className="flex justify-between w-full items-center mb-5">
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2d1b2e] flex items-center gap-2">
          <Brain className="text-pink-500" /> Photo Memory Match
        </h3>
        <button
          onClick={resetGame}
          className="p-2 bg-pink-50 hover:bg-pink-100 text-pink-600 rounded-full transition"
          title="Restart Game"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {/* Scoreboard */}
      <div className="flex justify-between w-full mb-4 gap-3">
        <div
          className={`flex-1 p-3 rounded-xl border transition-all ${
            isPlayerTurn ? 'bg-pink-100/90 border-pink-400' : 'bg-pink-50/60 border-pink-100'
          }`}
        >
          <div className="flex items-center gap-1.5 text-pink-600 font-bold text-xs uppercase">
            <User size={14} /> Mtto
          </div>
          <p className="text-2xl font-bold text-[#2d1b2e]">{playerScore}</p>
        </div>

        <div
          className={`flex-1 p-3 rounded-xl border transition-all ${
            !isPlayerTurn ? 'bg-purple-100/90 border-purple-400' : 'bg-pink-50/60 border-pink-100'
          }`}
        >
          <div className="flex items-center gap-1.5 text-purple-600 font-bold text-xs uppercase">
            <Cpu size={14} /> Harsh
          </div>
          <p className="text-2xl font-bold text-[#2d1b2e]">{aiScore}</p>
        </div>
      </div>

      <p className="text-pink-700 font-semibold text-sm sm:text-base mb-5 text-center min-h-[1.5rem]">
        {gameMessage}
      </p>

      {/* Photo Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3 w-full max-w-lg">
        {cards.map((card, index) => {
          const isRevealed = flipped.includes(index) || matched.includes(index);
          const isMatched = matched.includes(index);

          return (
            <motion.button
              key={card.id}
              onClick={() => handleCardClick(index)}
              whileTap={{ scale: 0.96 }}
              className={`aspect-[4/5] rounded-xl overflow-hidden border-2 transition-all shadow-sm ${
                isMatched
                  ? 'border-green-400 ring-2 ring-green-200'
                  : isRevealed
                    ? 'border-pink-400'
                    : 'border-pink-200 bg-gradient-to-br from-pink-400 to-rose-400 hover:opacity-95'
              }`}
            >
              {isRevealed ? (
                <img src={card.src} alt="Memory" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-2xl">
                  💖
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {gameOver && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 w-full p-4 rounded-2xl bg-pink-50 border border-pink-200 text-center space-y-2"
        >
          <p className="text-pink-700 font-bold flex items-center justify-center gap-2">
            <Gift size={18} /> Coupon Unlocked: 1 Free Ice Cream Date 🍦
          </p>
          <button
            onClick={resetGame}
            className="px-6 py-2 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold text-sm shadow"
          >
            Play Again
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default LoveMemoryGame;
