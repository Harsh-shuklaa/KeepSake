import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Save, Utensils, Music, Film, MapPin, Smile } from 'lucide-react';

const PreferencesForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    food: '',
    color: '',
    song: '',
    movie: '',
    dateType: 'Surprise',
    likesFlowers: true,
    likesChocolates: true,
    mood: 50
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('valentinePreferences', JSON.stringify(formData));
    navigate('/final');
  };

  const inputClass = "w-full p-3 rounded-xl border border-pink-200 focus:border-deepRed focus:outline-none bg-white/50 backdrop-blur-sm transition-all focus:shadow-md";
  const labelClass = "block text-gray-700 font-medium mb-1 text-sm";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-lg w-full bg-white/40 backdrop-blur-xl p-6 md:p-8 rounded-3xl shadow-2xl border border-white/60 my-8"
    >
      <h2 className="text-3xl font-bold text-deepRed mb-6 text-center font-handwriting">
        Tell me your favorites 🥺💌
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label className={labelClass}>Favorite Color 🎨</label>
                <input type="text" name="color" required value={formData.color} onChange={handleChange} className={inputClass} placeholder="e.g. Pastel Pink" />
            </div>
            <div>
                <label className={labelClass}>Favorite Food 🍕</label>
                <input type="text" name="food" required value={formData.food} onChange={handleChange} className={inputClass} placeholder="e.g. Sushi" />
            </div>
        </div>

        <div>
           <label className={labelClass}>Song on Repeat 🎵</label>
           <input type="text" name="song" required value={formData.song} onChange={handleChange} className={inputClass} placeholder="Your jam..." />
        </div>

        <div>
            <label className={labelClass}>Favorite Movie/Series 🎬</label>
            <input type="text" name="movie" required value={formData.movie} onChange={handleChange} className={inputClass} placeholder="Netflix binge?" />
        </div>

        <div>
          <label className={labelClass}>Ideal Date Vibe 💑</label>
          <select name="dateType" value={formData.dateType} onChange={handleChange} className={inputClass}>
            <option>Cozy Cafe Date ☕</option>
            <option>Movie Night & Cuddles 🎬</option>
            <option>Late Night Walk 🌙</option>
            <option>Road Trip 🚗</option>
            <option>Surprise Me! 🎁</option>
          </select>
        </div>

        <div className="flex gap-4">
            <div className="flex-1 bg-white/50 p-3 rounded-xl flex justify-between items-center cursor-pointer hover:bg-white/70 transition">
                <span className="text-gray-700 text-sm font-medium">Flowers? 🌹</span>
                <input type="checkbox" name="likesFlowers" checked={formData.likesFlowers} onChange={handleChange} className="w-5 h-5 accent-deepRed" />
            </div>
            <div className="flex-1 bg-white/50 p-3 rounded-xl flex justify-between items-center cursor-pointer hover:bg-white/70 transition">
                <span className="text-gray-700 text-sm font-medium">Chocolates? 🍫</span>
                <input type="checkbox" name="likesChocolates" checked={formData.likesChocolates} onChange={handleChange} className="w-5 h-5 accent-deepRed" />
            </div>
        </div>

        <div>
            <label className={labelClass}>Your Mood Today? (Slide it!) 🌈</label>
            <input 
                type="range" name="mood" min="0" max="100" 
                value={formData.mood} onChange={handleChange}
                className="w-full accent-deepRed h-2 bg-pink-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Meh 😐</span>
                <span>Okay 🙂</span>
                <span>Happy! 🥰</span>
            </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="w-full bg-deepRed text-white py-4 rounded-xl font-bold shadow-lg mt-2 flex justify-center items-center gap-2 text-lg"
        >
          Submit & See Magic 💖 <Save size={20} />
        </motion.button>
      </form>
    </motion.div>
  );
};

export default PreferencesForm;
