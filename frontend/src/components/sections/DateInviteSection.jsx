import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, Film, Car, MapPin, IceCream, Star, Calendar, Download } from 'lucide-react';
import confetti from 'canvas-confetti';

const dateOptions = [
  { id: 'cafe', title: 'Cute Cafe ☕', icon: Coffee, color: 'from-orange-400 to-amber-500' },
  { id: 'movie', title: 'Movie Date 🎬', icon: Film, color: 'from-red-500 to-rose-600' },
  { id: 'drive', title: 'Late Night Drive 🚗', icon: Car, color: 'from-blue-500 to-indigo-600' },
  { id: 'walk', title: 'Ice Cream Walk 🍦', icon: IceCream, color: 'from-pink-400 to-purple-500' },
  { id: 'surprise', title: 'Harsh’s Choice 😈', icon: Star, color: 'from-purple-600 to-indigo-600' },
];

const DateInviteSection = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [ticketGenerated, setTicketGenerated] = useState(false);

  const generateTicket = (date) => {
    setSelectedDate(date);
    setTicketGenerated(true);
    confetti();
  };

  const downloadTicket = () => {
    const ticketElement = document.getElementById('date-ticket');
    if (ticketElement) {
        import('html2canvas').then(({ default: html2canvas }) =>
          html2canvas(ticketElement, { backgroundColor: null }).then((canvas) => {
            const link = document.createElement('a');
            link.download = `Date_Invite_${selectedDate.id}.png`;
            link.href = canvas.toDataURL();
            link.click();
          })
        );
    }
  };

  return (
    <section className="py-20 px-4 md:px-10 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-serif text-white mb-4">Choose Our First Date 😌💖</h2>
        <p className="text-gray-400">Where are we going? You decide.</p>
      </div>

      <AnimatePresence mode="wait">
        {!ticketGenerated ? (
          <motion.div 
             key="selection"
             initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
             className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            {dateOptions.map((date) => (
              <motion.button
                key={date.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => generateTicket(date)}
                className={`group relative overflow-hidden rounded-[2rem] p-6 aspect-square flex flex-col items-center justify-center gap-4 bg-white/5 border border-white/10 hover:border-white/30 transition-all`}
              >
                 <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-br ${date.color}`} />
                 <div className={`p-4 rounded-full bg-gradient-to-br ${date.color} shadow-lg text-white`}>
                     <date.icon size={32} />
                 </div>
                 <p className="font-bold text-white text-lg">{date.title}</p>
                 <span className="text-xs text-gray-500 uppercase tracking-widest font-bold opacity-0 group-hover:opacity-100 transition-opacity">Select</span>
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            key="ticket"
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
             className="flex flex-col items-center"
          >
             {/* THE TICKET */}
             <div id="date-ticket" className="bg-white text-gray-900 rounded-[2rem] p-8 md:p-10 max-w-sm w-full shadow-2xl relative overflow-hidden border-4 border-dashed border-gray-300">
                <div className={`absolute top-0 left-0 w-full h-4 bg-gradient-to-r ${selectedDate.color}`} />
                
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <p className="text-gray-500 text-xs uppercase tracking-widest font-bold">OFFICIAL INVITATION</p>
                        <h3 className="text-3xl font-extrabold text-gray-900 mt-1">{selectedDate.title}</h3>
                    </div>
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${selectedDate.color} text-white shadow-md`}>
                        <selectedDate.icon size={24} />
                    </div>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-3 text-gray-600">
                         <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-pink-500"><Calendar size={14} /></div>
                         <p className="font-medium">Date: <span className="font-bold text-gray-900">Whenever you&apos;re free 😌</span></p>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                         <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-blue-500"><MapPin size={14} /></div>
                         <p className="font-medium">Location: <span className="font-bold text-gray-900">Harsh&apos;s Heart</span></p>
                    </div>
                </div>

                <div className="border-t border-dashed border-gray-300 pt-6 flex justify-between items-end">
                     <div>
                         <p className="text-xs text-gray-400 font-mono">ADMIT ONE • VIP PASS</p>
                         <p className="font-script text-2xl text-pink-600 mt-2">Harsh & Her ❤️</p>
                     </div>
                     <div className="w-16 h-16 bg-gray-900 rounded-lg flex items-center justify-center">
                         <span className="text-white font-mono text-xs text-center leading-none">SCAN<br/>ME</span>
                     </div>
                </div>
             </div>

             <div className="flex gap-4 mt-8">
                 <button 
                   onClick={() => setTicketGenerated(false)} 
                   className="px-6 py-3 rounded-full text-white/70 hover:bg-white/10 transition"
                 >
                     Choose Different Date
                 </button>
                 <button 
                   onClick={downloadTicket}
                   className="px-8 py-3 bg-white text-gray-900 rounded-full font-bold shadow-lg hover:scale-105 transition flex items-center gap-2"
                 >
                     <Download size={18} /> Save Ticket
                 </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default DateInviteSection;
