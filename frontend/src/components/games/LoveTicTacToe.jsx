import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, RotateCcw, Swords,  } from 'lucide-react';
import confetti from 'canvas-confetti';

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

const LoveTicTacToe = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true); // X is User, O is AI
  const [winner, setWinner] = useState(null);
  const [isAiThinking, setIsHarshThinking] = useState(false);

  // Sound effects (optional, but good for feedback)
  // const playSound = (type) => { ... } 

  useEffect(() => {
    checkWinner();
  }, [board]);

  // AI Turn Logic
  useEffect(() => {
    if (!isXNext && !winner && !isAiThinking) {
      const timer = setTimeout(() => {
        makeAiMove();
      }, 800); // 800ms delay for realism
      return () => clearTimeout(timer);
    }
  }, [isXNext, winner, isAiThinking]);

  const checkWinner = () => {
    for (let combo of WINNING_COMBINATIONS) {
      const [a, b, c] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        setWinner(board[a]);
        if (board[a] === 'X') { // X is Heart (User)
             confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#ec4899', '#ffffff'] });
        }
        return;
      }
    }
    if (!board.includes(null) && !winner) setWinner('Draw');
  };

  const makeAiMove = () => {
    setIsHarshThinking(true);
    let move = -1;
    const availableMoves = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);

    if (availableMoves.length === 0) return;

    // 1. Try to WIN
    move = findBestMove('O');
    
    // 2. Block Opponent (X)
    if (move === -1) move = findBestMove('X');

    // 3. Take Center
    if (move === -1 && board[4] === null) move = 4;

    // 4. Random available move
    if (move === -1) {
       move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    if (move !== -1) {
        const newBoard = [...board];
        newBoard[move] = 'O';
        setBoard(newBoard);
        setIsXNext(true); // Pass turn back to user
    }
    setIsHarshThinking(false);
  };

  const findBestMove = (player) => {
    for (let combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        // Check if 2 squares are filled by 'player' and the 3rd is empty
        if (board[a] === player && board[b] === player && board[c] === null) return c;
        if (board[a] === player && board[c] === player && board[b] === null) return b;
        if (board[b] === player && board[c] === player && board[a] === null) return a;
    }
    return -1;
  };

  const handleClick = (index) => {
    if (winner || board[index] || !isXNext) return; // Prevent clicking during AI turn

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setIsXNext(false);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setIsHarshThinking(false);
  };

  const renderSquare = (index) => {
    return (
      <button
        onClick={() => handleClick(index)}
        className="w-20 h-20 md:w-24 md:h-24 bg-pink-50/90 border-2 border-pink-200 rounded-xl flex items-center justify-center text-4xl transition hover:bg-pink-100 relative overflow-hidden"
        disabled={winner || board[index] || !isXNext}
      >
        <AnimatePresence>
          {board[index] === 'X' && (
            <motion.div initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
              <Heart className="text-pink-500 fill-pink-500 drop-shadow-[0_0_10px_rgba(236,72,153,0.8)]" size={40} />
            </motion.div>
          )}
          {board[index] === 'O' && (
             <motion.div initial={{ scale: 0, rotate: 45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
               <X className="text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.8)]" size={48} />
             </motion.div>
          )}
        </AnimatePresence>
      </button>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="flex justify-between w-full max-w-sm mb-6 items-center bg-white/85 px-6 py-3 rounded-full border border-pink-200 shadow-sm">
          <div className={`flex items-center gap-2 ${isXNext ? 'opacity-100 scale-110' : 'opacity-50'} transition duration-300`}>
              <Heart size={20} className="text-pink-500 fill-pink-500" />
              <span className="font-bold text-[#2d1b2e]">Mtto</span>
          </div>
          <div className="text-pink-400 text-xs font-mono font-bold">VS</div>
          <div className={`flex items-center gap-2 ${!isXNext ? 'opacity-100 scale-110' : 'opacity-50'} transition duration-300`}>
              <span className="font-bold text-[#2d1b2e]">Harsh</span>
              <Heart size={20} className="text-purple-500" />
          </div>
      </div>

      <div className="glass-card p-6 md:p-8 rounded-[2rem] relative">
          
          {/* Winner Overlay */}
          <AnimatePresence>
            {winner && (
                <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm rounded-[2rem] flex flex-col items-center justify-center"
                >
                    <motion.div 
                        initial={{ scale: 0.5, y: 20 }} animate={{ scale: 1, y: 0 }}
                        className="bg-white text-gray-900 p-6 rounded-2xl text-center shadow-2xl border-4 border-pink-500"
                    >
                         <h3 className="text-3xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-rose-500">
                             {winner === 'Draw' ? "Tie Ho Gaya! 🤝" : winner === 'X' ? "Mtto Jeet Gayi! 💖" : "Harsh Jeet Gaya! 💜"}
                         </h3>
                         <p className="text-gray-600 text-sm mb-4 px-2">
                             {winner === 'X' ? "Reward: Harsh owes you a Late Night Drive 🚗✨" : winner === 'O' ? "Koi baat nahi, ek aur try! 🥺" : "Dono barabar smart hain 😌"}
                         </p>
                         <button 
                             onClick={resetGame}
                             className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-2 rounded-full font-bold hover:opacity-95 transition"
                         >
                             Play Again
                         </button>
                    </motion.div>
                </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-3 gap-3">
            {board.map((_, i) => (
                <React.Fragment key={i}>
                    {renderSquare(i)}
                </React.Fragment>
            ))}
          </div>
      </div>

      <div className="mt-8">
           {!winner && (
               <p className="text-pink-600 font-medium text-sm">
                   {isXNext ? "Tumhari baari Mtto..." : "Harsh soch raha hai... 🤔"}
               </p>
           )}
      </div>
    </div>
  );
};

export default LoveTicTacToe;
