import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Briefcase,
  MapPin,
  Music,
  Film,
  Sparkles,
  Check,
  X,
} from "lucide-react";

import harshPhoto from "../../assets/harshnew.jpeg";

const AboutHarshSection = () => {
  const [showPromise, setShowPromise] = useState(false);

  const profile = {
    name: "Harsh",
    age: "22",
    city: "Haryana",
    work: "Student / Developer",
    dream: "To build a startup (aur tera haath hamesha thaame rakhna)",
    loveLanguage: "Acts of Service + Quality Time",
    greenFlags: ["Loyal ❤️", "Caring 🫶", "Sirf Tera 🤍", "Ambitious 🚀"],
    song: "Perfect - Ed Sheeran",
    movie: "The Notebook",
    oneLine: "Simple guy, par jab pyaar karta hai toh poori jaan se karta hai.",
    photo: harshPhoto,
  };

  const quiz = {
    replyFast: true,
    jealousy: 65,
    loveLevel: 100,
    lateNightTalks: true,
    clingy: true,
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 space-y-10">
      {/* PROFILE CARD */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative glass-card rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 md:p-12 shadow-xl overflow-hidden"
      >
        <div className="absolute -top-6 -right-6 opacity-10 pointer-events-none">
          <Heart size={180} fill="currentColor" className="text-pink-500" />
        </div>

        <div className="flex flex-col md:flex-row gap-8 md:gap-10 items-center md:items-start relative z-10">
          {/* IMAGE */}
          <div className="flex-shrink-0 relative">
            <div className="w-40 h-40 sm:w-48 sm:h-48 md:w-52 md:h-52 rounded-full border-4 border-pink-200 shadow-lg overflow-hidden bg-pink-50">
              <img
                src={profile.photo}
                alt="Harsh"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold shadow-md whitespace-nowrap">
              100% Mtto’s ❤️
            </span>
          </div>

          {/* INFO */}
          <div className="flex-1 space-y-5 text-center md:text-left w-full">
            <div>
              <h3 className="text-3xl sm:text-4xl font-serif font-bold text-[#2d1b2e]">
                {profile.name}, {profile.age}
              </h3>

              <p className="text-gray-600 text-sm sm:text-base flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 mt-1">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} className="text-pink-500" /> {profile.city}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase size={15} className="text-pink-500" /> {profile.work}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {profile.greenFlags.map((flag, i) => (
                <span
                  key={i}
                  className="px-3.5 py-1 bg-pink-100/90 text-pink-700 border border-pink-200 rounded-full text-xs sm:text-sm font-medium"
                >
                  {flag}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left bg-pink-50/70 border border-pink-200/60 p-5 rounded-2xl">
              <div>
                <p className="text-xs uppercase tracking-wider text-pink-500 font-semibold">Dream</p>
                <p className="text-[#2d1b2e] text-sm sm:text-base font-medium mt-0.5">{profile.dream}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-pink-500 font-semibold">Love Language</p>
                <p className="text-[#2d1b2e] text-sm sm:text-base font-medium mt-0.5">{profile.loveLanguage}</p>
              </div>

              <div className="flex items-center gap-2 text-gray-700 text-sm">
                <Music size={15} className="text-pink-500 shrink-0" />
                <span>{profile.song}</span>
              </div>

              <div className="flex items-center gap-2 text-gray-700 text-sm">
                <Film size={15} className="text-pink-500 shrink-0" />
                <span>{profile.movie}</span>
              </div>

              <div className="md:col-span-2 pt-2 border-t border-pink-200/60">
                <p className="italic text-pink-700 font-serif text-base">
                  “{profile.oneLine}”
                </p>
              </div>
            </div>

            {/* INTERACTIVE PROMISE BUTTON */}
            <div className="pt-1">
              <button
                onClick={() => setShowPromise((prev) => !prev)}
                className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-full font-semibold text-sm sm:text-base shadow-md hover:opacity-95 transition inline-flex items-center gap-2"
              >
                <Sparkles size={17} />
                {showPromise ? "Hide Promise 🙈" : "Tap to Read Harsh’s Promise 💌"}
              </button>

              <AnimatePresence>
                {showPromise && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="mt-4 p-4 rounded-2xl bg-white border border-pink-200 shadow-sm text-left text-sm sm:text-base text-[#2d1b2e] leading-relaxed"
                  >
                    “Mtto, chahe din kaisa bhi ho — main hamesha teri side khada rahunga, teri har chhoti baat sununga, aur tujhe kabhi akela feel nahi hone dunga. Promise ❤️🤞”
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* BOYFRIEND STATS CARD */}
      <div className="max-w-xl mx-auto glass-card p-6 sm:p-8 rounded-[2rem] shadow-lg">
        <h3 className="text-2xl font-serif text-[#2d1b2e] font-bold text-center mb-6">
          What Kind of Boyfriend Am I? 🤔💖
        </h3>

        <div className="space-y-3">
          <Row label="Replies fast (sirf tere liye ⚡)" value={quiz.replyFast} />
          <Row label="Late Night Talks 🌙" value={quiz.lateNightTalks} />
          <Row label="Thoda Clingy 🥺" value={quiz.clingy} />

          <div className="pt-2 space-y-3">
            <div>
              <div className="flex justify-between text-sm font-medium text-[#2d1b2e] mb-1">
                <span>Pyaar for Mtto ❤️</span>
                <span className="text-pink-600 font-bold">{quiz.loveLevel}%</span>
              </div>
              <div className="bg-pink-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-pink-500 to-rose-500 h-full rounded-full"
                  style={{ width: `${quiz.loveLevel}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium text-[#2d1b2e] mb-1">
                <span>Jealousy (jab koi aur dekhe 😒)</span>
                <span className="text-pink-600 font-bold">{quiz.jealousy}%</span>
              </div>
              <div className="bg-pink-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-rose-400 to-red-500 h-full rounded-full"
                  style={{ width: `${quiz.jealousy}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="flex justify-between items-center bg-pink-50/80 border border-pink-100 px-4 py-3 rounded-xl text-sm sm:text-base text-[#2d1b2e]">
    <span>{label}</span>
    {value ? (
      <span className="p-1 rounded-full bg-green-100 text-green-600">
        <Check size={16} />
      </span>
    ) : (
      <span className="p-1 rounded-full bg-red-100 text-red-500">
        <X size={16} />
      </span>
    )}
  </div>
);

export default AboutHarshSection;
