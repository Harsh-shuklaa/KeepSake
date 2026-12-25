import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const Typewriter = ({ text, delay = 0, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const hasCompleted = React.useRef(false);

  useEffect(() => {
    // Reset if text changes
    if (text !== displayedText && currentIndex === 0) {
        hasCompleted.current = false;
    }
  }, [text]);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 50); 

      return () => clearTimeout(timeout);
    } else if (!hasCompleted.current) {
        hasCompleted.current = true;
        if(onComplete) onComplete();
    }
  }, [currentIndex, text, onComplete]);

  return <span>{displayedText}</span>;
};

export default Typewriter;
