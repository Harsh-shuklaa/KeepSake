import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Puzzle, RotateCcw } from 'lucide-react';
import { valentineData } from '../../data/valentineData';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

const LoveWordle = () => {
  const [targetWord, setTargetWord] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    initGame();
  }, []);

  const initGame = () => {
    const words = valentineData.games?.wordleWords || ["LOVER"];
    const random = words[Math.floor(Math.random() * words.length)];
    setTargetWord(random.toUpperCase());
    setGuesses([]);
    setCurrentGuess('');
    setGameOver(false);
    setHasWon(false);
  };

  const handleType = (char) => {
    if (gameOver || currentGuess.length >= WORD_LENGTH) return;
    setCurrentGuess((prev) => prev + char.toUpperCase());
  };

  const handleBackspace = () => {
    if (gameOver) return;
    setCurrentGuess((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (gameOver) return;
    if (currentGuess.length !== WORD_LENGTH) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    const newGuesses = [...guesses, currentGuess];
    setGuesses(newGuesses);
    setCurrentGuess('');

    if (currentGuess === targetWord) {
      setHasWon(true);
      setGameOver(true);
    } else if (newGuesses.length >= MAX_GUESSES) {
      setGameOver(true);
    }
  };

  const getLetterStatus = (letter, index, word) => {
    if (!word) return 'bg-white/10 border-white/20'; // Empty spot
    const correctChar = targetWord[index];
    if (letter === correctChar) return 'bg-green-500 border-green-500 text-white';
    if (targetWord.includes(letter)) return 'bg-yellow-500 border-yellow-500 text-white';
    return 'bg-gray-500/50 border-gray-500/50 text-gray-300';
  };

  // Keyboard rows
  const keys = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL']
  ];

  return (
    <div className="glass-card p-4 md:p-8 rounded-[2.5rem] border border-white/10 h-full flex flex-col items-center">
      <h3 className="text-2xl font-bold flex justify-center gap-2 items-center mb-2 text-white">
        <Puzzle className="text-blue-400" /> Love Wordle <span className="text-xs bg-pink-500 text-white px-2 py-1 rounded-full">New!</span>
      </h3>
      
      <p className="text-sm text-gray-300 mb-4">Guess the romantic word in 6 tries 🧠❤️</p>

      {/* Grid */}
      <div className="grid grid-rows-6 gap-2 mb-4">
        {[...Array(MAX_GUESSES)].map((_, rowIndex) => {
           const isCurrentRow = rowIndex === guesses.length;
           const guess = guesses[rowIndex] || (isCurrentRow ? currentGuess : '');
           
           return (
             <motion.div 
               key={rowIndex} 
               className={`grid grid-cols-5 gap-2 ${isCurrentRow && shake ? 'animate-shake' : ''}`}
               animate={isCurrentRow && shake ? { x: [-5, 5, -5, 5, 0] } : {}}
             >
                {[...Array(WORD_LENGTH)].map((_, colIndex) => {
                  const char = guess[colIndex] || '';
                  const status = !isCurrentRow && guesses[rowIndex] 
                      ? getLetterStatus(char, colIndex, guesses[rowIndex])
                      : 'bg-white/5 border-white/10';
                      
                  return (
                    <div 
                      key={colIndex}
                      className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center font-bold text-lg md:text-xl rounded-lg border-2 uppercase transition-colors duration-500 ${status}`}
                    >
                      {char}
                    </div>
                  );
                })}
             </motion.div>
           );
        })}
      </div>

      {/* Keyboard */}
      <div className="w-full max-w-sm space-y-2">
         {keys.map((row, i) => (
           <div key={i} className="flex justify-center gap-1">
             {row.map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    if (key === 'ENTER') handleSubmit();
                    else if (key === 'DEL') handleBackspace();
                    else handleType(key);
                  }}
                  disabled={gameOver}
                  className={`px-2 py-3 md:px-3 md:py-3 rounded-lg text-xs md:text-sm font-bold transition active:scale-95 ${
                    key === 'ENTER' || key === 'DEL' ? 'bg-gray-600 text-white w-14' : 'bg-white/20 text-white w-8 md:w-10'
                  } hover:bg-white/40 disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {key === 'DEL' ? '⌫' : key}
                </button>
             ))}
           </div>
         ))}
      </div>

      {/* Result Msg */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
             className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 rounded-[2.5rem]"
          >
             <div className="bg-white text-gray-900 p-6 rounded-2xl text-center shadow-2xl max-w-xs mx-4">
               <h4 className="text-2xl font-bold mb-2">
                 {hasWon ? "You Genius! 😭🧠" : "Oops! 🥺"}
               </h4>
               <p className="mb-4">
                  The word was <span className="font-bold text-pink-600">{targetWord}</span>
               </p>
               <button
                 onClick={initGame}
                 className="flex items-center justify-center gap-2 bg-pink-500 text-white px-6 py-2 rounded-full font-bold hover:bg-pink-600 transition w-full"
               >
                 <RotateCcw size={18} /> Play Again
               </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default LoveWordle;
