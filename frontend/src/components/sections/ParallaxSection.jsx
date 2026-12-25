import React from 'react';
import { motion } from 'framer-motion';
import { valentineData } from '../../data/valentineData';

const ParallaxSection = () => {
    return (
        <section className="py-20 overflow-hidden relative">
             <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/10 to-transparent pointer-events-none" />
             
             <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="text-center text-4xl md:text-5xl font-serif text-[#2d1b2e] mb-16 relative z-10"
             >
                 {valentineData.parallax.title}
             </motion.h2>

             <div className="flex gap-8 md:gap-16 px-8 overflow-x-auto pb-10 snap-x snap-mandatory hide-scrollbar">
                 {valentineData.parallax.slides.map((slide, index) => (
                     <div key={index} className="snap-center shrink-0 w-[80vw] md:w-[60vw] lg:w-[40vw] relative group rounded-3xl overflow-hidden aspect-[3/4] shadow-2xl transition-transform duration-500 hover:scale-[1.02] border border-white/10">
                         <motion.img 
                            initial={{ scale: 1.2 }}
                            whileInView={{ scale: 1 }}
                            transition={{ duration: 1.5 }}
                            src={slide.img} 
                            alt="Universe"
                            className="w-full h-full object-cover"
                         />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />
                         <div className="absolute bottom-0 left-0 w-full p-8 md:p-12">
                             <p className="text-[#2d1b2e] text-xl md:text-2xl font-serif italic border-l-4 border-pink-500 pl-4 py-2">
                                 "{slide.caption}"
                             </p>
                         </div>
                     </div>
                 ))}
             </div>
        </section>
    );
};

export default ParallaxSection;
