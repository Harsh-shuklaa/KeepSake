import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Trophy, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

const DiceIcon = ({ value, className }) => {
  const icons = [Dice1, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
  const Icon = icons[value] || Dice1;
  return <Icon className={className} size={64} />;
};

const LoveDiceDuel = () => {
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [playerRoll, setPlayerRoll] = useState(1);
  const [aiRoll, setAiRoll] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [message, setMessage] = useState("Roll to beat Harsh! 🎲");
  const [rounds, setRounds] = useState(0);
  const MAX_ROUNDS = 5;

  const rollDice = () => {
    if (rolling || rounds >= MAX_ROUNDS) return;

    setRolling(true);
    setMessage("Rolling... 🤞");

    let counter = 0;
    const interval = setInterval(() => {
      setPlayerRoll(Math.ceil(Math.random() * 6));
      setAiRoll(Math.ceil(Math.random() * 6));
      counter++;
      if (counter > 10) {
        clearInterval(interval);
        finalizeRoll();
      }
    }, 100);
  };

  const finalizeRoll = () => {
    const pRoll = Math.ceil(Math.random() * 6);
    const aRoll = Math.ceil(Math.random() * 6);
    
    setPlayerRoll(pRoll);
    setAiRoll(aRoll);
    setRolling(false);
    setRounds(prev => prev + 1);

    if (pRoll > aRoll) {
      setPlayerScore(prev => prev + 1);
      setMessage("You won this round! 🎉");
    } else if (aRoll > pRoll) {
      setAiScore(prev => prev + 1);
      setMessage("Harsh won this round! 😈");
    } else {
      setMessage("It's a tie! 🤝");
    }

    if (rounds + 1 === MAX_ROUNDS) {
        setTimeout(declareWinner, 1000);
    }
  };

  const declareWinner = () => {
      if (playerScore > aiScore) {
          setMessage("YOU WON THE MATCH! 😭❤️🏆");
          confetti();
      } else if (aiScore > playerScore) {
          setMessage("Harsh Wins! Better luck next time 😜");
      } else {
           // Should be rare if logic is correct for checking scores AFTER update, 
           // but technically state updates are async so might need a useEffect or logic adjustment.
           // For simplicity in this step, we'll just check current state + pending update logic implication
           // Actually, best to do this in a useEffect or just let the user see the final score.
           setMessage("Game Over!");
      }
  };
  
  // Adjusted logic to check winner properly based on final scores
  // Effect to check game over
  React.useEffect(() => {
      if (rounds === MAX_ROUNDS && !rolling) {
          if (playerScore > aiScore) {
              setMessage("YOU WON THE GAME! 🏆😭❤️");
              confetti();
          } else if (aiScore > playerScore) {
              setMessage("Harsh Wins! 😈 Try again?");
          } else {
              setMessage("It's a Draw! 🤝 Soulmates fr.");
          }
      }
  }, [rounds, rolling, playerScore, aiScore]);

  const resetGame = () => {
    setPlayerScore(0);
    setAiScore(0);
    setRounds(0);
    setMessage("Roll to beat Harsh! 🎲");
  };

  return (
    <div className="glass-card p-6 sm:p-10 rounded-[2rem] max-w-xl mx-auto flex flex-col items-center text-center">
      <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d1b2e] mb-2 flex items-center gap-2">
        <Trophy className="text-amber-500" /> Dice Duel
      </h3>
      <p className="text-pink-600 mb-6 text-sm sm:text-base">Best of 5 Rounds • Jo jeeta uski 1 wish poori! 🎲</p>

      {/* Scoreboard */}
      <div className="flex justify-between w-full max-w-sm bg-pink-50/90 border border-pink-200 rounded-2xl p-4 mb-8">
        <div className="text-center">
          <p className="text-gray-500 text-xs uppercase font-bold">Mtto</p>
          <p className="text-3xl font-bold text-pink-600">{playerScore}</p>
        </div>
        <div className="text-center flex flex-col justify-center">
            <p className="text-gray-400 font-mono text-xs">ROUND</p>
            <p className="text-xl text-[#2d1b2e] font-bold">{rounds}/{MAX_ROUNDS}</p>
        </div>
        <div className="text-center">
          <p className="text-gray-500 text-xs uppercase font-bold">Harsh</p>
          <p className="text-3xl font-bold text-purple-600">{aiScore}</p>
        </div>
      </div>

      {/* Dice Area */}
      <div className="flex justify-center gap-8 md:gap-16 mb-8 items-center">
        <div className="flex flex-col items-center gap-2">
           <motion.div 
             animate={rolling ? { rotate: [0, 360], scale: [1, 1.2, 1] } : {}}
             transition={{ duration: 0.5 }}
             className="bg-white text-pink-500 rounded-xl p-2 shadow-md border border-pink-200"
           >
              <DiceIcon value={playerRoll} className="w-16 h-16 md:w-20 md:h-20" />
           </motion.div>
           <p className="text-sm font-bold text-pink-600">Mtto</p>
        </div>

        <div className="text-2xl font-bold text-pink-300">VS</div>

        <div className="flex flex-col items-center gap-2">
           <motion.div 
             animate={rolling ? { rotate: [360, 0], scale: [1, 1.2, 1] } : {}}
             transition={{ duration: 0.5 }}
             className="bg-white text-purple-500 rounded-xl p-2 shadow-md border border-purple-200"
           >
              <DiceIcon value={aiRoll} className="w-16 h-16 md:w-20 md:h-20" />
           </motion.div>
           <p className="text-sm font-bold text-purple-600">Harsh</p>
        </div>
      </div>

      <div className="min-h-[3rem] mb-6">
          <p className="text-lg sm:text-xl font-bold text-[#2d1b2e]">{message}</p>
      </div>

      {rounds < MAX_ROUNDS ? (
        <button
          onClick={rollDice}
          disabled={rolling}
          className="px-10 py-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full text-white font-bold text-lg shadow-lg hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed w-full max-w-xs"
        >
          {rolling ? "Rolling..." : "Roll Dice 🎲"}
        </button>
      ) : (
        <button
          onClick={resetGame}
          className="px-10 py-4 bg-pink-100 border border-pink-300 rounded-full text-pink-700 font-bold text-lg shadow hover:bg-pink-200 transition flex items-center justify-center gap-2 w-full max-w-xs"
        >
          <RefreshCw size={20} /> Play Again
        </button>
      )}

    </div>
  );
};

export default LoveDiceDuel;
