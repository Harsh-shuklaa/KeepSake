import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { valentineData } from '../data/valentineData';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

const LoveQuizPage = () => {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Fallback data if entranceQuiz is not yet in valentineData during hot-reload
  const questions = valentineData.entranceQuiz || [
    { question: "Fav Color?", options: ["Blue", "Black", "Red"], correct: 1 },
    { question: "Fav Food?", options: ["Pizza", "Biryani", "Burger"], correct: 1 },
    { question: "Dream Date?", options: ["Club", "Drive", "Beach"], correct: 1 }
  ];

  const handleOptionClick = (index) => {
    if (isAnswered) return;
    
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === questions[currentQuestion].correct) {
      setScore(prev => prev + 1);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    } else {
        // Shake effect or error sound could go here
    }

    // Auto advance after 1.5s
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setSelectedOption(null);
        setIsAnswered(false);
      } else {
        setShowSummary(true);
      }
    }, 1500);
  };

  const handleNext = () => {
      navigate('/date-selection');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-black text-white flex items-center justify-center p-4 overflow-hidden relative"
    >
      {/* Background */}
      <div className="gradient-bg absolute inset-0 opacity-40" />
      <div className="grain-overlay absolute inset-0 opacity-20" />

      <div className="relative z-10 max-w-2xl w-full">
        <AnimatePresence mode="wait">
          {!showSummary ? (
            <motion.div
              key={`question-${currentQuestion}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="bg-white/10 backdrop-blur-lg border border-white/20 p-8 md:p-12 rounded-[2.5rem] shadow-2xl"
            >
              <div className="mb-6 flex justify-between items-center text-gray-400 text-sm font-bold tracking-widest uppercase">
                  <span>Question {currentQuestion + 1}/{questions.length}</span>
                  <span>Prove your love 🧐</span>
              </div>

              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-8 leading-tight">
                {questions[currentQuestion].question}
              </h2>

              <div className="space-y-4">
                {questions[currentQuestion].options.map((option, index) => {
                  const isSelected = selectedOption === index;
                  const isCorrect = index === questions[currentQuestion].correct;
                  
                  // Styles based on state
                  let btnStyle = "bg-white/5 hover:bg-white/10 border-white/10";
                  if (isAnswered) {
                      if (isCorrect) btnStyle = "bg-green-500/20 border-green-500 text-green-300";
                      else if (isSelected) btnStyle = "bg-red-500/20 border-red-500 text-red-300";
                      else if (index === questions[currentQuestion].correct) btnStyle = "bg-green-500/20 border-green-500 text-green-300"; // Reveal correct
                      else btnStyle = "bg-white/5 opacity-50";
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => handleOptionClick(index)}
                      className={`w-full p-5 rounded-2xl border text-left text-lg font-medium transition-all duration-300 flex justify-between items-center ${btnStyle}`}
                      disabled={isAnswered}
                    >
                      {option}
                      {isAnswered && isCorrect && <CheckCircle size={24} className="text-green-400" />}
                      {isAnswered && isSelected && !isCorrect && <XCircle size={24} className="text-red-400" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
               key="summary"
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="text-center"
            >
               <div className="glass-card p-10 rounded-[3rem] mb-8">
                   <h2 className="text-5xl font-serif font-bold mb-4">
                       {score === questions.length ? "Perfect Score! 😭❤️" : "Good Enough! 😂"}
                   </h2>
                   <p className="text-xl text-gray-300 mb-8">
                       {score === questions.length 
                           ? "You imply know me inside out. I'm impressed." 
                           : `You got ${score}/${questions.length}. I'll teach you the rest later.`}
                   </p>
                   <div className="text-6xl mb-4">
                        {score === questions.length ? "🏆" : "🙂"}
                   </div>
               </div>

               <button
                 onClick={handleNext}
                 className="bg-white text-black px-10 py-4 rounded-full text-xl font-bold shadow-2xl hover:scale-105 transition flex items-center gap-2 mx-auto"
               >
                   Next Surprise <ArrowRight />
               </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default LoveQuizPage;
