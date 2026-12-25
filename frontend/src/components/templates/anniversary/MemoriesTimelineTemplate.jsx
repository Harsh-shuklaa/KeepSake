import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';
import { Clock, Heart, Play, Pause, ChevronDown } from 'lucide-react';

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=80',
];

const DEFAULT_MILESTONES = [
  {
    title: 'First Meeting',
    date: 'Oct 2021',
    description: 'We met at a friend’s rooftop dinner and somehow ended up talking till 2 AM about travel and old songs.',
  },
  {
    title: 'First Date',
    date: 'Nov 2021',
    description: 'An afternoon bookstore walk followed by filter coffee and your laugh that I immediately wanted to hear forever.',
  },
  {
    title: 'First Trip Together',
    date: 'Mar 2022',
    description: 'Chasing misty hills in Coorg, missing our return bus, and turning it into our favorite story.',
  },
  {
    title: 'Moving In Together',
    date: 'Aug 2024',
    description: 'Cardboard boxes, fairy lights on the balcony, and our very first dinner on the living room floor.',
  },
];

const MemoriesTimelineTemplate = ({ content = {}, isPreview = false }) => {
  const partner1 = content.partner1Name || content.senderName || 'Rohan';
  const partner2 = content.partner2Name || content.recipientName || 'Ananya';
  const duration = content.relationshipDuration || '5 Years Together';
  const heading = content.heading || 'Every Chapter That Brought Us Here';
  const message = content.message || 'Five years down, forever to go. Every date on this line is my favorite memory.';
  const milestones =
    Array.isArray(content.milestones) && content.milestones.length > 0
      ? content.milestones
      : DEFAULT_MILESTONES;
  const photos = Array.isArray(content.photos) ? content.photos : [];
  const musicUrl = content.musicUrl || '';

  const [expandedIdx, setExpandedIdx] = useState(0);
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  return (
    <div
      className="min-h-full py-16 px-5 sm:px-10"
      style={{ backgroundColor: '#FAF5EE', color: '#261E1A', fontFamily: "'Lora', Georgia, serif" }}
    >
      {musicUrl && !isPreview && (
        <>
          <audio ref={audioRef} src={musicUrl} loop />
          <button
            onClick={toggleMusic}
            className="fixed bottom-4 right-4 z-40 px-4 py-2.5 rounded-full bg-[#261E1A] text-[#FBF7F0] text-xs font-sans font-semibold flex items-center gap-2 shadow-lg border border-[#A67C52]"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? 'Pause' : 'Play'} Our Song
          </button>
        </>
      )}

      {/* Header */}
      <header className="max-w-3xl mx-auto text-center space-y-4 mb-16">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D8C1A0] bg-white text-[11px] font-sans uppercase tracking-[0.22em] text-[#8E6A43]">
          <Clock size={12} /> <EditableText fieldKey="relationshipDuration" label="Relationship Duration" as="span">{duration}</EditableText>
        </span>
        <p className="text-xs font-sans uppercase tracking-[0.3em] text-[#A67C52]">
          <EditableText fieldKey="partner1Name" label="Your Name" as="span">{partner1}</EditableText> &amp; <EditableText fieldKey="partner2Name" label="Partner Name" as="span">{partner2}</EditableText>
        </p>
        <EditableText
          fieldKey="heading"
          label="Headline"
          as="h1"
          className="text-4xl sm:text-5xl text-[#261E1A] leading-tight"
          style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
        >
          {heading}
        </EditableText>
      </header>

      {/* Animated Vertical Timeline */}
      <div className="max-w-4xl mx-auto relative">
        <div className="absolute left-5 sm:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[#D5BA8D] via-[#A67C52] to-[#D5BA8D] sm:-translate-x-1/2" />

        <div className="space-y-12">
          {milestones.map((item, idx) => {
            const isLeft = idx % 2 === 0;
            const photoObj = photos[idx];
            const imgSrc = photoObj?.url || photoObj?.src || item.photo || SAMPLE_PHOTOS[idx % SAMPLE_PHOTOS.length];
            const isOpen = expandedIdx === idx;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={`relative flex flex-col sm:flex-row items-start ${isLeft ? 'sm:flex-row' : 'sm:flex-row-reverse'}`}
              >
                {/* Node */}
                <button
                  onClick={() => setExpandedIdx(isOpen ? -1 : idx)}
                  aria-label={`Toggle ${item.title}`}
                  className="absolute left-5 sm:left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FAF5EE] border-2 border-[#A67C52] flex items-center justify-center z-10 mt-6"
                >
                  <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-[#A67C52]' : 'bg-[#DFC5B8]'}`} />
                </button>

                <div className={`w-full sm:w-1/2 pl-14 sm:pl-0 ${isLeft ? 'sm:pr-10' : 'sm:pl-10'}`}>
                  <div
                    onClick={() => setExpandedIdx(isOpen ? -1 : idx)}
                    className="cursor-pointer rounded-3xl bg-white border border-[#E6D7BE] overflow-hidden shadow-sm hover:shadow-md transition"
                  >
                    <div className="p-5 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-[#A67C52]">
                          {item.date || `Milestone ${idx + 1}`}
                        </span>
                        <h3
                          className="text-2xl text-[#261E1A]"
                          style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
                        >
                          {item.title}
                        </h3>
                      </div>
                      <ChevronDown
                        size={16}
                        className={`text-[#A67C52] shrink-0 mt-2 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </div>
                    {isOpen && (
                      <div className="px-5 pb-5 space-y-4">
                        <EditableImage index={idx} label={`Milestone Photo #${idx + 1}`}>
                          <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                            <CroppedPhoto
                              src={imgSrc}
                              alt={item.title}
                              crop={photos[idx]?.crop}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </EditableImage>
                        <EditableSection fieldKey="milestones" label="Milestones Timeline">
                          <p className="text-sm text-[#5B4A3E] leading-relaxed">{item.description}</p>
                        </EditableSection>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Closing Note */}
      <footer className="max-w-2xl mx-auto text-center mt-20 pt-12 border-t border-[#E6D7BE] space-y-4">
        <Heart size={18} className="mx-auto text-[#C7938C] fill-[#E8C9C3]" />
        <EditableText fieldKey="message" label="Closing Message" as="p" multiline className="text-lg italic text-[#261E1A]">
          “{message}”
        </EditableText>
        <p className="text-sm font-sans uppercase tracking-[0.25em] text-[#8E6A43]">
          Always, {partner1}
        </p>
      </footer>
    </div>
  );
};

export default MemoriesTimelineTemplate;
