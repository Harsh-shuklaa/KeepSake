import React, { useState } from 'react';
import { Flame, MailOpen, Heart, Star, Gem, Gift, RotateCcw, MapPin } from 'lucide-react';
import confetti from 'canvas-confetti';

const OccasionInteractiveDemo = ({ design, occasion }) => {
  const { demoType, primaryColor, secondaryColor, accentColor, surfaceColor, borderColor, textColor, mutedColor, isDark, headingFontCss } = design;

  // Birthday cake state
  const [candles, setCandles] = useState([true, true, true]);
  // Valentine wax-seal letter state
  const [letterOpen, setLetterOpen] = useState(false);
  // Anniversary timeline state
  const [activeMilestone, setActiveMilestone] = useState(0);
  // Apology note state
  const [noteUnfolded, setNoteUnfolded] = useState(false);
  const [apologyAck, setApologyAck] = useState(false);
  // Best friend flip cards state
  const [flippedCard, setFlippedCard] = useState(null);
  // Miss you night sky stars
  const [activeStar, setActiveStar] = useState(0);
  // Proposal ring box
  const [ringBoxOpen, setRingBoxOpen] = useState(false);
  const [proposalYes, setProposalYes] = useState(false);
  // Long distance bridge slider
  const [distanceKm, setDistanceKm] = useState(2400);
  // Parents & Family album tab
  const [albumIdx, setAlbumIdx] = useState(0);
  // Just Because surprise box
  const [boxPopped, setBoxPopped] = useState(false);

  const blowCandle = (idx) => {
    const next = [...candles];
    next[idx] = false;
    setCandles(next);
    if (next.every((c) => !c)) {
      confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.65 },
        colors: [primaryColor, secondaryColor, accentColor],
      });
    }
  };

  const resetDemo = () => {
    setCandles([true, true, true]);
    setLetterOpen(false);
    setNoteUnfolded(false);
    setApologyAck(false);
    setFlippedCard(null);
    setRingBoxOpen(false);
    setProposalYes(false);
    setDistanceKm(2400);
    setBoxPopped(false);
  };

  const renderDemoBody = () => {
    switch (demoType) {
      case 'birthday-cake': {
        const allOut = candles.every((c) => !c);
        return (
          <div className="space-y-5 text-center">
            <div className="flex justify-center gap-6 py-2">
              {candles.map((lit, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => blowCandle(i)}
                  className="flex flex-col items-center gap-1.5 group focus:outline-none"
                  aria-label={`Blow out candle ${i + 1}`}
                >
                  <Flame
                    size={32}
                    className={`transition-all ${lit ? 'animate-pulse scale-110' : 'opacity-20 scale-90'}`}
                    style={{ color: lit ? accentColor : mutedColor, fill: lit ? accentColor : 'transparent' }}
                  />
                  <div
                    className="w-4 h-14 rounded-md shadow-sm"
                    style={{ backgroundColor: i === 1 ? secondaryColor : primaryColor }}
                  />
                </button>
              ))}
            </div>
            <div className="h-5 w-48 mx-auto rounded-full" style={{ backgroundColor: `${primaryColor}25` }} />
            <p className="text-sm font-medium" style={{ color: textColor }}>
              {allOut ? 'Wish made! Confetti unlocked — imagine their smile!' : 'Tap each candle flame to blow it out'}
            </p>
          </div>
        );
      }

      case 'love-letter':
        return (
          <div className="max-w-md mx-auto text-center space-y-4">
            {!letterOpen ? (
              <button
                type="button"
                onClick={() => setLetterOpen(true)}
                className="w-full p-8 rounded-2xl border-2 border-dashed transition hover:scale-[1.01] space-y-3"
                style={{ borderColor: `${primaryColor}45`, backgroundColor: `${secondaryColor}22` }}
              >
                <div
                  className="w-14 h-14 rounded-full mx-auto flex items-center justify-center text-white shadow-md"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Heart size={22} className="fill-current" />
                </div>
                <p className="font-semibold text-sm" style={{ color: textColor }}>
                  Tap the Wax Seal to Unseal Love Letter
                </p>
              </button>
            ) : (
              <div
                className="p-6 sm:p-8 rounded-2xl border text-left space-y-3 shadow-sm"
                style={{ borderColor: `${primaryColor}30`, backgroundColor: '#FFFDFD' }}
              >
                <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: primaryColor }}>
                  My Dearest,
                </p>
                <p className="text-sm leading-relaxed italic" style={{ color: textColor }}>
                  “Every ordinary Tuesday feels softer because you are in my life. Thank you for being my favorite person and my quietest peace.”
                </p>
                <p className="text-xs font-semibold pt-1" style={{ color: mutedColor }}>
                  — Forever Yours
                </p>
              </div>
            )}
          </div>
        );

      case 'anniversary-timeline': {
        const milestones = [
          { year: 'Day 01', title: 'The First Hello', note: 'Nervous laughs, two coffees, and talking until the café closed.' },
          { year: 'Year 01', title: 'Our First Trip', note: 'Missed a train, found a hidden sunset spot, laughed the whole way.' },
          { year: 'Today', title: 'Still My Favorite', note: 'Every chapter with you only gets warmer and deeper.' },
        ];
        return (
          <div className="max-w-lg mx-auto space-y-5">
            <div className="flex justify-center gap-2">
              {milestones.map((m, i) => (
                <button
                  key={m.year}
                  type="button"
                  onClick={() => setActiveMilestone(i)}
                  className="px-4 py-2 rounded-full text-xs font-semibold border transition"
                  style={{
                    backgroundColor: activeMilestone === i ? primaryColor : 'transparent',
                    color: activeMilestone === i ? '#FFFFFF' : textColor,
                    borderColor: activeMilestone === i ? primaryColor : borderColor,
                  }}
                >
                  {m.year}
                </button>
              ))}
            </div>
            <div className="p-6 rounded-2xl border text-center space-y-2" style={{ borderColor, backgroundColor: `${secondaryColor}35` }}>
              <h4 className="text-xl font-semibold" style={{ fontFamily: headingFontCss, color: textColor }}>
                {milestones[activeMilestone].title}
              </h4>
              <p className="text-sm" style={{ color: mutedColor }}>
                {milestones[activeMilestone].note}
              </p>
            </div>
          </div>
        );
      }

      case 'apology-note':
        return (
          <div className="max-w-md mx-auto text-center space-y-4">
            {!noteUnfolded ? (
              <button
                type="button"
                onClick={() => setNoteUnfolded(true)}
                className="w-full p-7 rounded-xl border transition space-y-2"
                style={{ borderColor, backgroundColor: '#FFFCFA' }}
              >
                <MailOpen size={24} className="mx-auto" style={{ color: primaryColor }} />
                <p className="text-sm font-medium" style={{ color: textColor }}>
                  Tap gently to unfold this note
                </p>
              </button>
            ) : (
              <div className="p-6 rounded-xl border text-left space-y-4" style={{ borderColor, backgroundColor: '#FFFCFA' }}>
                <p className="text-sm leading-relaxed" style={{ color: textColor }}>
                  I am truly sorry for how I made you feel. You mean far too much to me for pride to get in the way. Whenever you’re ready, I’m here to listen.
                </p>
                <button
                  type="button"
                  onClick={() => setApologyAck(true)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border transition"
                  style={{
                    borderColor: primaryColor,
                    backgroundColor: apologyAck ? primaryColor : 'transparent',
                    color: apologyAck ? '#FFFFFF' : primaryColor,
                  }}
                >
                  {apologyAck ? 'Thank you for reading this ♥' : 'I appreciate your honesty'}
                </button>
              </div>
            )}
          </div>
        );

      case 'friendship-cards': {
        const cards = [
          { front: 'Card #1 · Inside Joke', back: 'Remember when we swore we’d only stay 20 minutes and closed the place?' },
          { front: 'Card #2 · Real Talk', back: 'You’re the first person I text with good news and bad news.' },
          { front: 'Card #3 · Promise', back: 'No matter how busy life gets, I’m always in your corner.' },
        ];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {cards.map((c, i) => {
              const isFlipped = flippedCard === i;
              return (
                <button
                  key={c.front}
                  type="button"
                  onClick={() => setFlippedCard(isFlipped ? null : i)}
                  className="p-5 rounded-2xl border-2 text-left transition min-h-[120px] flex flex-col justify-center"
                  style={{
                    borderColor: isFlipped ? primaryColor : accentColor,
                    backgroundColor: isFlipped ? `${primaryColor}12` : '#FFFFFF',
                  }}
                >
                  <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: isFlipped ? primaryColor : secondaryColor }}>
                    {isFlipped ? 'Unlocked' : 'Tap to Flip'}
                  </p>
                  <p className="text-sm font-medium" style={{ color: textColor }}>
                    {isFlipped ? c.back : c.front}
                  </p>
                </button>
              );
            })}
          </div>
        );
      }

      case 'night-sky': {
        const stars = [
          { label: 'Star 01', msg: 'Looked at the moon tonight and wished you were standing right beside me.' },
          { label: 'Star 02', msg: 'Every quiet song on my drive home reminds me of your laugh.' },
          { label: 'Star 03', msg: 'Counting the days until I don’t have to say goodnight over a screen.' },
        ];
        return (
          <div className="max-w-lg mx-auto space-y-5 text-center">
            <div className="flex justify-center gap-6">
              {stars.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setActiveStar(i)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border transition ${
                      activeStar === i ? 'scale-110' : 'opacity-70'
                    }`}
                    style={{
                      borderColor: accentColor,
                      backgroundColor: activeStar === i ? `${primaryColor}35` : 'rgba(255,255,255,0.05)',
                    }}
                  >
                    <Star size={18} style={{ color: accentColor, fill: activeStar === i ? accentColor : 'transparent' }} />
                  </div>
                  <span className="text-[11px]" style={{ color: mutedColor }}>{s.label}</span>
                </button>
              ))}
            </div>
            <p className="text-sm italic px-4 py-3 rounded-xl border" style={{ borderColor, color: textColor, backgroundColor: 'rgba(255,255,255,0.04)' }}>
              “{stars[activeStar].msg}”
            </p>
          </div>
        );
      }

      case 'proposal-reveal':
        return (
          <div className="max-w-md mx-auto text-center space-y-4">
            {!ringBoxOpen ? (
              <button
                type="button"
                onClick={() => setRingBoxOpen(true)}
                className="w-full p-8 rounded-2xl border transition hover:scale-[1.01] space-y-3"
                style={{ borderColor: primaryColor, backgroundColor: `${secondaryColor}45` }}
              >
                <Gem size={32} className="mx-auto" style={{ color: primaryColor }} />
                <p className="text-sm font-semibold" style={{ color: textColor }}>
                  Tap to Open the Velvet Ring Box
                </p>
              </button>
            ) : (
              <div className="p-6 rounded-2xl border space-y-4" style={{ borderColor: primaryColor, backgroundColor: `${secondaryColor}35` }}>
                <h4 className="text-2xl font-semibold" style={{ fontFamily: headingFontCss, color: primaryColor }}>
                  Will you marry me?
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setProposalYes(true);
                    confetti({ particleCount: 100, spread: 80, colors: [primaryColor, '#FAF6EE', secondaryColor] });
                  }}
                  className="px-6 py-2.5 rounded-full text-xs font-bold transition"
                  style={{ backgroundColor: primaryColor, color: '#140C0F' }}
                >
                  {proposalYes ? 'Forever Begins Now ✨' : 'Yes, a thousand times!'}
                </button>
              </div>
            )}
          </div>
        );

      case 'distance-bridge':
        return (
          <div className="max-w-md mx-auto space-y-4 text-center">
            <div className="flex items-center justify-between text-xs font-semibold" style={{ color: mutedColor }}>
              <span className="inline-flex items-center gap-1"><MapPin size={13} style={{ color: accentColor }} /> City A</span>
              <span style={{ color: textColor }}>{distanceKm === 0 ? 'Together at last ♥' : `${distanceKm} km apart`}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={13} style={{ color: secondaryColor }} /> City B</span>
            </div>
            <input
              type="range"
              min="0"
              max="2400"
              step="100"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full accent-indigo-400 cursor-pointer"
              aria-label="Slide distance to togetherness"
            />
            <p className="text-xs" style={{ color: mutedColor }}>
              Drag the slider to 0 km to close the distance
            </p>
          </div>
        );

      case 'family-album': {
        const frames = [
          { title: 'Childhood Mornings', quote: 'Thank you for every packed lunch, bedtime story, and quiet sacrifice.' },
          { title: 'Family Dinners', quote: 'No matter where life takes us, your table is always home.' },
          { title: 'Always Grateful', quote: 'Everything good in me started with the love you gave.' },
        ];
        return (
          <div className="max-w-lg mx-auto space-y-4 text-center">
            <div className="flex flex-wrap justify-center gap-2">
              {frames.map((f, i) => (
                <button
                  key={f.title}
                  type="button"
                  onClick={() => setAlbumIdx(i)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition"
                  style={{
                    backgroundColor: albumIdx === i ? primaryColor : 'transparent',
                    color: albumIdx === i ? '#FFFFFF' : textColor,
                    borderColor: albumIdx === i ? primaryColor : borderColor,
                  }}
                >
                  {f.title}
                </button>
              ))}
            </div>
            <div className="p-6 rounded-2xl border" style={{ borderColor, backgroundColor: `${secondaryColor}35` }}>
              <p className="text-sm italic" style={{ color: textColor }}>
                “{frames[albumIdx].quote}”
              </p>
            </div>
          </div>
        );
      }

      default:
        return (
          <div className="max-w-md mx-auto text-center space-y-4">
            <button
              type="button"
              onClick={() => {
                setBoxPopped(true);
                confetti({ particleCount: 55, spread: 60, colors: [primaryColor, secondaryColor, accentColor] });
              }}
              className="w-full p-7 rounded-3xl border transition hover:-translate-y-0.5 space-y-2"
              style={{ borderColor, backgroundColor: `${primaryColor}12` }}
            >
              <Gift size={28} className="mx-auto" style={{ color: primaryColor }} />
              <p className="text-sm font-semibold" style={{ color: textColor }}>
                {boxPopped
                  ? 'Reminder: You make the world noticeably brighter just by being in it!'
                  : 'Tap to Unwrap an Instant Smile'}
              </p>
            </button>
          </div>
        );
    }
  };

  return (
    <section
      id="interactive-demo"
      className="rounded-3xl border p-6 sm:p-10 space-y-6"
      style={{
        backgroundColor: surfaceColor,
        borderColor,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: isDark ? accentColor : primaryColor }}>
            Interactive Preview
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold mt-1" style={{ fontFamily: headingFontCss, color: textColor }}>
            Experience a Live {occasion.name} Moment
          </h2>
        </div>
        <button
          type="button"
          onClick={resetDemo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium"
          style={{ borderColor, color: mutedColor }}
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {renderDemoBody()}
    </section>
  );
};

export default OccasionInteractiveDemo;
