import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MailOpen, CheckCircle2, Heart, MessageCircle } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection, useStudioEdit } from '../../studio/StudioEditContext';

export default function HeartfeltResetTemplate({ content = {}, isPreview = false }) {
  const {
    senderName = 'Aarav',
    recipientName = 'Tara',
    envelopePrompt = 'I wrote something honest for you — tap to open',
    letterTitle = 'Starting over with honesty,',
    apologyLetter = '',
    promises = [],
    closingQuestion = 'Whenever you feel ready, can we talk over coffee?',
    forgiveButtonText = 'Yes, let us talk',
    talkSoonButtonText = 'Need a little more time',
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const [opened, setOpened] = useState(Boolean(isPreview));
  const [checkedPromises, setCheckedPromises] = useState({});
  const [replyChoice, setReplyChoice] = useState(null);

  const safePromises = Array.isArray(promises) ? promises : [];
  const safePhotos = (Array.isArray(photos) ? photos : []).slice(0, 40);

  const togglePromise = (idx) => {
    setCheckedPromises((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="min-h-screen bg-[#F4F3F8] text-[#1E1B2E] py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-[70vh] flex items-center justify-center"
            >
              <button
                type="button"
                onClick={() => setOpened(true)}
                className="w-full max-w-md bg-white rounded-3xl border border-[#DDD6FE] shadow-lg p-10 text-center space-y-5 hover:shadow-xl transition"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EDE9FE] text-[#5B4B8A] flex items-center justify-center">
                  <MailOpen size={30} />
                </div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#5B4B8A] font-semibold">
                  For {recipientName}
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B2E]">
                  {envelopePrompt}
                </h1>
                <span className="inline-block px-5 py-2.5 rounded-full bg-[#5B4B8A] text-white text-xs font-semibold tracking-wide">
                  Tap to Open Letter
                </span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Letter */}
              <section className="bg-white rounded-3xl border border-[#DDD6FE] shadow-sm p-8 sm:p-12 space-y-6">
                <div className="flex items-center justify-between text-xs text-[#5B4B8A] font-semibold uppercase tracking-widest">
                  <span>Heartfelt Reset</span>
                  <span>From {senderName}</span>
                </div>
                <EditableText fieldKey="letterTitle" label="Letter Salutation" as="h1" className="font-serif text-3xl sm:text-4xl font-semibold text-[#1E1B2E]">
                  {letterTitle}
                </EditableText>
                <EditableText fieldKey="apologyLetter" label="Heartfelt Letter" as="p" multiline className="text-base sm:text-lg text-[#3D3754] leading-relaxed whitespace-pre-line">
                  {apologyLetter}
                </EditableText>
              </section>

              {/* Promises Checklist */}
              {safePromises.length > 0 && (
                <EditableSection fieldKey="promises" label="Actionable Promises Checklist">
                  <section className="bg-white rounded-3xl border border-[#DDD6FE] shadow-sm p-7 sm:p-9 space-y-4">
                  <h2 className="font-serif text-2xl font-semibold text-[#1E1B2E]">
                    What I Promise To Do Better
                  </h2>
                  <div className="space-y-2.5">
                    {safePromises.map((item, idx) => {
                      const text = typeof item === 'string' ? item : item?.title || item?.text || '';
                      const isChecked = checkedPromises[idx] !== false;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => togglePromise(idx)}
                          className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-[#F9F8FC] border border-[#E9E4FA] text-left hover:border-[#5B4B8A]/40 transition"
                        >
                          <CheckCircle2
                            size={18}
                            className={isChecked ? 'text-[#5B4B8A] shrink-0' : 'text-slate-300 shrink-0'}
                          />
                          <span className="text-sm sm:text-base text-[#1E1B2E] font-medium">
                            {text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  </section>
                </EditableSection>
              )}

              {/* Gallery */}
              {(safePhotos.length > 0 || isEditable) && (
                <section className="space-y-4">
                  <h2 className="font-serif text-2xl font-semibold text-[#1E1B2E]">
                    Why Our Bond Matters
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {safePhotos.map((photo, idx) => {
                      const src = typeof photo === 'string' ? photo : photo?.url;
                      const caption = typeof photo === 'object' ? photo?.caption : '';
                      if (!src) return null;
                      return (
                        <EditableImage key={idx} index={idx} label="Memory Photo">
                          <figure className="rounded-2xl overflow-hidden bg-white border border-[#DDD6FE] shadow-sm">
                            <CroppedPhoto
                              src={src}
                              crop={photo?.crop}
                              alt={caption || `Memory ${idx + 1}`}
                              className="w-full h-44 object-cover"
                            />
                            {caption && (
                              <figcaption className="p-2.5 text-xs text-[#4B4463] italic">
                                {caption}
                              </figcaption>
                            )}
                          </figure>
                        </EditableImage>
                      );
                    })}
                    {isEditable && safePhotos.length < 40 && (
                      <EditableImage index={safePhotos.length} label="Memory Photo">
                        <div className="rounded-2xl border-2 border-dashed border-[#DDD6FE] bg-white h-44 flex flex-col items-center justify-center text-center gap-1">
                          <span className="text-xs font-semibold text-[#5B4B8A]">+ Add Photo</span>
                          <span className="text-[11px] text-[#4B4463]">{safePhotos.length}/40</span>
                        </div>
                      </EditableImage>
                    )}
                  </div>
                </section>
              )}

              {/* Interactive Closing Question */}
              <section className="bg-white rounded-3xl border border-[#DDD6FE] shadow-sm p-8 text-center space-y-5">
                <Heart size={24} className="mx-auto text-[#5B4B8A]" />
                <EditableText fieldKey="closingQuestion" label="Closing Question" as="h2" className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B2E]">
                  {closingQuestion}
                </EditableText>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setReplyChoice('yes')}
                    className={`px-6 py-3 rounded-full text-sm font-semibold transition ${
                      replyChoice === 'yes'
                        ? 'bg-[#5B4B8A] text-white shadow-md'
                        : 'bg-[#EDE9FE] text-[#5B4B8A] hover:bg-[#DDD6FE]'
                    }`}
                  >
                    {forgiveButtonText}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyChoice('time')}
                    className={`px-6 py-3 rounded-full text-sm font-semibold transition ${
                      replyChoice === 'time'
                        ? 'bg-slate-800 text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {talkSoonButtonText}
                  </button>
                </div>
                {replyChoice && (
                  <p className="text-xs text-[#5B4B8A] font-medium flex items-center justify-center gap-1.5">
                    <MessageCircle size={14} />
                    {replyChoice === 'yes'
                      ? `Thank you for giving ${senderName} a chance to talk.`
                      : `${senderName} respects your space and will wait patiently.`}
                  </p>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
