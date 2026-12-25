import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { valentineData } from '../../data/valentineData';
import confetti from 'canvas-confetti';

const LoveQuiz = () => {
  const questions = valentineData.games?.quiz || [];
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null); // true, false, or null

  const handleAnswer = (index) => {
    setSelectedOption(index);
    const correct = questions[currentQuestion].correct === index;
    setIsCorrect(correct);

    if (correct) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
      setScore(score + 1);
    }

    // Delay next question
    setTimeout(() => {
      const nextQuestion = currentQuestion + 1;
      if (nextQuestion < questions.length) {
        setCurrentQuestion(nextQuestion);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        setShowScore(true);
      }
    }, 1500);
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedOption(null);
    setIsCorrect(null);
  };

  if (!questions.length) return null;

  return (
    <div className="glass-card p-6 sm:p-10 rounded-[2rem] max-w-2xl mx-auto flex flex-col items-center justify-center text-center">
      <h3 className="text-2xl font-serif font-bold flex gap-2 items-center mb-6 text-[#2d1b2e]">
        <HelpCircle className="text-pink-500" /> Love Quiz <span className="text-xs bg-pink-500 px-2.5 py-0.5 rounded-full text-white">Hinglish</span>
      </h3>

      {showScore ? (
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="space-y-6"
        >
          <p className="text-lg text-gray-600">Tumhara Score</p>
          <div className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">
            {score} / {questions.length}
          </div>
          <p className="text-xl font-medium text-[#2d1b2e]">
            {score === questions.length ? "Waah! Tum toh Harsh ko poora jaanti ho 😭❤️ (Reward: Free Coffee Date ☕)" : score > questions.length / 2 ? "Kaafi sahi hai... par aur dates chahiye humko 😤💖" : "Arre yaar... thoda aur dhyaan do mujhpe 💀❤️"}
          </p>
          <button 
            onClick={restartQuiz}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold shadow hover:opacity-95 transition mx-auto"
          >
             <RotateCcw size={18} /> Play Again
          </button>
        </motion.div>
      ) : (
        <div className="w-full">
          <div className="mb-8 min-h-[4rem]">
             <span className="text-xs font-bold tracking-widest text-pink-500 uppercase">Question {currentQuestion + 1}/{questions.length}</span>
             <h4 className="text-xl md:text-2xl font-serif font-semibold mt-2 text-[#2d1b2e]">
               {questions[currentQuestion].question}
             </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {questions[currentQuestion].options.map((option, index) => {
               let btnClass = "bg-pink-50/80 hover:bg-pink-100 border-pink-200 text-[#2d1b2e]";
               if (selectedOption !== null && index === selectedOption) {
                  btnClass = isCorrect ? "bg-green-100 border-green-500 text-green-800" : "bg-red-100 border-red-400 text-red-700";
               } else if (selectedOption !== null && index === questions[currentQuestion].correct) {
                  btnClass = "bg-green-100 border-green-500 text-green-800"; // Show correct answer always
               }

               return (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedOption !== null}
                  className={`py-3 px-4 rounded-xl border transition duration-300 text-sm md:text-base font-medium flex items-center justify-center gap-2 ${btnClass}`}
                >
                  {option}
                  {selectedOption === index && isCorrect && <CheckCircle size={16} />}
                  {selectedOption === index && !isCorrect && <XCircle size={16} />}
                </button>
               );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoveQuiz;
