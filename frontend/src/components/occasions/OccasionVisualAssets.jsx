import React from 'react';

export const OccasionHeroIllustration = ({ design, occasionName }) => {
  const { presetKey, primaryColor, secondaryColor, accentColor, isDark } = design;

  switch (presetKey) {
    case 'birthday':
      return (
        <div className="relative flex items-center justify-center p-6">
          <div
            className="absolute inset-4 rounded-full blur-2xl opacity-30"
            style={{ background: `radial-gradient(circle, ${accentColor}, ${primaryColor})` }}
          />
          <svg viewBox="0 0 260 240" className="relative w-56 h-52 sm:w-64 sm:h-60 drop-shadow-md" aria-label={occasionName}>
            {/* Floating balloons */}
            <ellipse cx="48" cy="54" rx="18" ry="22" fill={secondaryColor} opacity="0.85" />
            <path d="M48 76 Q44 96 52 114" stroke={secondaryColor} strokeWidth="1.5" fill="none" opacity="0.6" />
            <ellipse cx="212" cy="48" rx="16" ry="20" fill={accentColor} opacity="0.9" />
            <path d="M212 68 Q216 90 206 108" stroke={accentColor} strokeWidth="1.5" fill="none" opacity="0.7" />
            {/* Confetti dots */}
            <circle cx="90" cy="36" r="4" fill={primaryColor} />
            <circle cx="172" cy="32" r="5" fill={secondaryColor} />
            <rect x="28" cy="110" width="8" height="8" rx="2" transform="rotate(20 32 114)" fill={accentColor} />
            <rect x="220" y="116" width="8" height="8" rx="2" transform="rotate(-15 224 120)" fill={primaryColor} />
            {/* Cake plate */}
            <ellipse cx="130" cy="196" rx="84" ry="14" fill="#FFFFFF" stroke={primaryColor} strokeOpacity="0.25" strokeWidth="2" />
            {/* Bottom cake tier */}
            <rect x="64" y="142" width="132" height="50" rx="14" fill={primaryColor} />
            <path d="M64 156 Q80 168 96 156 Q112 168 130 156 Q148 168 164 156 Q180 168 196 156 L196 142 Q196 136 188 136 L72 136 Q64 136 64 142 Z" fill="#FFF8EE" />
            {/* Top cake tier */}
            <rect x="86" y="100" width="88" height="40" rx="12" fill={secondaryColor} />
            <path d="M86 112 Q100 122 114 112 Q130 122 146 112 Q160 122 174 112 L174 100 Q174 94 166 94 L94 94 Q86 94 86 100 Z" fill={accentColor} />
            {/* Candles */}
            {[105, 130, 155].map((cx, i) => (
              <g key={cx}>
                <rect x={cx - 4} y="68" width="8" height="28" rx="3" fill={i === 1 ? primaryColor : '#FFFFFF'} />
                <path d={`M${cx} 48 Q${cx + 7} 58 ${cx} 66 Q${cx - 7} 58 ${cx} 48 Z`} fill={accentColor} />
              </g>
            ))}
          </svg>
        </div>
      );

    case 'valentines-day':
      return (
        <div className="relative flex items-center justify-center p-6">
          <div
            className="absolute inset-6 rounded-full blur-2xl opacity-35"
            style={{ backgroundColor: secondaryColor }}
          />
          <svg viewBox="0 0 260 220" className="relative w-60 h-52 drop-shadow-sm" aria-label={occasionName}>
            {/* Envelope back */}
            <rect x="30" y="58" width="200" height="130" rx="14" fill="#FFFDFD" stroke={primaryColor} strokeOpacity="0.22" strokeWidth="2" />
            {/* Letter peeking out */}
            <rect x="52" y="30" width="156" height="90" rx="8" fill="#FFFFFF" stroke={accentColor} strokeOpacity="0.35" strokeWidth="1.5" />
            <line x1="76" y1="54" x2="184" y2="54" stroke={primaryColor} strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
            <line x1="76" y1="70" x2="162" y2="70" stroke={primaryColor} strokeOpacity="0.18" strokeWidth="2" strokeLinecap="round" />
            {/* Envelope flaps */}
            <path d="M30 72 L130 138 L230 72" fill="none" stroke={primaryColor} strokeOpacity="0.25" strokeWidth="2" />
            <path d="M30 184 L106 124 M230 184 L154 124" stroke={primaryColor} strokeOpacity="0.15" strokeWidth="2" />
            {/* Wax seal */}
            <circle cx="130" cy="136" r="20" fill={primaryColor} />
            <circle cx="130" cy="136" r="15" fill="none" stroke="#F4C2C2" strokeOpacity="0.55" strokeWidth="1.2" />
            <path d="M130 144 C130 144 120 137 120 131 C120 128 122.5 126 125 126 C127.5 126 129 127.5 130 129.5 C131 127.5 132.5 126 135 126 C137.5 126 140 128 140 131 C140 137 130 144 130 144 Z" fill="#F4C2C2" />
          </svg>
        </div>
      );

    case 'anniversary':
      return (
        <div className="relative flex items-center justify-center p-6">
          <svg viewBox="0 0 260 220" className="w-60 h-52" aria-label={occasionName}>
            <rect x="44" y="26" width="172" height="168" rx="86" fill="#FFFFFF" stroke={accentColor} strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="110" cy="110" r="34" fill="none" stroke={accentColor} strokeWidth="3.5" />
            <circle cx="150" cy="110" r="34" fill="none" stroke={primaryColor} strokeWidth="3.5" />
            <line x1="65" y1="162" x2="195" y2="162" stroke={primaryColor} strokeOpacity="0.3" strokeWidth="1.5" />
            <circle cx="80" cy="162" r="3.5" fill={accentColor} />
            <circle cx="130" cy="162" r="4.5" fill={primaryColor} />
            <circle cx="180" cy="162" r="3.5" fill={accentColor} />
          </svg>
        </div>
      );

    case 'apology':
      return (
        <div className="relative flex items-center justify-center p-4">
          <svg viewBox="0 0 240 160" className="w-52 h-36 opacity-90" aria-label={occasionName}>
            <rect x="30" y="24" width="180" height="112" rx="10" fill="#FFFCFA" stroke={primaryColor} strokeOpacity="0.25" strokeWidth="1.5" />
            <line x1="58" y1="54" x2="182" y2="54" stroke={accentColor} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
            <line x1="58" y1="74" x2="168" y2="74" stroke={primaryColor} strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
            <line x1="58" y1="94" x2="144" y2="94" stroke={primaryColor} strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
            <circle cx="174" cy="108" r="10" fill={secondaryColor} />
          </svg>
        </div>
      );

    case 'best-friend':
      return (
        <div className="relative flex items-center justify-center p-4">
          <div className="grid grid-cols-2 gap-3 rotate-1">
            <div className="w-28 h-32 rounded-xl bg-white p-2 shadow-md border-2 -rotate-3" style={{ borderColor: accentColor }}>
              <div className="w-full h-20 rounded-lg flex items-center justify-center text-2xl" style={{ backgroundColor: `${primaryColor}20` }}>
                ✌️
              </div>
              <p className="text-[10px] font-bold text-center mt-1.5" style={{ color: primaryColor }}>Day Ones</p>
            </div>
            <div className="w-28 h-32 rounded-xl bg-white p-2 shadow-md border-2 rotate-3 translate-y-3" style={{ borderColor: secondaryColor }}>
              <div className="w-full h-20 rounded-lg flex items-center justify-center text-2xl" style={{ backgroundColor: `${secondaryColor}18` }}>
                📸
              </div>
              <p className="text-[10px] font-bold text-center mt-1.5" style={{ color: secondaryColor }}>Core Memory</p>
            </div>
          </div>
        </div>
      );

    case 'miss-you':
    case 'long-distance':
      return (
        <div className="relative flex items-center justify-center p-6">
          <div
            className="absolute inset-4 rounded-full blur-3xl opacity-30"
            style={{ background: `radial-gradient(circle, ${primaryColor}, transparent)` }}
          />
          <svg viewBox="0 0 260 220" className="relative w-60 h-52" aria-label={occasionName}>
            {/* Stars */}
            {[
              [42, 48, 2.5], [88, 28, 2], [204, 44, 3], [220, 96, 2], [52, 146, 2.5], [190, 152, 2],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill={accentColor} opacity={0.85} />
            ))}
            {/* Crescent moon */}
            <path
              d="M148 52 A44 44 0 1 0 184 124 A34 34 0 1 1 148 52 Z"
              fill={secondaryColor}
              opacity="0.95"
            />
            {/* Distance arc for long-distance */}
            <path
              d="M44 176 Q130 118 216 176"
              fill="none"
              stroke={primaryColor}
              strokeWidth="2"
              strokeDasharray="5 5"
              opacity="0.75"
            />
            <circle cx="44" cy="176" r="5" fill={accentColor} />
            <circle cx="216" cy="176" r="5" fill={secondaryColor} />
          </svg>
        </div>
      );

    case 'proposal':
      return (
        <div className="relative flex items-center justify-center p-6">
          <div
            className="absolute inset-6 rounded-full blur-3xl opacity-25"
            style={{ backgroundColor: primaryColor }}
          />
          <svg viewBox="0 0 260 220" className="relative w-56 h-52" aria-label={occasionName}>
            {/* Velvet Ring Box */}
            <rect x="64" y="106" width="132" height="74" rx="16" fill={secondaryColor} stroke={primaryColor} strokeWidth="2" />
            <path d="M74 106 L186 106 L176 74 Q130 58 84 74 Z" fill="#3B0B17" stroke={primaryColor} strokeWidth="1.5" />
            {/* Ring */}
            <circle cx="130" cy="108" r="22" fill="none" stroke={primaryColor} strokeWidth="4" />
            <polygon points="130,72 142,84 130,94 118,84" fill="#FAF6EE" stroke={primaryColor} strokeWidth="1.5" />
            {/* Sparkles */}
            <path d="M130 46 L133 54 L141 57 L133 60 L130 68 L127 60 L119 57 L127 54 Z" fill={primaryColor} />
          </svg>
        </div>
      );

    case 'parents-family':
      return (
        <div className="relative flex items-center justify-center p-6">
          <svg viewBox="0 0 260 220" className="w-56 h-52" aria-label={occasionName}>
            <path d="M54 192 L54 100 A76 76 0 0 1 206 100 L206 192 Z" fill="#FFFFFF" stroke={primaryColor} strokeWidth="2" />
            <path d="M68 182 L68 102 A62 62 0 0 1 192 102 L192 182 Z" fill={secondaryColor} fillOpacity="0.45" />
            <circle cx="130" cy="96" r="24" fill={primaryColor} fillOpacity="0.18" />
            <path d="M130 108 C130 108 114 97 114 88 C114 83 118 80 122 80 C125.5 80 128.5 82.5 130 85.5 C131.5 82.5 134.5 80 138 80 C142 80 146 83 146 88 C146 97 130 108 130 108 Z" fill={primaryColor} />
            <line x1="90" y1="150" x2="170" y2="150" stroke={primaryColor} strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );

    default:
      return (
        <div className="relative flex items-center justify-center p-6">
          <div
            className="absolute inset-6 rounded-full blur-2xl opacity-30"
            style={{ backgroundColor: isDark ? primaryColor : secondaryColor }}
          />
          <svg viewBox="0 0 240 200" className="relative w-52 h-44" aria-label={occasionName}>
            <rect x="60" y="76" width="120" height="86" rx="16" fill={primaryColor} />
            <rect x="52" y="58" width="136" height="26" rx="10" fill={secondaryColor} />
            <rect x="112" y="58" width="16" height="104" fill="#FFFFFF" fillOpacity="0.7" />
            <path d="M120 58 C100 32 80 42 96 58 Z" fill={accentColor} />
            <path d="M120 58 C140 32 160 42 144 58 Z" fill={accentColor} />
          </svg>
        </div>
      );
  }
};
