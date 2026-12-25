import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, MessageCircle, Moon, Lock } from 'lucide-react';
import { valentineData } from '../data/valentineData';

// Sections
import AboutHarshSection from '../components/sections/AboutHarshSection';
import GallerySection from '../components/sections/GallerySection';
import CertificateSection from '../components/sections/CertificateSection';
import GamesSection from '../components/sections/GamesSection';
import ReasonsSection from '../components/sections/ReasonsSection'; 
import SecretCodeSection from '../components/sections/SecretCodeSection';
import FutureMemoriesSection from '../components/sections/FutureMemoriesSection';
import ParallaxSection from '../components/sections/ParallaxSection';
import FinalPageNavbar from '../components/FinalPageNavbar'; 

const FinalPage = () => {
  const [herName, setHerName] = useState('');
  const [heartClicks, setHeartClicks] = useState(0);
  const [showSecret, setShowSecret] = useState(false);
  const [compliment, setCompliment] = useState('');
  const [yesAccepted, setYesAccepted] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(true); // Open directly for easy access
  const [activeTheme, setActiveTheme] = useState(null); // Theme state
  const navigate = useNavigate();

  useEffect(() => {
    setHerName(localStorage.getItem('valentineName') || valentineData.herName);
  }, []);

  const handleHeartClick = () => {
    const newCount = heartClicks + 1;
    setHeartClicks(newCount);
    if (newCount === 7) {
      setShowSecret(true);
    }
  };

  const generateCompliment = () => {
    const random = valentineData.compliments[Math.floor(Math.random() * valentineData.compliments.length)];
    setCompliment(random);
  };

  const handleWhatsApp = () => {
    const phone = "919468121516";
    const text = `Hey Harsh... your surprise website was actually too cute 😭💖`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
  };

  /* -------------------------------------------------------------
     UNLOCK LOGIC (THEMED) handled in SecretCodeSection
     ------------------------------------------------------------- */


  /* -------------------------------------------------------------
     RENDER
     ------------------------------------------------------------- */
  if (!yesAccepted) { // This condition now controls the initial "Yayyyy!" page vs the locked content
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen text-[#2d1b2e] relative overflow-x-hidden"
      >
        
        {/* BACKGROUND ELEMENTS */}
        <div className="gradient-bg" />
        <div className="grain-overlay" />

        {/* 🧭 NAVIGATION BAR */}
        <FinalPageNavbar />

        {/* HEADER HERO */}
        <section id="hero" className="min-h-screen flex flex-col items-center justify-center text-center relative px-4 pt-20">
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
            className="mb-8 relative cursor-pointer"
            onClick={handleHeartClick}
          >
            <div className="relative">
               <Heart size={120} fill="#fb6f92" className="text-pink-500 animate-pulse-slow filter drop-shadow-[0_0_50px_rgba(251,111,146,0.8)]" />
               <Sparkles className="absolute -top-4 -right-4 text-yellow-300 animate-bounce" size={40} />
            </div>
            {heartClicks > 0 && heartClicks < 7 && (
              <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-lg text-pink-600 font-bold whitespace-nowrap">{7 - heartClicks} more clicks... 🥺</span>
            )}
          </motion.div>
          
          <div className="glass px-6 py-8 md:px-10 rounded-[2.5rem] border border-pink-200/70 shadow-xl max-w-4xl mx-auto">
             <motion.h1 
               initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
               className="text-6xl md:text-8xl font-serif font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 mb-4 leading-tight"
             >
               Yayyyy! 😭❤️
             </motion.h1>
             
             <motion.div
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
               className="space-y-2"
             >
                <p className="text-2xl md:text-3xl text-[#2d1b2e] font-medium">
                  You just made me the happiest person in the universe.
                </p>
                <p className="text-xl md:text-2xl text-pink-600 font-normal">
                  Welcome to your dedicated corner of the internet, <span className="font-bold underline decoration-wavy decoration-pink-400">{herName}</span>.
                </p>
             </motion.div>
          </div>
        </section>

        {/* LOVE LETTER */}
        <section id="letter" className="py-16 px-4 md:px-6 max-w-3xl mx-auto text-center space-y-8 scroll-mt-20">
          <div className="glass-card p-8 md:p-14 rounded-[2.5rem] relative">
            <Sparkles className="absolute top-8 left-8 text-yellow-300" />
            <Sparkles className="absolute bottom-8 right-8 text-yellow-300" />
            
            <h3 className="text-3xl font-serif mb-8 text-pink-600 font-bold">A Letter From Harsh 💌</h3>
            <div className="space-y-6 text-lg md:text-xl text-gray-700 font-normal leading-relaxed">
              {valentineData.loveLetter.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        </section>

        {/* GALLERY */}
        <div id="gallery" className="scroll-mt-20">
          <GallerySection />
        </div>

        {/* REASONS I LOVE YOU (FLIP CARDS) */}
        <div id="reasons" className="scroll-mt-20">
          <ReasonsSection />
        </div>

        {/* ABOUT HARSH */}
        <div id="about" className="py-16 bg-pink-50/50 scroll-mt-20">
          <h2 className="text-center text-3xl md:text-5xl font-serif text-[#2d1b2e] mb-10">Meet The Guy 😌💙</h2>
          <AboutHarshSection />
        </div>

        {/* FUTURE MEMORIES */}
        <div id="future" className="scroll-mt-20">
          <FutureMemoriesSection />
        </div>

        {/* CERTIFICATE */}
              <div id="certificate" className="scroll-mt-20">
                  <CertificateSection />
              </div>

              {/* GAME CENTER */}
              <div id="games" className="scroll-mt-20">
                  <GamesSection />
              </div>

              {/* FINAL CTA & EASTER EGGS */}
              <section className="py-20 text-center space-y-12">
                  
                  {/* Compliment Generator */}
                  <div className="space-y-4 min-h-[100px]">
                  <button 
                      onClick={generateCompliment}
                      className="px-6 py-2 rounded-full border border-pink-400 text-pink-600 bg-white/70 hover:bg-pink-50 transition text-sm uppercase tracking-widest font-semibold"
                  >
                      ✨ Generate Compliment ✨
                  </button>
                  
                  {compliment && (
                      <motion.p 
                      key={compliment}
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                      className="text-xl md:text-2xl font-serif text-[#2d1b2e]"
                      >
                      "{compliment}"
                      </motion.p>
                  )}
                  </div>
              
                  <h2 className="text-4xl text-[#2d1b2e] font-serif">Now it's your turn... 💖</h2>
                  
                  <div className="flex flex-col md:flex-row gap-6 justify-center items-center px-4">
                  <button 
                      onClick={() => setYesAccepted(true)} // This will now trigger the new themed page
                      className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-12 py-4 rounded-full text-xl font-bold shadow-xl hover:opacity-95 transition w-full md:w-auto"
                  >
                      Yes, Harsh 😭❤️
                  </button>
                  
                  <button 
                      onClick={handleWhatsApp}
                      className="bg-[#25D366] text-white px-12 py-4 rounded-full text-xl font-bold shadow-xl hover:bg-[#20bd5a] transition w-full md:w-auto flex items-center justify-center gap-3"
                  >
                      <MessageCircle /> Message Harsh 💬
                  </button>
                  </div>

                  <footer className="pt-20 text-gray-500 text-sm font-light relative">
            <p>Made with effort, not just love — Harsh 🤍</p>
            <p className="opacity-0 hover:opacity-100 transition-opacity duration-500 mt-2 text-xs">If you found this hidden line... you're officially my favorite 😭❤️</p>
            
            {/* SECRET MOON TRIGGER */}
            <button 
              onClick={() => navigate('/secret-moon')}
              className="mt-8 text-2xl animate-pulse hover:scale-125 transition-transform"
              title="Click the moon..."
            >
              🌙
            </button>
          </footer>
              </section>

        {/* SECRET POPUP */}
        <AnimatePresence>
          {showSecret && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
              onClick={() => setShowSecret(false)}
            >
              <motion.div 
                initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                className="bg-white text-gray-900 p-8 rounded-3xl text-center max-w-sm"
              >
                <h3 className="text-2xl font-bold mb-2">Secret Unlocked! 🔓</h3>
                <p className="text-gray-600">Okay you’re officially my favorite person now 😭❤️</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* YES ACCEPTED POPUP */}
        <AnimatePresence>
          {yesAccepted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
              onClick={() => setYesAccepted(false)}
            >
              <motion.div
                initial={{ scale: 0.6, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.6, y: 30 }}
                transition={{ type: "spring", bounce: 0.35 }}
                className="relative bg-gradient-to-br from-pink-100 via-white to-purple-100 text-gray-900 p-10 rounded-[2.5rem] text-center max-w-md w-full shadow-2xl border border-white"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-3xl font-extrabold mb-3 text-pink-600">
                  Certificate Unlocked 😭💍
                </h3>

                <p className="text-gray-700 font-medium text-lg">
                  Congratulations {herName}...
                </p>

                <p className="mt-2 text-xl font-bold text-gray-900">
                  You are officially Harsh’s Favorite Person ❤️
                </p>

                <div className="mt-6 p-5 rounded-2xl bg-white/60 border border-pink-200">
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
                    Official Girlfriend Certificate
                  </p>

                  <p className="mt-3 text-lg font-bold text-gray-800">
                    Awarded To: <span className="text-pink-600">{herName}</span>
                  </p>

                  <p className="mt-2 text-gray-600 italic">
                    “For being cute, rare, and making Harsh smile 😭❤️”
                  </p>

                  <p className="mt-4 text-sm text-gray-500 font-semibold">
                    Signed by: Harsh 🤍
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // This is the new main return block for the themed content
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`min-h-screen relative overflow-hidden transition-colors duration-1000 ${
        activeTheme ? '' : 'bg-black'
      }`}
      style={activeTheme ? {
          background: `linear-gradient(to bottom right, ${activeTheme.color.split(' ')[0].replace('from-', 'var(--tw-gradient-from)'), '#000'})` 
      } : {}}
    >
      {/* CONTENT (Only shown if unlocked) */}
      {isUnlocked && (
        <div className="relative z-10 space-y-32 pb-20">
            {/* Themed Background - Fixed to viewport */}
            {activeTheme && (
                <div className="fixed inset-0 z-[-1] transition-opacity duration-1000 opacity-40">
                    <img src={activeTheme.bgImage} alt="Theme" className="w-full h-full object-cover blur-sm" />
                    <div className={`absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent`} />
                </div>
            )}

        </div>
      )}

      {/* Default Backgrounds (Hide if theme is active for dramatic effect, or blend) */}
      {!activeTheme && (
          <>
            <div className="gradient-bg"></div>
            <div className="grain-overlay"></div>
          </>
      )}

      {/* NAVBAR */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 glass px-6 py-3 rounded-full flex gap-4 md:gap-8 shadow-2xl border border-white/10 backdrop-blur-md">
        {['Us', 'Letter', 'Games', 'Profile'].map((item) => (
          <a 
            key={item} 
            href={`#${item.toLowerCase()}`}
            className="text-white/70 hover:text-white text-xs md:text-sm font-medium transition-colors uppercase tracking-widest hover:scale-105 transform"
          >
            {item}
          </a>
        ))}
      </nav>

      {/* HERO SECTION */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center p-6 md:p-20">
        
        {/* If Theme Active: Show "Date Locked In" Message */}
        {activeTheme ? (
            <motion.div
                initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
                className="mb-12"
            >
                <span className="inline-block px-4 py-1 rounded-full border border-white/30 bg-white/10 backdrop-blur-md text-sm font-bold tracking-widest text-white mb-4 animate-pulse">
                    DATE CONFIRMED ✅
                </span>
                <h1 className="text-5xl md:text-7xl font-playfair font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-purple-300 to-indigo-300 drop-shadow-lg mb-6 leading-tight">
                    {activeTheme.title}
                </h1>
                <p className="text-xl md:text-2xl text-gray-200 font-light max-w-2xl mx-auto leading-relaxed">
                    "{activeTheme.description}"
                </p>
            </motion.div>
        ) : (
             <h1 className="text-4xl md:text-6xl font-playfair font-bold text-white mb-6">
                Welcome to Our Universe 🪐
             </h1>
        )}
        
        {/* Theme Specific Content (Visible when Unlocked & Themed) */}
        {isUnlocked && activeTheme?.customContent && (
             <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-12 max-w-4xl mx-auto w-full"
             >
                <div className="glass-card p-8 rounded-[2rem] border border-white/20 relative overflow-hidden group hover:scale-[1.01] transition-transform duration-500">
                    <div className={`absolute inset-0 bg-gradient-to-r ${activeTheme.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
                    
                    <h3 className="text-2xl md:text-3xl font-serif text-white mb-8 relative z-10 flex items-center justify-center gap-3">
                        {activeTheme.id === 'surprise' ? '👑' : '✨'} {activeTheme.customContent.subtitle}
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
                        {activeTheme.customContent.items.map((item, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.7 + (i * 0.1) }}
                                className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-md flex items-center justify-center text-center h-full hover:bg-white/10 transition mt-2"
                            >
                                <p className="text-lg font-medium text-pink-100">{item}</p>
                            </motion.div>
                        ))}
                    </div>

                    {activeTheme.id === 'surprise' && (
                        <div className="mt-8 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
                            <p className="text-sm text-purple-200 italic">"This isn't just a date. It's a memory I want to keep forever." - Harsh</p>
                        </div>
                    )}
                </div>
             </motion.div>
        )}
        
        {!isUnlocked && (
             <motion.p 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="mt-12 text-xl text-gray-400 animate-pulse"
             >
                👇 Scroll down to unlock your date...
             </motion.p>
        )}
      </section>



      {/* ABOUT HARSH */}
      <div id="about" className="py-20 bg-black/10 backdrop-blur-sm scroll-mt-20">
        <h2 className="text-center text-3xl md:text-5xl font-serif text-white mb-10">Meet The Guy 😌💙</h2>
        <AboutHarshSection />
      </div>

      {/* 🔒 LOCKED SECTION */}
      {!isUnlocked ? (
        <SecretCodeSection onUnlock={() => setIsUnlocked(true)} />
      ) : (
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ duration: 1 }}
        >
            {/* REASONS I LOVE YOU (FLIP CARDS) */}
            <div id="reasons" className="scroll-mt-20">
                <ReasonsSection />
            </div>

            {/* GALLERY */}
            <div id="gallery" className="scroll-mt-20">
                <GallerySection />
            </div>

            {/* FUTURE MEMORIES */}
            <div id="future" className="scroll-mt-20">
                <FutureMemoriesSection />
            </div>

            {/* PARALLAX UNIVERSE */}
            <div id="parallax">
                <ParallaxSection />
            </div>

            {/* LOVE LETTER */}
            <section id="letter" className="py-20 px-6 max-w-3xl mx-auto text-center space-y-8 scroll-mt-20">
                <div className="glass-card p-10 md:p-16 rounded-[3rem] relative">
                <Sparkles className="absolute top-10 left-10 text-yellow-300" />
                <Sparkles className="absolute bottom-10 right-10 text-yellow-300" />
                
                <h3 className="text-3xl font-serif mb-8 text-white">A Letter From Harsh 💌</h3>
                <div className="space-y-6 text-lg md:text-xl text-gray-300 font-light leading-relaxed">
                    {valentineData.loveLetter.map((line, i) => (
                    <motion.p 
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.5 }}
                    >
                        {line}
                    </motion.p>
                    ))}
                </div>
                </div>
            </section>

            {/* CERTIFICATE */}
            <div id="certificate" className="scroll-mt-20">
                <CertificateSection />
            </div>

            {/* GAME CENTER */}
            <div id="games" className="scroll-mt-20">
                <GamesSection />
            </div>

            {/* FINAL CTA & EASTER EGGS */}
            <section className="py-20 text-center space-y-12">
                
                {/* Compliment Generator */}
                <div className="space-y-4 min-h-[100px]">
                <button 
                    onClick={generateCompliment}
                    className="px-6 py-2 rounded-full border border-pink-500/50 text-pink-300 hover:bg-pink-500/10 transition text-sm uppercase tracking-widest"
                >
                    ✨ Generate Compliment ✨
                </button>
                
                {compliment && (
                    <motion.p 
                    key={compliment}
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="text-xl md:text-2xl font-serif text-white/90"
                    >
                    "{compliment}"
                    </motion.p>
                )}
                </div>
            
                <h2 className="text-4xl hover:scale-110 transition-transform cursor-default">Now it's your turn... 💖</h2>
                
                <div className="flex flex-col md:flex-row gap-6 justify-center items-center px-4">
                <button 
                    onClick={() => setYesAccepted(true)}
                    className="bg-white text-gray-900 px-12 py-4 rounded-full text-xl font-bold shadow-xl hover:bg-gray-100 transition w-full md:w-auto"
                >
                    Yes, Harsh 😭❤️
                </button>
                
                <button 
                    onClick={handleWhatsApp}
                    className="bg-[#25D366] text-white px-12 py-4 rounded-full text-xl font-bold shadow-xl hover:bg-[#20bd5a] transition w-full md:w-auto flex items-center justify-center gap-3"
                >
                    <MessageCircle /> Message Harsh 💬
                </button>
                </div>

                <footer className="pt-20 text-gray-500 text-sm font-light relative">
          <p>Made with effort, not just love — Harsh 🤍</p>
          <p className="opacity-0 hover:opacity-100 transition-opacity duration-500 mt-2 text-xs">If you found this hidden line... you're officially my favorite 😭❤️</p>
          
          {/* SECRET MOON TRIGGER */}
          <button 
            onClick={() => navigate('/secret-moon')}
            className="mt-8 text-2xl animate-pulse hover:scale-125 transition-transform"
            title="Click the moon..."
          >
            🌙
          </button>
        </footer>
            </section>
        </motion.div>
      )}

      {/* SECRET POPUP */}
      <AnimatePresence>
        {showSecret && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={() => setShowSecret(false)}
          >
            <motion.div 
              initial={{ scale: 0.5 }} animate={{ scale: 1 }}
              className="bg-white text-gray-900 p-8 rounded-3xl text-center max-w-sm"
            >
              <h3 className="text-2xl font-bold mb-2">Secret Unlocked! 🔓</h3>
              <p className="text-gray-600">Okay you’re officially my favorite person now 😭❤️</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* YES ACCEPTED POPUP */}
      <AnimatePresence>
        {yesAccepted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={() => setYesAccepted(false)}
          >
            <motion.div
              initial={{ scale: 0.6, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.6, y: 30 }}
              transition={{ type: "spring", bounce: 0.35 }}
              className="relative bg-gradient-to-br from-pink-100 via-white to-purple-100 text-gray-900 p-10 rounded-[2.5rem] text-center max-w-md w-full shadow-2xl border border-white"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-3xl font-extrabold mb-3 text-pink-600">
                Certificate Unlocked 😭💍
              </h3>

              <p className="text-gray-700 font-medium text-lg">
                Congratulations {herName}...
              </p>

              <p className="mt-2 text-xl font-bold text-gray-900">
                You are officially Harsh’s Favorite Person ❤️
              </p>

              <div className="mt-6 p-5 rounded-2xl bg-white/60 border border-pink-200">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
                  Official Girlfriend Certificate
                </p>

                <p className="mt-3 text-lg font-bold text-gray-800">
                  Awarded To: <span className="text-pink-600">{herName}</span>
                </p>

                <p className="mt-2 text-gray-600 italic">
                  “For being cute, rare, and making Harsh smile 😭❤️”
                </p>

                <p className="mt-4 text-sm text-gray-500 font-semibold">
                  Signed by: Harsh 🤍
                </p>
              </div>


              <button
                onClick={handleWhatsApp}
                className="mt-8 w-full bg-[#25D366] text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-[#20bd5a] transition"
              >
                Okay now message Harsh 😭💬
              </button>

              <button
                onClick={() => setYesAccepted(false)}
                className="mt-4 w-full py-3 rounded-xl font-bold text-gray-700 bg-white/40 hover:bg-white/70 transition"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="py-8 text-center text-white/40 text-sm relative z-20">
        <p>Made with ❤️ by Harsh for {herName || "Her"}</p>
        <div className="mt-2 flex justify-center gap-4">
             <button onClick={() => setShowSecret(true)} className="hover:text-pink-400 transition-colors" title="??">
                 <Moon size={16} />
             </button>
             {/* Hidden Rose Easter Egg */}
             <button 
                onClick={() => {
                  confetti({
                    particleCount: 50,
                    spread: 60,
                    colors: ['#ff0000', '#8b0000', '#ff69b4'],
                    shapes: ['circle']
                  });
                }} 
                className="hover:text-red-500 transition-colors opacity-50 hover:opacity-100" 
                title="A rose for you"
             >
                 🌹
             </button>
        </div>
      </footer>

    </motion.div>
  );
};

export default FinalPage;
