import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Coffee, Film, Car, MapPin, IceCream, Star, Calendar, Copy, CheckCircle, ArrowRight } from 'lucide-react';
import { valentineData } from '../data/valentineData';
import confetti from 'canvas-confetti';

const iconMap = {
  Coffee: Coffee,
  Film: Film,
  Car: Car,
  IceCream: IceCream,
  Star: Star
};

const DateSelection = () => {
  const navigate = useNavigate();
  const { dateThemes } = valentineData;
  // Convert object to array for mapping
  const dateOptions = Object.entries(dateThemes).map(([code, theme]) => ({
    ...theme,
    code, // Store the code (key) in the object
    icon: iconMap[theme.icon] || Star // Map string to component
  }));

  const [selectedDate, setSelectedDate] = useState(null);
  const [ticketGenerated, setTicketGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateTicket = (date) => {
    setSelectedDate(date);
    setTicketGenerated(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FF69B4', '#FFD700', '#ffffff'] 
    });
  };

  const copyToClipboard = () => {
    if (selectedDate) {
        navigator.clipboard.writeText(selectedDate.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDone = () => {
      navigate('/final');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Background Ambience */}
      <div className="gradient-bg absolute inset-0" />
      <div className="grain-overlay absolute inset-0" />
      
      <div className="relative z-10 w-full max-w-4xl">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-5xl font-serif text-white mb-4">Choose Our First Date 😌💖</h2>
          <p className="text-gray-300 text-lg">Pick a vibe. This unlocks your next surprise.</p>
        </div>

        <AnimatePresence mode="wait">
          {!ticketGenerated ? (
            <motion.div 
               key="selection"
               initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
               className="grid grid-cols-2 md:grid-cols-3 gap-6"
            >
              {dateOptions.map((date) => (
                <motion.button
                  key={date.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => generateTicket(date)}
                  className={`group relative overflow-hidden rounded-[2rem] p-6 aspect-square flex flex-col items-center justify-center gap-4 bg-white/5 border border-white/10 hover:border-white/30 transition-all backdrop-blur-md`}
                >
                   <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-br ${date.color}`} />
                   <div className={`p-4 rounded-full bg-gradient-to-br ${date.color} shadow-lg text-white group-hover:scale-110 transition-transform`}>
                       <date.icon size={32} />
                   </div>
                   <p className="font-bold text-white text-lg">{date.title}</p>
                   <span className="text-xs text-gray-400 uppercase tracking-widest font-bold opacity-0 group-hover:opacity-100 transition-opacity">Select Me</span>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="ticket"
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
               className="flex flex-col items-center"
            >
               {/* THE TICKET WITH CODE */}
               <div id="date-ticket" className="bg-white text-gray-900 rounded-[2.5rem] p-8 md:p-12 max-w-md w-full shadow-2xl relative overflow-hidden border-4 border-dashed border-gray-300">
                  <div className={`absolute top-0 left-0 w-full h-6 bg-gradient-to-r ${selectedDate.color}`} />
                  
                  <div className="flex justify-between items-start mb-8">
                      <div>
                          <p className="text-gray-500 text-xs uppercase tracking-widest font-bold">OFFICIAL INVITATION</p>
                          <h3 className="text-3xl font-extrabold text-gray-900 mt-1">{selectedDate.title}</h3>
                      </div>
                      <div className={`p-4 rounded-2xl bg-gradient-to-br ${selectedDate.color} text-white shadow-md`}>
                          <selectedDate.icon size={32} />
                      </div>
                  </div>

                  <div className="space-y-6 mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-200">
                      <div className="flex items-center gap-3 text-gray-700">
                           <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-pink-500 shadow-sm"><Calendar size={18} /></div>
                           <div>
                               <p className="text-xs text-gray-500 uppercase font-bold">DATE</p>
                               <p className="font-bold text-lg">Whenever you're free 😌</p>
                           </div>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700">
                           <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-blue-500 shadow-sm"><MapPin size={18} /></div>
                           <div>
                               <p className="text-xs text-gray-500 uppercase font-bold">LOCATION</p>
                               <p className="font-bold text-lg">Harsh's Heart (and the cafe)</p>
                           </div>
                      </div>
                  </div>

                  <div className="border-t-2 border-dashed border-gray-300 pt-6">
                       <p className="text-center text-gray-500 text-sm font-bold uppercase tracking-widest mb-4">Secret Access Key</p>
                       
                       <div className="bg-gray-900 text-white rounded-xl p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-gray-800 transition group" onClick={copyToClipboard}>
                           <code className="text-xl font-mono tracking-widest text-yellow-400 font-bold">{selectedDate.code}</code>
                           <div className="bg-white/10 p-2 rounded-lg">
                               {copied ? <CheckCircle size={20} className="text-green-400" /> : <Copy size={20} className="text-gray-400 group-hover:text-white" />}
                           </div>
                       </div>
                       <p className="text-center text-xs text-gray-400 mt-2">Tap to copy. You'll need this.</p>
                  </div>
               </div>

               <div className="flex flex-col gap-4 mt-8 w-full max-w-md">
                   <button 
                     onClick={handleDone}
                     className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full text-white font-bold text-xl shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2 animate-bounce-slow"
                   >
                       I Copied the Code, Let's Go! 🚀 <ArrowRight />
                   </button>
                   <button 
                     onClick={() => setTicketGenerated(false)} 
                     className="text-gray-400 hover:text-white text-sm"
                   >
                       Change Date Choice 
                   </button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default DateSelection;
