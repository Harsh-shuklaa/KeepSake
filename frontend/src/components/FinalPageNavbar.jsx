import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Image, Mail, Award, Gamepad2, Home } from 'lucide-react';

const navItems = [
  { id: 'hero', icon: Home, label: 'Home' },
  { id: 'letter', icon: Mail, label: 'Letter' },
  { id: 'gallery', icon: Image, label: 'Us' },
  { id: 'about', icon: User, label: 'Him' },
  { id: 'certificate', icon: Award, label: 'Cert' },
  { id: 'games', icon: Gamepad2, label: 'Games' },
];

const FinalPageNavbar = () => {
  const [activeSection, setActiveSection] = useState('hero');

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      // Active section logic
      const sections = navItems.map(item => document.getElementById(item.id));
      let currentActive = 'hero';
      
      sections.forEach(section => {
        if (section) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= 200 && rect.bottom >= 200) {
             currentActive = section.id;
          }
        }
      });
      setActiveSection(currentActive);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Use Portal to escape parent transforms/filters that break 'fixed' positioning
  return ReactDOM.createPortal(
    <div className="fixed top-6 left-0 right-0 z-[9999] flex justify-center pointer-events-none">
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/85 backdrop-blur-md border border-pink-200/70 rounded-full px-2 py-2 shadow-lg pointer-events-auto max-w-[95vw] md:max-w-fit"
      >
        <ul className="flex items-center gap-1 md:gap-2">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => scrollToSection(item.id)}
                className={`relative px-3 py-2 md:px-4 md:py-2 rounded-full flex items-center gap-2 transition-all duration-300 ${
                  activeSection === item.id 
                    ? 'text-pink-600 bg-pink-100/80 font-semibold' 
                    : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
                }`}
              >
                <item.icon size={18} className={activeSection === item.id ? "text-pink-600" : ""} />
                <span className={`text-sm font-medium hidden md:block ${activeSection === item.id ? 'block' : ''}`}>
                  {item.label}
                </span>
                
                {/* Active Indicator Dot for Mobile */}
                 {activeSection === item.id && (
                    <motion.div
                      layoutId="active-nav"
                      className="absolute inset-x-0 -bottom-1 h-1 bg-pink-500 rounded-full md:hidden"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    />
                 )}
              </button>
            </li>
          ))}
        </ul>
      </motion.nav>
    </div>,
    document.body
  );
};

export default FinalPageNavbar;
