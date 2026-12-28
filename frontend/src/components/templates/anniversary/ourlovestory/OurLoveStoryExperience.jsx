import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  Clapperboard,
  Clock,
  Heart,
  Lock,
  LockOpen,
  Mail,
  MailOpen,
  Music,
  Palette,
  PartyPopper,
  Pause,
  Plane,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { hydrateOurLoveStoryConfig } from './ourLoveStoryConfig';
import CroppedPhoto from '../../../studio/CroppedPhoto';
import { EditableImage, EditableText, useStudioEdit } from '../../../studio/StudioEditContext';

const FONT_DISPLAY = { fontFamily: "'Instrument Sans', system-ui, sans-serif" };
const FONT_EDITORIAL = { fontFamily: "'Instrument Serif', Georgia, serif" };
const FONT_HAND = { fontFamily: "'Caveat', cursive" };

const LOCAL_STYLES = `
@keyframes olsFloatSlow {
  0%, 100% { transform: translateY(0px) rotate(var(--ols-rot, 0deg)); }
  50% { transform: translateY(-12px) rotate(var(--ols-rot, 0deg)); }
}
@keyframes olsFloatRev {
  0%, 100% { transform: translateY(0px) rotate(var(--ols-rot, 0deg)); }
  50% { transform: translateY(10px) rotate(var(--ols-rot, 0deg)); }
}
@keyframes olsParticle {
  0% { transform: translateY(0) scale(0.8); opacity: 0; }
  25% { opacity: 0.75; }
  75% { opacity: 0.65; }
  100% { transform: translateY(-85px) translateX(16px) scale(1.1); opacity: 0; }
}
@keyframes olsShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-8px); }
  40% { transform: translateX(8px); }
  60% { transform: translateX(-6px); }
  80% { transform: translateX(6px); }
}
@keyframes olsLightBurst {
  0% { opacity: 0; transform: scale(0.92); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes olsWave {
  0%, 100% { transform: scaleY(0.42); }
  50% { transform: scaleY(1.25); }
}
@keyframes olsCtaGlow {
  0%, 100% { box-shadow: 0 0 22px rgba(225,29,72,0.35); }
  50% { box-shadow: 0 0 40px rgba(225,29,72,0.72); }
}
.ols-float-slow { animation: olsFloatSlow 6s ease-in-out infinite; }
.ols-float-rev { animation: olsFloatRev 7s ease-in-out infinite; }
.ols-particle { animation: olsParticle var(--dur, 7s) ease-in-out var(--delay, 0s) infinite; }
.ols-shake { animation: olsShake 0.4s ease-in-out; }
.ols-burst { animation: olsLightBurst 0.48s cubic-bezier(0.16, 1, 0.3, 1) both; }
.ols-cta-glow { animation: olsCtaGlow 3s ease-in-out infinite; }
.ols-wave-playing .ols-wave-bar { animation: olsWave 0.65s ease-in-out infinite; }
.ols-wave-playing .ols-wave-bar:nth-child(2n) { animation-delay: 0.15s; }
.ols-wave-playing .ols-wave-bar:nth-child(3n) { animation-delay: 0.3s; }
.ols-sprocket {
  background-image: repeating-linear-gradient(
    to right,
    transparent 0px,
    transparent 14px,
    rgba(212,212,216,0.35) 14px,
    rgba(212,212,216,0.35) 26px,
    transparent 26px,
    transparent 40px
  );
}
.ols-paper-grid {
  background-image:
    linear-gradient(to right, rgba(221,184,255,0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(221,184,255,0.06) 1px, transparent 1px);
  background-size: 32px 32px;
}
.ols-film-grain {
  background-image: radial-gradient(rgba(255,255,255,0.06) 1px, transparent 0);
  background-size: 3px 3px;
}
@media (prefers-reduced-motion: reduce) {
  .ols-float-slow, .ols-float-rev, .ols-particle, .ols-cta-glow, .ols-wave-playing .ols-wave-bar {
    animation: none !important;
  }
}
`;

const PlanIcon = ({ type, color }) => {
  const props = { size: 28, style: { color } };
  if (type === 'palette') return <Palette {...props} />;
  if (type === 'party') return <PartyPopper {...props} />;
  if (type === 'sparkles') return <Sparkles {...props} />;
  return <Plane {...props} />;
};

const InlineListText = ({ isEditable, value, onCommit, as: Tag = 'span', multiline = false, className = '', style = {}, ariaLabel = 'Editable text' }) => {
  if (!isEditable) {
    return <Tag className={className} style={style}>{value}</Tag>;
  }
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      aria-label={ariaLabel}
      onClick={(e) => e.stopPropagation()}
      onBlur={(e) => {
        const next = e.currentTarget.innerText.replace(/\r/g, '');
        if (next !== String(value ?? '')) onCommit?.(next);
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className={`${className} outline-none rounded cursor-text hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#FDE047]/65 focus:ring-2 focus:ring-[#FDE047]/80`.trim()}
      style={style}
    >
      {value}
    </Tag>
  );
};

export function OurLoveStoryExperience({ content = {} }) {
  const { isEditable, updateField } = useStudioEdit();
  const cfg = useMemo(() => hydrateOurLoveStoryConfig(content), [content]);
  const slots = cfg.photoSlots;

  // Centralized JSON state updaters for nested lists (syncs Desktop + Mobile + Draft + Published)
  const updateChatItem = (idx, patch) => {
    if (typeof updateField !== 'function') return;
    const next = cfg.chatMessages.map((m, i) => (i === idx ? { ...m, ...patch } : m));
    updateField('chatMessages', next);
  };
  const addChatMessage = (from = 'me') => {
    if (typeof updateField !== 'function') return;
    const next = [
      ...cfg.chatMessages,
      { id: `c-${Date.now()}`, from, text: 'New message...', time: '11:45 PM', reaction: '' },
    ];
    updateField('chatMessages', next);
    setVisibleChatCount(next.length + 1);
  };
  const deleteChatMessage = (idx) => {
    if (typeof updateField !== 'function' || cfg.chatMessages.length <= 1) return;
    const next = cfg.chatMessages.filter((_, i) => i !== idx);
    updateField('chatMessages', next);
  };
  const updateScene = (idx, patch) => {
    if (typeof updateField !== 'function') return;
    const next = cfg.scenes.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    updateField('scenes', next);
  };
  const updatePolaroid = (idx, patch) => {
    if (typeof updateField !== 'function') return;
    const next = cfg.polaroids.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    updateField('polaroids', next);
  };
  const updateEnvelope = (idx, patch) => {
    if (typeof updateField !== 'function') return;
    const next = cfg.envelopes.map((e, i) => (i === idx ? { ...e, ...patch } : e));
    updateField('envelopes', next);
  };
  const updateFuturePlan = (idx, patch) => {
    if (typeof updateField !== 'function') return;
    const next = cfg.futurePlans.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    updateField('futurePlans', next);
  };

  // Music toggle (user-initiated only)
  const audioRef = useRef(null);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Wrapped carousel & counter
  const wrappedRef = useRef(null);
  const [mobileWrappedIdx, setMobileWrappedIdx] = useState(0);
  const [displayDays, setDisplayDays] = useState(cfg.daysTogether);
  const counterSectionRef = useRef(null);
  const countedRef = useRef(false);

  // Chat replay & voice note
  const [visibleChatCount, setVisibleChatCount] = useState(cfg.chatMessages.length + 1);
  const [chatTyping, setChatTyping] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const chatTimersRef = useRef([]);

  // Cinema scenes
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [sceneFading, setSceneFading] = useState(false);

  // Scrapbook note reveal (track index so edits reflect live)
  const [activeNoteIdx, setActiveNoteIdx] = useState(null);
  const activeNote = activeNoteIdx !== null ? cfg.polaroids[activeNoteIdx] : null;

  // PIN Vault
  const correctPin = String(cfg.vaultPin || '1410').replace(/\D/g, '').slice(0, 4) || '1410';
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinShaking, setPinShaking] = useState(false);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);

  // Open-When envelopes
  const [openEnvelopeIdx, setOpenEnvelopeIdx] = useState(null);

  useEffect(() => {
    setDisplayDays(cfg.daysTogether);
  }, [cfg.daysTogether]);

  // Animate days counter once when Wrapped section enters view
  useEffect(() => {
    const el = counterSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !countedRef.current) {
          countedRef.current = true;
          const target = cfg.daysTogether;
          let current = Math.max(0, target - 268);
          const step = Math.max(8, Math.ceil((target - current) / 22));
          const tick = () => {
            current += step;
            if (current >= target) {
              setDisplayDays(target);
            } else {
              setDisplayDays(current);
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [cfg.daysTogether]);

  useEffect(() => {
    return () => {
      chatTimersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const toggleMusic = () => {
    if (cfg.musicUrl && audioRef.current) {
      if (musicPlaying) {
        audioRef.current.pause();
        setMusicPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => setMusicPlaying(true))
          .catch(() => setMusicPlaying(false));
      }
    } else {
      setMusicPlaying((p) => !p);
    }
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollWrapped = (dir) => {
    if (wrappedRef.current) {
      wrappedRef.current.scrollBy({ left: dir * 400, behavior: 'smooth' });
    }
    setMobileWrappedIdx((prev) => (prev + dir + 6) % 6);
  };

  const handleReplayChat = () => {
    chatTimersRef.current.forEach((id) => clearTimeout(id));
    chatTimersRef.current = [];
    setVisibleChatCount(0);
    setChatTyping(true);
    const total = cfg.chatMessages.length + 1;
    for (let i = 1; i <= total; i++) {
      const id = setTimeout(() => {
        setVisibleChatCount(i);
        if (i === total) setChatTyping(false);
      }, i * 550);
      chatTimersRef.current.push(id);
    }
  };

  const handleSelectScene = (idx) => {
    if (idx === activeSceneIdx) return;
    setSceneFading(true);
    setTimeout(() => {
      setActiveSceneIdx(idx);
      setSceneFading(false);
    }, 150);
  };

  const handlePinDigit = (digit) => {
    if (enteredPin.length >= 4) return;
    const next = enteredPin + digit;
    setEnteredPin(next);
    setPinError(false);
    if (next.length === 4) {
      if (next === correctPin) {
        setVaultUnlocked(true);
      } else {
        setPinError(true);
        setPinShaking(true);
        setTimeout(() => {
          setPinShaking(false);
          setEnteredPin('');
        }, 460);
      }
    }
  };

  const activeScene = cfg.scenes[activeSceneIdx] || cfg.scenes[0];
  const activeSceneSlot = slots[activeScene?.slotId || 'scene_0'] || slots.scene_0;
  const activeEnvelope = openEnvelopeIdx !== null ? cfg.envelopes[openEnvelopeIdx] : null;

  const renderSlotPhoto = (slotId, className = 'w-full h-full object-cover', wrapperClassName = '', labelOverride = null) => {
    const slot = slots[slotId];
    if (!slot) return null;
    return (
      <EditableImage
        index={slot.slotIndex}
        slotId={slotId}
        label={labelOverride || slot.label}
        className={`relative overflow-hidden ${wrapperClassName}`}
      >
        <CroppedPhoto
          src={slot.src}
          alt={slot.label}
          crop={slot.crop}
          loading="eager"
          className={className}
        />
      </EditableImage>
    );
  };

  // Wrapped 6 cards definitions (used by desktop carousel & mobile stepper)
  const wrappedCards = [
    <article
      key="w1"
      className="w-full md:w-[370px] shrink-0 snap-start min-h-[430px] md:min-h-[500px] rounded-[28px] p-7 bg-gradient-to-br from-[#E11D48] via-[#9333EA] to-[#0B0914] border border-[#DDB8FF]/30 flex flex-col justify-between shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-[#0B0914]/50 text-[#FDE047] text-xs font-semibold tracking-wider">01 / 06</span>
        <Sparkles size={22} className="text-[#FDE047]" />
      </div>
      <div>
        <h3 className="text-3xl font-bold leading-tight text-white mb-4" style={FONT_DISPLAY}>
          {cfg.wrappedHeadline}
        </h3>
        <p className="text-base text-white/90 leading-relaxed">
        <EditableText fieldKey="wrappedCard1Body" label="Wrapped Card 1 Body" as="span" multiline={true}>{cfg.wrappedCard1Body}</EditableText>
      </p>
      </div>
      <div className="pt-4 border-t border-white/20 flex items-center justify-between">
        <EditableText fieldKey="wrappedCard1Note" label="Wrapped Card 1 Note" as="span" className="text-2xl text-[#FDE047]" style={FONT_HAND}>
          {cfg.wrappedCard1Note}
        </EditableText>
        <span className="text-xs font-semibold uppercase tracking-widest text-white">SWIPE →</span>
      </div>
    </article>,

    <article
      key="w2"
      className="w-full md:w-[370px] shrink-0 snap-start min-h-[430px] md:min-h-[500px] rounded-[28px] p-7 bg-[#FDE047] text-[#211B00] flex flex-col justify-between shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-[#0B0914] text-[#FDE047] text-xs font-semibold tracking-wider">02 / 06</span>
        <Clock size={22} className="text-[#E11D48]" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-1">TIME TOGETHER</p>
        <div className="text-6xl sm:text-7xl font-bold text-[#0B0914] tabular-nums" style={FONT_DISPLAY}>
          {displayDays.toLocaleString()}
        </div>
        <h3 className="text-3xl font-bold text-[#0B0914] mt-1" style={FONT_DISPLAY}>DAYS OF US</h3>
      </div>
      <p className="text-sm leading-relaxed">
        That&apos;s {cfg.hoursTogether.toLocaleString()} hours of choosing each other—and counting.
      </p>
      {isEditable && (
        <label className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0B0914] text-[#FDE047] text-[11px] font-semibold">
          <span>Start Date:</span>
          <input
            type="date"
            value={cfg.relationshipStartDate || '2022-10-14'}
            onChange={(e) => updateField?.('relationshipStartDate', e.target.value)}
            className="bg-transparent text-[#FDE047] outline-none text-[11px]"
          />
        </label>
      )}
    </article>,

    <article
      key="w3"
      className="w-full md:w-[370px] shrink-0 snap-start min-h-[430px] md:min-h-[500px] rounded-[28px] p-6 bg-[#2B2835] border border-[#DDB8FF]/30 flex flex-col justify-between shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-[#DDB8FF] text-[#2C0051] text-xs font-semibold tracking-wider">03 / 06</span>
        <span className="text-xs font-semibold text-[#DDB8FF] uppercase tracking-wider">TOP MOMENT</span>
      </div>
      {renderSlotPhoto('wrapped_memory', 'w-full h-56 md:h-64 object-cover', 'my-4 rounded-xl')}
      <div>
        <h3 className="text-xl font-bold text-[#E6E0F1] mb-1" style={FONT_DISPLAY}>
          <EditableText fieldKey="wrappedMemoryTitle" label="Wrapped Memory Title" as="span">{cfg.wrappedMemoryTitle}</EditableText>
        </h3>
        <EditableText fieldKey="wrappedMemoryCaption" label="Wrapped Memory Caption" as="p" className="text-2xl text-[#FFB3C6]" style={FONT_HAND}>
          {cfg.wrappedMemoryCaption}
        </EditableText>
      </div>
    </article>,

    <article
      key="w4"
      className="w-full md:w-[370px] shrink-0 snap-start min-h-[430px] md:min-h-[500px] rounded-[28px] p-7 bg-gradient-to-b from-[#9333EA] to-[#0F0D18] border border-[#DDB8FF]/30 flex flex-col justify-between shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-[#FFB3C6] text-[#40000C] text-xs font-semibold tracking-wider">04 / 06</span>
        <Heart size={20} className="text-[#FFB3C6]" />
      </div>
      <div className="text-center my-auto">
        <p className="text-xs font-semibold text-[#DDB8FF] uppercase tracking-widest mb-2">MOST USED NICKNAME</p>
        <div className="text-5xl sm:text-6xl italic text-[#FDE047]" style={FONT_EDITORIAL}>
          “<EditableText fieldKey="wrappedNickname" label="Nickname" as="span">{cfg.wrappedNickname}</EditableText>”
        </div>
        <EditableText fieldKey="wrappedNicknameCount" label="Nickname Count" as="p" className="text-2xl text-[#FFB3C6] mt-2" style={FONT_HAND}>
          {cfg.wrappedNicknameCount}
        </EditableText>
      </div>
      <div className="text-center">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#2B2835] text-[#E6E0F1] text-xs font-semibold">
          <EditableText fieldKey="wrappedNicknameBadge" label="Nickname Badge" as="span">{cfg.wrappedNicknameBadge}</EditableText>
        </span>
      </div>
    </article>,

    <article
      key="w5"
      className="w-full md:w-[370px] shrink-0 snap-start min-h-[430px] md:min-h-[500px] rounded-[28px] p-6 bg-[#FFB3C6] text-[#40000C] flex flex-col justify-between shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-[#0B0914] text-[#FFB3C6] text-xs font-semibold tracking-wider">05 / 06</span>
        <Heart size={20} className="text-[#E11D48] fill-[#E11D48]" />
      </div>
      {renderSlotPhoto('wrapped_partner', 'w-full h-56 md:h-64 object-cover', 'my-4 rounded-xl border-2 border-[#0B0914]')}
      <div>
        <h3 className="text-xl font-bold leading-snug" style={FONT_DISPLAY}>{cfg.wrappedPartnerTitle}</h3>
        <p className="text-sm mt-1">{cfg.wrappedPartnerNote}</p>
      </div>
    </article>,

    <article
      key="w6"
      className="w-full md:w-[370px] shrink-0 snap-start min-h-[430px] md:min-h-[500px] rounded-[28px] p-7 bg-[#E11D48] text-white flex flex-col justify-between shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <span className="px-3.5 py-1 rounded-full bg-[#0B0914] text-[#FDE047] text-xs font-semibold tracking-wider">06 / 06</span>
        <Heart size={22} className="text-[#FDE047] fill-[#FDE047]" />
      </div>
      <div>
        <div className="text-6xl sm:text-7xl font-bold text-[#FDE047] tabular-nums" style={FONT_DISPLAY}>
          {cfg.wrappedPercent}
        </div>
        <h3 className="text-3xl font-bold mt-1" style={FONT_DISPLAY}>{cfg.wrappedPercentTitle}</h3>
      </div>
      <p className="text-2xl italic" style={FONT_EDITORIAL}>{cfg.wrappedPercentQuote}</p>
    </article>,
  ];

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden antialiased selection:bg-[#E11D48] selection:text-white"
      style={{ backgroundColor: '#0B0914', color: '#E6E0F1', ...FONT_DISPLAY }}
    >
      <style>{LOCAL_STYLES}</style>
      {cfg.musicUrl && <audio ref={audioRef} src={cfg.musicUrl} loop preload="none" />}

      {/* Discreet Floating Soundtrack & Story Progress Bar */}
      <nav
        aria-label="Story soundtrack and navigation"
        className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-8 pointer-events-none"
      >
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#1C1A26]/85 backdrop-blur-md border border-[#5C3F40]">
            <span className="w-2 h-2 rounded-full bg-[#E11D48]" />
            <span className="text-[10px] sm:text-xs font-semibold text-[#D4D4D8] uppercase tracking-widest truncate">
              {cfg.openingBrandLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleMusic}
            className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#1C1A26]/85 backdrop-blur-md border border-[#5C3F40] text-[#E6E0F1] hover:border-[#DDB8FF] transition-colors cursor-pointer"
          >
            <Music size={14} className="text-[#FDE047] shrink-0" />
            <span className="text-[10px] sm:text-xs font-semibold truncate max-w-[130px] sm:max-w-none">
              {cfg.soundtrackLabel} ({musicPlaying ? 'Playing' : 'Paused'})
            </span>
          </button>
        </div>
      </nav>

      <main>
        {/* 1. SPECTACULAR OPENING */}
        <section
          id="ols-opening"
          className="relative min-h-screen flex flex-col justify-center items-center px-4 sm:px-8 py-24 overflow-hidden bg-[#0B0914]"
        >
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-32 left-1/4 w-[420px] sm:w-[520px] h-[420px] sm:h-[520px] rounded-full bg-[#9333EA]/20 blur-3xl" />
            <div className="absolute -bottom-32 right-1/4 w-[380px] sm:w-[480px] h-[380px] sm:h-[480px] rounded-full bg-[#E11D48]/20 blur-3xl" />
            <span className="ols-particle absolute top-1/3 left-[18%] w-2 h-2 rounded-full bg-[#FDE047]/70" style={{ '--dur': '6.5s', '--delay': '0s' }} />
            <span className="ols-particle absolute top-2/3 left-[28%] w-1.5 h-1.5 rounded-full bg-[#DDB8FF]/80" style={{ '--dur': '8s', '--delay': '1.2s' }} />
            <span className="ols-particle absolute top-1/2 right-[22%] w-2 h-2 rounded-full bg-[#FFB3C6]/75" style={{ '--dur': '7s', '--delay': '0.6s' }} />
          </div>

          <div className="absolute top-16 left-0 right-0 h-4 ols-sprocket opacity-40 pointer-events-none" />
          <div className="absolute bottom-8 left-0 right-0 h-4 ols-sprocket opacity-40 pointer-events-none" />

          <div className="relative z-10 max-w-[1360px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 pt-6">
            {/* Desktop Left Floating Photo */}
            <div className="hidden lg:flex lg:col-span-3 flex-col items-start">
              <figure
                className="ols-float-slow bg-[#1C1A26] p-2.5 rounded-sm border border-[#5C3F40] shadow-2xl w-64"
                style={{ '--ols-rot': '-5deg' }}
              >
                {renderSlotPhoto('hero_1', 'w-full h-72 object-cover rounded-sm')}
                <figcaption className="pt-2 text-xl text-[#FDE047] text-center" style={FONT_HAND}>
                  {cfg.heroCaption1}
                </figcaption>
              </figure>
            </div>

            {/* Center Oversized Typography */}
            <div className="lg:col-span-6 text-center flex flex-col items-center gap-5 sm:gap-6">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FDE047] text-[#211B00] text-[10px] sm:text-xs font-semibold uppercase tracking-widest">
                <EditableText fieldKey="anniversaryDateLabel" label="Anniversary Date Badge" as="span">
                  {cfg.anniversaryDateLabel}
                </EditableText>
              </span>

              <h1
                className="text-4xl sm:text-6xl lg:text-[72px] font-bold leading-[1.03] tracking-tight text-[#E6E0F1] text-balance"
                style={FONT_DISPLAY}
              >
                <EditableText fieldKey="openingHeadline" label="Opening Headline" as="span">
                  {cfg.openingHeadline}
                </EditableText>
              </h1>

              <p className="italic text-3xl sm:text-5xl text-[#DDB8FF]" style={FONT_EDITORIAL}>
                <EditableText fieldKey="partner1Name" label="Partner 1 Name" as="span">{cfg.partner1Name}</EditableText>
                {' & '}
                <EditableText fieldKey="partner2Name" label="Partner 2 Name" as="span">{cfg.partner2Name}</EditableText>
              </p>

              <p className="text-base sm:text-lg text-[#D4D4D8] max-w-xl leading-relaxed">
                <EditableText fieldKey="openingSubtext" label="Opening Subtitle" as="span" multiline={true}>
                  {cfg.openingSubtext}
                </EditableText>
              </p>

              {/* Mobile Compact Floating Photos */}
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm lg:hidden pt-1">
                <figure className="bg-[#1C1A26] p-1.5 rounded-sm border border-[#5C3F40] -rotate-2 shadow-xl">
                  {renderSlotPhoto('hero_1', 'w-full h-40 object-cover rounded-sm')}
                </figure>
                <figure className="bg-[#1C1A26] p-1.5 rounded-sm border border-[#5C3F40] rotate-2 translate-y-2 shadow-xl">
                  {renderSlotPhoto('hero_3', 'w-full h-40 object-cover rounded-sm')}
                </figure>
              </div>

              <button
                type="button"
                onClick={() => scrollTo('ols-wrapped')}
                className="ols-cta-glow mt-2 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#E11D48] text-white text-sm font-semibold tracking-wide transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>{cfg.openingCta}</span>
                <ArrowRight size={16} />
              </button>
            </div>

            {/* Desktop Right Floating Photos */}
            <div className="hidden lg:flex lg:col-span-3 flex-col gap-6 items-end">
              <figure
                className="ols-float-rev bg-[#1C1A26] p-2.5 rounded-sm border border-[#5C3F40] shadow-2xl w-56"
                style={{ '--ols-rot': '4deg' }}
              >
                {renderSlotPhoto('hero_2', 'w-full h-44 object-cover rounded-sm')}
                <figcaption className="pt-2 text-xl text-[#FFB3C6] text-center" style={FONT_HAND}>
                  {cfg.heroCaption2}
                </figcaption>
              </figure>
              <figure
                className="ols-float-slow bg-[#1C1A26] p-2.5 rounded-sm border border-[#5C3F40] shadow-2xl w-52 -translate-x-5"
                style={{ '--ols-rot': '-3deg' }}
              >
                {renderSlotPhoto('hero_3', 'w-full h-56 object-cover rounded-sm')}
                <figcaption className="pt-2 text-xl text-[#DDB8FF] text-center" style={FONT_HAND}>
                  {cfg.heroCaption3}
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 2. SPOTIFY WRAPPED-INSPIRED RELATIONSHIP RECAP */}
        <section
          id="ols-wrapped"
          ref={counterSectionRef}
          className="relative py-16 sm:py-20 px-4 sm:px-8 bg-[#0F0D18] border-t border-[#5C3F40]/40"
        >
          <div className="max-w-[1360px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold text-[#FDE047] uppercase tracking-widest block mb-1">
                  {cfg.wrappedEyebrow}
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#E6E0F1]" style={FONT_DISPLAY}>
                  <EditableText fieldKey="wrappedHeadline" label="Wrapped Headline" as="span">
                    {cfg.wrappedHeadline}
                  </EditableText>
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollWrapped(-1)}
                  aria-label="Previous Wrapped card"
                  className="w-11 h-11 rounded-full bg-[#2B2835] text-[#E6E0F1] border border-[#5C3F40] hover:bg-[#9333EA] flex items-center justify-center transition cursor-pointer"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollWrapped(1)}
                  aria-label="Next Wrapped card"
                  className="w-11 h-11 rounded-full bg-[#2B2835] text-[#E6E0F1] border border-[#5C3F40] hover:bg-[#E11D48] flex items-center justify-center transition cursor-pointer"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>

            {/* Desktop horizontal carousel */}
            <div
              ref={wrappedRef}
              className="hidden md:flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
            >
              {wrappedCards}
            </div>

            {/* Mobile touch-friendly card stepper */}
            <div className="md:hidden space-y-4">
              {wrappedCards[mobileWrappedIdx]}
              <div className="flex items-center justify-center gap-2">
                {wrappedCards.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Show wrapped card ${idx + 1}`}
                    onClick={() => setMobileWrappedIdx(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === mobileWrappedIdx ? 'w-7 bg-[#FDE047]' : 'w-2 bg-[#5C3F40]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. OUR FIRST CHAT */}
        <section id="ols-chat" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#14121D] border-t border-[#5C3F40]/40">
          <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 flex flex-col gap-5 text-center lg:text-left items-center lg:items-start">
              <span className="text-xs font-semibold text-[#FFB3C6] uppercase tracking-widest">
                {cfg.chatEyebrow}
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#E6E0F1] text-balance" style={FONT_DISPLAY}>
                <EditableText fieldKey="chatHeadline" label="Chat Headline" as="span">
                  {cfg.chatHeadline}
                </EditableText>
              </h2>
              <p className="text-base sm:text-lg text-[#D4D4D8] max-w-md">{cfg.chatSubtext}</p>
              <button
                type="button"
                onClick={handleReplayChat}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#2B2835] text-[#E6E0F1] border border-[#D4D4D8] text-sm font-semibold hover:bg-[#D4D4D8] hover:text-[#14121D] transition cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Replay Conversation</span>
              </button>
            </div>

            <div className="lg:col-span-7 flex justify-center">
              <div className="w-full max-w-lg rounded-2xl bg-[#1C1A26] border border-[#5C3F40] shadow-2xl overflow-hidden">
                <header className="px-4 sm:px-6 py-4 bg-[#2B2835] border-b border-[#5C3F40] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <EditableImage
                      index={slots.wrapped_partner.slotIndex}
                      slotId="wrapped_partner"
                      label="Chat Partner Avatar"
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-[#DDB8FF] shrink-0"
                    >
                      <CroppedPhoto
                        src={slots.wrapped_partner.src}
                        alt={cfg.partner2Name}
                        crop={slots.wrapped_partner.crop}
                        className="w-full h-full object-cover"
                      />
                    </EditableImage>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#E6E0F1] truncate">
                        <EditableText fieldKey="partner2Name" label="Partner Name" as="span">{cfg.partner2Name}</EditableText>
                      </h3>
                      <p className="text-xs font-semibold text-[#FDE047] truncate">
                        <EditableText fieldKey="chatStatus" label="Chat Status" as="span">{cfg.chatStatus}</EditableText>
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#0B0914] text-[#DDB8FF] text-[11px] font-semibold shrink-0">
                    <EditableText fieldKey="chatDatePill" label="Chat Date" as="span">{cfg.chatDatePill}</EditableText>
                  </span>
                </header>

                <div className="p-4 sm:p-6 flex flex-col gap-4 min-h-[360px] bg-[#0B0914]/60">
                  {cfg.chatMessages.map((msg, idx) => {
                    const visible = idx < visibleChatCount;
                    const isMe = msg.from === 'me';
                    return (
                      <div
                        key={msg.id || idx}
                        className={`flex flex-col gap-1 transition-all duration-300 ${isMe ? 'items-end' : 'items-start'} ${
                          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                        }`}
                      >
                        <div
                          className={`group relative max-w-[82%] px-4 py-2.5 rounded-2xl text-sm ${
                            isMe
                              ? 'rounded-tr-sm bg-[#9333EA] text-white'
                              : 'rounded-tl-sm bg-[#2B2835] text-[#E6E0F1]'
                          }`}
                        >
                          <InlineListText
                            isEditable={isEditable}
                            value={msg.text}
                            multiline
                            ariaLabel={`Chat message ${idx + 1}`}
                            onCommit={(val) => updateChatItem(idx, { text: val })}
                            as="p"
                          />
                          {(msg.reaction || isEditable) && (
                            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#0B0914] border border-[#5C3F40] text-[#FFB3C6] text-xs font-semibold">
                              <InlineListText
                                isEditable={isEditable}
                                value={msg.reaction || (isEditable ? '+♥' : '')}
                                ariaLabel={`Reaction ${idx + 1}`}
                                onCommit={(val) => updateChatItem(idx, { reaction: val === '+♥' ? '' : val })}
                              />
                            </span>
                          )}
                          {isEditable && cfg.chatMessages.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteChatMessage(idx);
                              }}
                              aria-label="Delete message"
                              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#E11D48] text-white flex items-center justify-center text-[10px] shadow hover:scale-110 transition cursor-pointer"
                            >
                              ×
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-[#D4D4D8]/70">
                          <InlineListText
                            isEditable={isEditable}
                            value={msg.time}
                            ariaLabel={`Message time ${idx + 1}`}
                            onCommit={(val) => updateChatItem(idx, { time: val })}
                          />
                          {isMe && <CheckCheck size={14} className="text-[#FDE047]" />}
                        </div>
                      </div>
                    );
                  })}

                  {/* Voice Note */}
                  <div
                    className={`flex flex-col items-end gap-1 transition-all duration-300 ${
                      visibleChatCount > cfg.chatMessages.length ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                    }`}
                  >
                    <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-[#E11D48] text-white w-64 sm:w-72">
                      <button
                        type="button"
                        onClick={() => setVoicePlaying((v) => !v)}
                        aria-label={voicePlaying ? 'Pause voice note' : 'Play voice note'}
                        className="w-9 h-9 rounded-full bg-[#0B0914]/30 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        {voicePlaying ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      <div className={`flex-1 flex items-center gap-1 h-6 ${voicePlaying ? 'ols-wave-playing' : ''}`}>
                        {[12, 20, 16, 24, 12, 20, 8, 16, 12].map((h, i) => (
                          <span
                            key={i}
                            className="ols-wave-bar w-1 rounded-full bg-white/90"
                            style={{ height: `${h}px` }}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-semibold tabular-nums">{cfg.voiceNoteDuration}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-[#D4D4D8]/70">
                      <span>{cfg.voiceNoteTime}</span>
                      <CheckCheck size={14} className="text-[#FDE047]" />
                    </div>
                  </div>

                  {chatTyping && (
                    <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#2B2835] w-fit">
                      <span className="w-2 h-2 rounded-full bg-[#DDB8FF] animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-[#DDB8FF] animate-bounce" style={{ animationDelay: '120ms' }} />
                      <span className="w-2 h-2 rounded-full bg-[#DDB8FF] animate-bounce" style={{ animationDelay: '240ms' }} />
                    </div>
                  )}

                  {isEditable && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#5C3F40]/40">
                      <button
                        type="button"
                        onClick={() => addChatMessage('them')}
                        className="px-3 py-1 rounded-full bg-[#2B2835] border border-[#DDB8FF]/40 text-[#DDB8FF] text-[11px] font-semibold cursor-pointer hover:bg-[#363340]"
                      >
                        + Received Msg
                      </button>
                      <button
                        type="button"
                        onClick={() => addChatMessage('me')}
                        className="px-3 py-1 rounded-full bg-[#9333EA]/80 text-white text-[11px] font-semibold cursor-pointer hover:bg-[#9333EA]"
                      >
                        + Sent Msg
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. OUR LOVE IS A MOVIE */}
        <section id="ols-cinema" className="relative py-16 sm:py-20 px-4 sm:px-8 bg-[#0B0914] ols-film-grain border-t border-[#5C3F40]/40">
          <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="relative rounded-xl overflow-hidden border border-[#D4D4D8]/40 shadow-2xl">
                {renderSlotPhoto('movie_poster', 'w-full h-[380px] sm:h-[520px] object-cover')}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0914] via-[#0B0914]/25 to-transparent flex flex-col justify-end p-6">
                  <span className="text-xs font-semibold text-[#FDE047] uppercase tracking-widest">{cfg.movieBadge}</span>
                  <h2 className="italic text-3xl sm:text-5xl text-[#E6E0F1] mt-1" style={FONT_EDITORIAL}>
                    Starring {cfg.partner1Name} &amp; {cfg.partner2Name}
                  </h2>
                  <p className="text-xs font-semibold text-[#D4D4D8] uppercase tracking-widest mt-1">{cfg.movieMeta}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex items-center gap-2">
                <Clapperboard size={20} className="text-[#E11D48]" />
                <span className="text-xs font-semibold text-[#DDB8FF] uppercase tracking-widest">{cfg.movieEyebrow}</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#E6E0F1]" style={FONT_DISPLAY}>
                <EditableText fieldKey="movieHeadline" label="Movie Headline" as="span">
                  {cfg.movieHeadline}
                </EditableText>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist">
                {cfg.scenes.map((scene, idx) => {
                  const active = idx === activeSceneIdx;
                  return (
                    <button
                      key={scene.id || idx}
                      type="button"
                      onClick={() => handleSelectScene(idx)}
                      className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'border-[#E11D48] bg-[#E11D48]/15 text-[#E6E0F1]'
                          : 'border-[#5C3F40] bg-[#1C1A26] text-[#E6E0F1] hover:border-[#DDB8FF]'
                      }`}
                    >
                      <span className={`text-xs font-semibold block ${active ? 'text-[#FDE047]' : 'text-[#DDB8FF]'}`}>
                        {scene.code}
                      </span>
                      <InlineListText
                        isEditable={isEditable}
                        value={scene.title}
                        ariaLabel={`Scene ${idx + 1} title`}
                        onCommit={(val) => updateScene(idx, { title: val, tag: `${scene.code} – ${val}` })}
                        className="text-base font-bold"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl overflow-hidden bg-[#1C1A26] border border-[#5C3F40]">
                <div className="h-4 ols-sprocket opacity-50 bg-[#0B0914]" />
                <div className={`transition-opacity duration-200 ${sceneFading ? 'opacity-35' : 'opacity-100'}`}>
                  {renderSlotPhoto(
                    activeSceneSlot.slotId,
                    'w-full h-56 sm:h-72 object-cover',
                    'w-full',
                    activeScene?.tag
                  )}
                </div>
                <div className="h-4 ols-sprocket opacity-50 bg-[#0B0914]" />
                <div className="p-5 sm:p-6">
                  <span className="text-xs font-semibold text-[#FDE047] uppercase tracking-widest">
                    {activeScene?.tag}
                  </span>
                  <InlineListText
                    isEditable={isEditable}
                    value={activeScene?.caption || ''}
                    multiline
                    ariaLabel="Active scene caption"
                    onCommit={(val) => updateScene(activeSceneIdx, { caption: val })}
                    as="p"
                    className="italic text-xl sm:text-2xl text-[#E6E0F1] mt-1"
                    style={FONT_EDITORIAL}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. DIGITAL SCRAPBOOK */}
        <section id="ols-scrapbook" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#1C1A26] ols-paper-grid border-t border-[#5C3F40]/40">
          <div className="max-w-[1360px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-2xl text-[#FDE047] block" style={FONT_HAND}>{cfg.scrapbookEyebrow}</span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#E6E0F1]" style={FONT_DISPLAY}>
                  <EditableText fieldKey="scrapbookHeadline" label="Scrapbook Headline" as="span">
                    {cfg.scrapbookHeadline}
                  </EditableText>
                </h2>
              </div>
              <p className="text-xl sm:text-2xl text-[#FFB3C6] md:text-right" style={FONT_HAND}>{cfg.scrapbookHint}</p>
            </div>

            {/* 2-col on mobile, 4-col on desktop */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-center">
              {cfg.polaroids.map((pol, idx) => (
                <div
                  key={pol.id || idx}
                  className={idx % 2 === 1 ? 'lg:translate-y-4' : 'lg:-translate-y-2'}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveNoteIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveNoteIdx(idx);
                      }
                    }}
                    className="group cursor-pointer relative bg-[#FDF8FF] text-[#1C1A26] p-2.5 sm:p-3.5 rounded-sm shadow-2xl transition-transform duration-200 hover:rotate-0"
                    style={{ transform: `rotate(${pol.tilt || 0}deg)` }}
                  >
                    <div
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 sm:w-20 h-5 rounded-sm opacity-85"
                      style={{ backgroundColor: pol.tapeColor || '#FDE047' }}
                    />
                    {renderSlotPhoto(pol.slotId, 'w-full h-36 sm:h-60 object-cover rounded-sm')}
                    <InlineListText
                      isEditable={isEditable}
                      value={pol.caption}
                      ariaLabel={`Polaroid ${idx + 1} caption`}
                      onCommit={(val) => updatePolaroid(idx, { caption: val })}
                      as="p"
                      className="pt-2.5 text-lg sm:text-2xl text-[#1C1A26] text-center leading-tight"
                      style={FONT_HAND}
                    />
                  </div>
                </div>
              ))}
            </div>

            {activeNote && (
              <div className="ols-burst mt-8 p-5 rounded-xl bg-[#2B2835] border border-[#DDB8FF]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <InlineListText
                    isEditable={isEditable}
                    value={activeNote.noteTitle}
                    ariaLabel="Memory note title"
                    onCommit={(val) => updatePolaroid(activeNoteIdx, { noteTitle: val })}
                    as="h3"
                    className="text-lg font-bold text-[#FDE047]"
                  />
                  <InlineListText
                    isEditable={isEditable}
                    value={activeNote.noteBody}
                    multiline
                    ariaLabel="Memory note body"
                    onCommit={(val) => updatePolaroid(activeNoteIdx, { noteBody: val })}
                    as="p"
                    className="text-2xl text-[#E6E0F1]"
                    style={FONT_HAND}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNoteIdx(null)}
                  className="self-start sm:self-center px-4 py-1.5 rounded-full bg-[#0B0914] text-[#DDB8FF] text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 6. UNLOCK OUR MEMORIES (PIN VAULT) */}
        <section id="ols-vault" className="relative py-16 sm:py-20 px-4 sm:px-8 bg-[#0B0914] border-t border-[#5C3F40]/40 overflow-hidden">
          <div className="max-w-[1000px] mx-auto text-center">
            <span className="text-xs font-semibold text-[#D4D4D8] uppercase tracking-widest block mb-2">
              {cfg.vaultEyebrow}
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-[#E6E0F1] mb-8" style={FONT_DISPLAY}>
              <EditableText fieldKey="vaultHeadline" label="Vault Headline" as="span">
                {cfg.vaultHeadline}
              </EditableText>
            </h2>

            {!vaultUnlocked ? (
              <div className="max-w-md mx-auto p-6 sm:p-8 rounded-3xl bg-[#1C1A26] border border-[#D4D4D8]/30 shadow-2xl">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5 rounded-full bg-gradient-to-br from-[#D4D4D8] to-[#363340] flex items-center justify-center shadow-lg">
                  <Lock size={30} className="text-[#14121D]" />
                </div>
                <p className="text-sm text-[#DDB8FF] mb-4">{cfg.vaultHint}</p>

                <div className={`flex justify-center gap-3 mb-4 ${pinShaking ? 'ols-shake' : ''}`}>
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className="w-12 h-14 rounded-lg bg-[#0B0914] border border-[#5C3F40] flex items-center justify-center text-2xl font-bold text-[#FDE047] tabular-nums"
                    >
                      {enteredPin[i] || '•'}
                    </span>
                  ))}
                </div>

                {pinError && (
                  <p className="text-xs font-semibold text-[#E11D48] mb-3">
                    Not quite — try our anniversary day &amp; month ({correctPin}).
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handlePinDigit(d)}
                      className="h-12 rounded-lg bg-[#2B2835] hover:bg-[#9333EA] text-[#E6E0F1] text-lg font-bold transition cursor-pointer"
                    >
                      {d}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => { setEnteredPin(''); setPinError(false); }}
                    className="h-12 rounded-lg bg-[#0B0914] text-[#D4D4D8] text-xs font-semibold cursor-pointer"
                  >
                    CLR
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePinDigit('0')}
                    className="h-12 rounded-lg bg-[#2B2835] hover:bg-[#9333EA] text-[#E6E0F1] text-lg font-bold transition cursor-pointer"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEnteredPin(correctPin); setPinError(false); setVaultUnlocked(true); }}
                    className="h-12 rounded-lg bg-[#E11D48] text-white text-xs font-semibold cursor-pointer"
                  >
                    {correctPin}
                  </button>
                </div>

                {isEditable && (
                  <div className="mt-5 pt-4 border-t border-[#5C3F40]/40 flex items-center justify-center gap-2 text-xs">
                    <span className="text-[#D4D4D8]">Custom PIN:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={cfg.vaultPin || ''}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/\D/g, '').slice(0, 4);
                        updateField?.('vaultPin', clean);
                      }}
                      className="w-20 px-2 py-1 rounded bg-[#0B0914] border border-[#FDE047]/60 text-[#FDE047] font-mono text-center"
                    />
                    <button
                      type="button"
                      onClick={() => setVaultUnlocked(true)}
                      className="px-3 py-1 rounded bg-[#9333EA] text-white font-semibold cursor-pointer"
                    >
                      Edit Letter
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="ols-burst max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-[#2B2835] border border-[#FDE047]/50 shadow-2xl text-left grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5">
                  {renderSlotPhoto('vault_secret', 'w-full h-64 sm:h-72 object-cover rounded-xl')}
                </div>
                <div className="md:col-span-7 flex flex-col gap-4">
                  <div className="inline-flex items-center gap-1.5 text-[#FDE047]">
                    <LockOpen size={18} />
                    <span className="text-xs font-semibold uppercase tracking-widest">VAULT UNLOCKED</span>
                  </div>
                  <h3 className="italic text-3xl sm:text-4xl text-[#E6E0F1]" style={FONT_EDITORIAL}>
                    <EditableText fieldKey="vaultTitle" label="Secret Letter Title" as="span">
                      {cfg.vaultTitle}
                    </EditableText>
                  </h3>
                  <EditableText
                    fieldKey="vaultLetter"
                    label="Secret Letter Body"
                    as="p"
                    multiline={true}
                    className="text-sm sm:text-base text-[#DDB8FF] leading-relaxed"
                  >
                    {cfg.vaultLetter}
                  </EditableText>
                  <button
                    type="button"
                    onClick={() => { setVaultUnlocked(false); setEnteredPin(''); }}
                    className="self-start px-4 py-1.5 rounded-full bg-[#0B0914] text-[#D4D4D8] text-xs font-semibold cursor-pointer"
                  >
                    Lock Vault Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 7. OPEN WHEN ENVELOPES */}
        <section id="ols-envelopes" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#14121D] border-t border-[#5C3F40]/40">
          <div className="max-w-[1360px] mx-auto">
            <div className="text-center mb-10">
              <span className="text-xs font-semibold text-[#FDE047] uppercase tracking-widest block mb-1">
                {cfg.envelopesEyebrow}
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#E6E0F1]" style={FONT_DISPLAY}>
                <EditableText fieldKey="envelopesHeadline" label="Envelopes Headline" as="span">
                  {cfg.envelopesHeadline}
                </EditableText>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {cfg.envelopes.map((env, idx) => (
                <button
                  key={env.id || idx}
                  type="button"
                  onClick={() => setOpenEnvelopeIdx(idx)}
                  className="text-left p-5 rounded-2xl hover:-translate-y-1.5 transition-transform flex flex-col justify-between min-h-[180px] sm:min-h-[215px] shadow-xl cursor-pointer"
                  style={{ backgroundColor: env.bg, color: env.fg }}
                >
                  <Mail size={26} />
                  <div>
                    <InlineListText
                      isEditable={isEditable}
                      value={env.code}
                      ariaLabel={`Envelope ${idx + 1} code`}
                      onCommit={(val) => updateEnvelope(idx, { code: val })}
                      className="text-[11px] font-semibold uppercase tracking-wider block mb-1 opacity-80"
                    />
                    <InlineListText
                      isEditable={isEditable}
                      value={env.title}
                      ariaLabel={`Envelope ${idx + 1} title`}
                      onCommit={(val) => updateEnvelope(idx, { title: val })}
                      className="text-base font-bold leading-snug"
                    />
                  </div>
                </button>
              ))}
            </div>

            {activeEnvelope && (
              <div
                key={openEnvelopeIdx}
                className="ols-burst mt-8 max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-[#2B2835] border border-[#DDB8FF]/40 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-[#FDE047]">
                    <MailOpen size={20} />
                    <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider">
                      {activeEnvelope.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenEnvelopeIdx(null)}
                    aria-label="Close letter"
                    className="w-9 h-9 rounded-full bg-[#0B0914] text-[#E6E0F1] flex items-center justify-center cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
                <InlineListText
                  isEditable={isEditable}
                  value={activeEnvelope.message}
                  multiline
                  ariaLabel="Open when letter message"
                  onCommit={(val) => updateEnvelope(openEnvelopeIdx, { message: val })}
                  as="p"
                  className="italic text-2xl sm:text-3xl text-[#E6E0F1] leading-snug"
                  style={FONT_EDITORIAL}
                />
              </div>
            )}
          </div>
        </section>

        {/* 8. OUR FUTURE */}
        <section id="ols-future" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#0F0D18] border-t border-[#5C3F40]/40">
          <div className="max-w-[1360px] mx-auto">
            <div className="mb-10">
              <span className="text-xs font-semibold text-[#DDB8FF] uppercase tracking-widest block mb-1">
                {cfg.futureEyebrow}
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#E6E0F1] max-w-3xl" style={FONT_DISPLAY}>
                <EditableText fieldKey="futureHeadline" label="Future Headline" as="span">
                  {cfg.futureHeadline}
                </EditableText>
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <article className="lg:col-span-5 rounded-3xl overflow-hidden bg-[#2B2835] border border-[#5C3F40] flex flex-col">
                {renderSlotPhoto('future_trip', 'w-full h-60 sm:h-64 object-cover')}
                <div className="p-6 flex-1 flex flex-col justify-center">
                  <span className="text-xs font-semibold text-[#FDE047] uppercase tracking-wider">{cfg.futureTripLabel}</span>
                  <h3 className="italic text-3xl sm:text-4xl text-[#E6E0F1] mt-1" style={FONT_EDITORIAL}>
                    <EditableText fieldKey="futureTripTitle" label="Next Trip Title" as="span">
                      {cfg.futureTripTitle}
                    </EditableText>
                  </h3>
                  <EditableText
                    fieldKey="futureTripBody"
                    label="Next Trip Description"
                    as="p"
                    multiline={true}
                    className="text-sm text-[#DDB8FF] mt-2"
                  >
                    {cfg.futureTripBody}
                  </EditableText>
                </div>
              </article>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {cfg.futurePlans.map((plan, idx) => (
                  <article
                    key={plan.id || idx}
                    className="p-6 rounded-3xl bg-[#201E2A] border border-[#5C3F40] flex flex-col justify-between gap-4"
                  >
                    <PlanIcon type={plan.icon} color={plan.color} />
                    <div>
                      <InlineListText
                        isEditable={isEditable}
                        value={plan.title}
                        ariaLabel={`Future plan ${idx + 1} title`}
                        onCommit={(val) => updateFuturePlan(idx, { title: val })}
                        as="h3"
                        className="text-xl font-bold text-[#E6E0F1]"
                        style={FONT_DISPLAY}
                      />
                      <InlineListText
                        isEditable={isEditable}
                        value={plan.body}
                        multiline
                        ariaLabel={`Future plan ${idx + 1} description`}
                        onCommit={(val) => updateFuturePlan(idx, { body: val })}
                        as="p"
                        className="text-sm text-[#DDB8FF] mt-1"
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 9. EMOTIONAL FINALE */}
        <section id="ols-finale" className="relative py-20 sm:py-24 px-4 sm:px-8 bg-[#0B0914] border-t border-[#5C3F40]/40 overflow-hidden text-center">
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-[460px] sm:w-[640px] h-[460px] sm:h-[640px] rounded-full bg-[#E11D48]/20 blur-3xl" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-6">
            <p className="text-xs sm:text-sm font-semibold text-[#DDB8FF] uppercase tracking-widest">
              {cfg.finaleEyebrow}
            </p>
            <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-bold leading-[1.03] text-[#E6E0F1]" style={FONT_DISPLAY}>
              <EditableText fieldKey="finaleHeadline" label="Finale Headline" as="span">
                {cfg.finaleHeadline}
              </EditableText>
            </h2>

            <div className="w-full max-w-2xl rounded-3xl overflow-hidden border border-[#DDB8FF]/40 shadow-2xl my-2">
              {renderSlotPhoto('finale_couple', 'w-full h-64 sm:h-96 object-cover')}
            </div>

            <EditableText
              fieldKey="finaleMessage"
              label="Final Anniversary Message"
              as="p"
              multiline={true}
              className="italic text-2xl sm:text-3xl text-[#FDE047] max-w-2xl"
              style={FONT_EDITORIAL}
            >
              {cfg.finaleMessage}
            </EditableText>

            <button
              type="button"
              onClick={() => scrollTo('ols-opening')}
              className="mt-2 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#E11D48] text-white text-sm font-semibold hover:scale-105 transition-transform shadow-2xl shadow-[#E11D48]/40 cursor-pointer"
            >
              <RotateCcw size={16} />
              <span>{cfg.finaleCta}</span>
            </button>

            {isEditable && (
              <p className="text-[11px] text-[#D4D4D8]/60 pt-2">
                Studio Mode: Click any highlighted text or photo slot to customize.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default OurLoveStoryExperience;
