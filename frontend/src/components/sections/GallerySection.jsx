import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, X, ChevronLeft, ChevronRight, Upload, Trash2 } from 'lucide-react';
import { valentineData } from '../../data/valentineData';

const DB_NAME = 'mtto_memories_db';
const STORE_NAME = 'uploaded_photos';

const openPhotoDB = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const getAllUploadedPhotos = async () => {
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
};

const saveUploadedPhoto = async (photo) => {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(photo);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const deleteUploadedPhoto = async (id) => {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const GallerySection = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    getAllUploadedPhotos().then(setUploadedPhotos);
  }, []);

  const normalizeItems = (list = []) =>
    list.map((item) => (typeof item === 'string' ? { src: item } : item));

  const general = [
    ...uploadedPhotos.filter((p) => p.album === 'general'),
    ...normalizeItems(valentineData.gallery),
  ];
  const firstDate = [
    ...uploadedPhotos.filter((p) => p.album === 'firstDate'),
    ...normalizeItems(valentineData.galleryAlbums?.firstDate),
  ];
  const secondDate = [
    ...uploadedPhotos.filter((p) => p.album === 'secondDate'),
    ...normalizeItems(valentineData.galleryAlbums?.secondDate),
  ];
  const allPhotos = [...firstDate, ...secondDate, ...general];

  const tabs = [
    { id: 'all', label: `All (${allPhotos.length})` },
    { id: 'firstDate', label: `1st Date 💕 (${firstDate.length})` },
    { id: 'secondDate', label: `2nd Date ✨ (${secondDate.length})` },
    { id: 'general', label: `More Moments 💖 (${general.length})` },
  ];

  const photos =
    activeTab === 'firstDate'
      ? firstDate
      : activeTab === 'secondDate'
        ? secondDate
        : activeTab === 'general'
          ? general
          : allPhotos;

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSelectedIndex(null);
  };

  const handleUploadChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const targetAlbum = activeTab === 'all' ? 'general' : activeTab;

    const newEntries = await Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                src: reader.result,
                album: targetAlbum,
              });
            reader.readAsDataURL(file);
          })
      )
    );

    for (const entry of newEntries) {
      await saveUploadedPhoto(entry);
    }

    setUploadedPhotos((prev) => [...newEntries, ...prev]);
    e.target.value = '';
  };

  const handleDelete = async (id, e) => {
    e?.stopPropagation();
    await deleteUploadedPhoto(id);
    setUploadedPhotos((prev) => prev.filter((p) => p.id !== id));
    setSelectedIndex(null);
  };

  const handlePrev = (e) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, photos.length]);

  return (
    <motion.section className="py-12 md:py-16 px-3 sm:px-6 md:px-10 max-w-7xl mx-auto">
      <div className="text-center mb-6 md:mb-8">
        <h2 className="text-3xl sm:text-4xl md:text-6xl font-serif text-[#2d1b2e] mb-3 flex items-center justify-center gap-3">
          <Image className="text-pink-500 shrink-0" size={36} /> Our Memories
        </h2>
        <p className="text-pink-600 text-sm sm:text-base md:text-lg mb-5">
          Captured moments of us... (tap any photo to view full screen 🥺)
        </p>

        {/* Upload Button */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleUploadChange}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 border border-pink-300 text-pink-600 font-semibold text-sm shadow-sm hover:bg-pink-50 hover:shadow transition"
        >
          <Upload size={16} /> Add Photos 📸
        </button>
      </div>

      {/* Album Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md scale-105'
                : 'bg-white/85 text-gray-700 border border-pink-200 hover:bg-pink-50 hover:text-pink-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Responsive Grid: 2 cols on mobile, 3 on tablet, 4 on laptop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
        {photos.map((item, index) => (
          <div
            key={item.id || `${activeTab}-${index}`}
            onClick={() => setSelectedIndex(index)}
            className="flex flex-col rounded-xl sm:rounded-2xl overflow-hidden shadow-md border border-pink-200/70 cursor-pointer bg-white/90 group"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src={item.src}
                alt={item.caption || `Memory ${index + 1}`}
                className="w-full h-full object-cover transform transition duration-300 group-hover:scale-105"
                loading="lazy"
              />
              {item.id && (
                <button
                  onClick={(e) => handleDelete(item.id, e)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition hover:bg-red-500"
                  title="Remove uploaded photo"
                  aria-label="Remove uploaded photo"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            <div className="p-2.5 sm:p-3 text-center bg-white/95 flex-1 flex items-center justify-center">
              <p className="text-[#2d1b2e] font-medium text-xs sm:text-sm leading-snug line-clamp-2">
                {item.caption || `Our Moment #${index + 1} 💖`}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-5 text-center bg-white/80 rounded-2xl border border-pink-200/70 shadow-sm max-w-md mx-auto">
        <p className="text-gray-600 text-sm">And many more memories to come... ❤️</p>
      </div>

      {/* Full-Screen Responsive Lightbox Modal */}
      <AnimatePresence>
        {selectedIndex !== null && photos[selectedIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-2 sm:p-6"
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedIndex(null)}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 p-2.5 sm:p-3 rounded-full bg-white/15 text-white hover:bg-white/25 transition"
              aria-label="Close photo"
            >
              <X size={24} />
            </button>

            {/* Previous Button */}
            <button
              onClick={handlePrev}
              className="absolute left-2 sm:left-6 z-20 p-2.5 sm:p-3 rounded-full bg-white/15 text-white hover:bg-white/25 transition"
              aria-label="Previous photo"
            >
              <ChevronLeft size={28} />
            </button>

            {/* Next Button */}
            <button
              onClick={handleNext}
              className="absolute right-2 sm:right-6 z-20 p-2.5 sm:p-3 rounded-full bg-white/15 text-white hover:bg-white/25 transition"
              aria-label="Next photo"
            >
              <ChevronRight size={28} />
            </button>

            <motion.div
              key={selectedIndex}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full flex flex-col items-center gap-3 px-10 sm:px-14"
            >
              <img
                src={photos[selectedIndex].src}
                alt={`Memory ${selectedIndex + 1}`}
                className="max-h-[78vh] max-w-full w-auto rounded-xl sm:rounded-2xl shadow-2xl border border-white/20 object-contain"
              />
              <p className="text-pink-200 font-serif text-base sm:text-lg text-center">
                {photos[selectedIndex].caption || `Memory ${selectedIndex + 1} of ${photos.length} ✨`}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default GallerySection;
