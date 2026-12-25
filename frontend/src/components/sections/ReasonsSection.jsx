import React from 'react';
import { motion } from 'framer-motion';
import { valentineData } from '../../data/valentineData';

const ReasonsSection = () => {
  return (
    <section className="py-20 px-4 md:px-10 max-w-7xl mx-auto">
      <h2 className="text-center text-4xl md:text-5xl font-serif text-[#2d1b2e] mb-12">
        Why I Love You ❤️
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {valentineData.reasons?.map((reason, index) => (
          <div key={index} className="group h-64 [perspective:1000px] cursor-pointer">
            <div className="relative h-full w-full transition-all duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
              
              {/* Front Side */}
              <div className="absolute inset-0 bg-white/85 rounded-2xl border border-pink-200/80 shadow-lg flex flex-col items-center justify-center p-6 [backface-visibility:hidden]">
                 <span className="text-4xl mb-4 opacity-80">Reason #{index + 1}</span>
                 <p className="text-2xl font-bold text-center text-pink-600">{reason.title}</p>
                 <p className="mt-4 text-sm text-gray-500 font-light bottom-6 absolute uppercase tracking-widest">Tap to Flip</p>
              </div>

              {/* Back Side */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl border border-pink-300 shadow-xl flex items-center justify-center p-8 [transform:rotateY(180deg)] [backface-visibility:hidden]">
                <p className="text-lg md:text-xl font-medium text-center text-white leading-relaxed">
                  "{reason.detail}"
                </p>
              </div>
              
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ReasonsSection;
