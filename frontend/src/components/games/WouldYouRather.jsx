
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dice5, User, Cpu } from 'lucide-react';
import { valentineData } from '../../data/valentineData';

const WouldYouRather = () => {
  const [wyrQuestion, setWyrQuestion] = useState('');
  const [wyrAnswer, setWyrAnswer] = useState('');
  const [aiChoice, setAiChoice] = useState('');
  const [result, setResult] = useState('');

  const generateWYR = () => {
    const questions = valentineData.games?.wyrQuestions || [];
    if (questions.length === 0) return;
    const random = questions[Math.floor(Math.random() * questions.length)];
    setWyrQuestion(random);
    setWyrAnswer("");
    setAiChoice("");
    setResult("");
  };

  const handleChoice = (choice) => {
    setWyrAnswer(choice);
    
    // Simulate AI thinking
    setTimeout(() => {
        const options = ["Option 1 😭", "Option 2 😭"];
        // Random AI choice for now
        const harshChoice = options[Math.floor(Math.random() * options.length)];
        setAiChoice(harshChoice);
        
        if (choice === harshChoice) {
            setResult("It's a Match! ❤️ We think alike!");
        } else {
            setResult("Opposites attract? 😤😂");
        }
    }, 800);
  };

  return (
    <div className="glass-card p-6 sm:p-10 rounded-[2rem] max-w-xl mx-auto flex flex-col justify-between text-center">
      <div>
        <h3 className="text-2xl font-serif font-bold flex justify-center gap-2 items-center mb-3 text-[#2d1b2e]">
          <Dice5 className="text-pink-500" /> Would You Rather?
        </h3>

        <p className="text-gray-600 mb-6 font-medium text-sm sm:text-base">
             Mtto vs Harsh: Kya hum dono ki choice match hoti hai? 🤔
        </p>
        
        {/* Initial Button if no question */}
        {!wyrQuestion && (
             <button
              onClick={generateWYR}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-95 transition font-bold shadow-lg text-white w-full"
            >
              Start Game 🎲
            </button>
        )}
        
        {wyrQuestion && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              key={wyrQuestion}
            >
                 <p className="text-xl font-serif text-[#2d1b2e] mb-8 min-h-[4rem] flex items-center justify-center">
                {wyrQuestion}
              </p>
              
               <div className="flex flex-col gap-4">
                <button
                  onClick={() => handleChoice("Option 1 😭")}
                  disabled={!!wyrAnswer}
                  className={`px-6 py-4 rounded-xl border transition font-bold relative overflow-hidden ${wyrAnswer === "Option 1 😭" ? "bg-pink-500 border-pink-500 text-white" : "bg-pink-50/90 hover:bg-pink-100 border-pink-200 text-[#2d1b2e]"}`}
                >
                  <span className="relative z-10">Option 1</span>
                  {aiChoice === "Option 1 😭" && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs bg-white text-pink-600 border border-pink-200 px-2 py-1 rounded-full font-bold flex items-center gap-1">
                          <Cpu size={12} /> Harsh
                      </motion.div>
                  )}
                  {wyrAnswer === "Option 1 😭" && (
                       <div className="absolute left-4 top-1/2 -translate-y-1/2 text-xs bg-white/25 px-2 py-1 rounded-full flex items-center gap-1">
                          <User size={12} /> Mtto
                       </div>
                  )}
                </button>

                <button
                  onClick={() => handleChoice("Option 2 😭")}
                  disabled={!!wyrAnswer}
                   className={`px-6 py-4 rounded-xl border transition font-bold relative overflow-hidden ${wyrAnswer === "Option 2 😭" ? "bg-pink-500 border-pink-500 text-white" : "bg-pink-50/90 hover:bg-pink-100 border-pink-200 text-[#2d1b2e]"}`}
                >
                   <span className="relative z-10">Option 2</span>
                   {aiChoice === "Option 2 😭" && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs bg-white text-pink-600 border border-pink-200 px-2 py-1 rounded-full font-bold flex items-center gap-1">
                          <Cpu size={12} /> Harsh
                      </motion.div>
                  )}
                   {wyrAnswer === "Option 2 😭" && (
                       <div className="absolute left-4 top-1/2 -translate-y-1/2 text-xs bg-white/25 px-2 py-1 rounded-full flex items-center gap-1">
                          <User size={12} /> Mtto
                       </div>
                  )}
                </button>
              </div>

               {/* RESULT */}
               {result && (
                   <motion.div 
                     initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                     className="mt-6 p-4 bg-pink-50 rounded-xl border border-pink-200"
                   >
                       <p className="text-lg font-bold text-pink-700">{result}</p>
                   </motion.div>
               )}

            </motion.div>
        )}
      </div>

      <div className="mt-6">
         {wyrQuestion && (
            <button
              onClick={generateWYR}
              className="text-sm text-pink-600 hover:text-pink-700 font-semibold transition underline decoration-dotted"
            >
              Next Question ➡️
            </button>
         )}
      </div>
    </div>
  );
};

export default WouldYouRather;
