import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { valentineData } from '../../data/valentineData';

const RedGreenFlag = () => {
  const [flagReveal, setFlagReveal] = useState(null);

  const pickFlag = () => {
    const flags = valentineData.games?.flagGame || [];
    if (flags.length === 0) return;
    const random = flags[Math.floor(Math.random() * flags.length)];
    setFlagReveal(random);
  };

  return (
    <div className="glass-card p-8 md:p-10 rounded-[2.5rem] border border-white/10 h-full flex flex-col justify-between">
      <div>
        <h3 className="text-2xl font-bold flex justify-center gap-2 items-center mb-4 text-white">
          <CheckCircle2 className="text-green-400" /> Green Flag
          <span className="text-gray-400 mx-2 text-sm">vs</span>
          <XCircle className="text-red-400" /> Red Flag
        </h3>

        <p className="text-gray-300 mb-6">
          Click to reveal a random situation 😭
        </p>

        {!flagReveal && (
             <button
                onClick={pickFlag}
                className="px-8 py-3 rounded-full bg-gradient-to-r from-green-500 to-red-500 hover:opacity-90 transition font-bold shadow-xl text-white w-full"
              >
                Reveal Situation 🔥
            </button>
        )}

        {flagReveal && (
          <motion.div
            key={flagReveal.text}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4"
          >
            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 min-h-[8rem] flex items-center justify-center">
                 <p className="text-xl font-serif text-white">
                    {flagReveal.text}
                </p>
            </div>

            <p
              className={`mt-4 text-xl font-bold ${
                flagReveal.type === "green" ? "text-green-400" : "text-red-400"
              }`}
            >
              {flagReveal.type === "green"
                ? "Green Flag 😭💚"
                : "Red Flag 💀🚩"}
            </p>
          </motion.div>
        )}
      </div>
      
       <div className="mt-6">
         {flagReveal && (
            <button
              onClick={pickFlag}
              className="text-sm text-gray-400 hover:text-white transition underline decoration-dotted"
            >
              Next Situation ➡️
            </button>
         )}
      </div>

    </div>
  );
};

export default RedGreenFlag;
