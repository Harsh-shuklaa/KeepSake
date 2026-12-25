// Bespoke template preview artwork for Keepsake homepage occasion cards.
// Uses actual Keepsake occasion palettes and template motifs as crisp SVG data URIs
// so every occasion has a unique, high-craft visual with zero broken images.

const svgToDataUri = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;

const wrapSvg = (defs, body) =>
  svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750" preserveAspectRatio="xMidYMid slice">
      <defs>${defs}</defs>
      ${body}
    </svg>
  `);

const OCCASION_ARTWORK_BUILDERS = {
  birthday: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FF9A62"/>
        <stop offset="50%" stop-color="#FF6B4A"/>
        <stop offset="100%" stop-color="#7C3AED"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="38%" r="48%">
        <stop offset="0%" stop-color="#FFF3C4" stop-opacity="0.75"/>
        <stop offset="100%" stop-color="#FF6B4A" stop-opacity="0"/>
      </radialGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect width="600" height="750" fill="url(#glow)"/>
      <circle cx="110" cy="145" r="56" fill="#FBBF24" opacity="0.88"/>
      <path d="M110 201 Q98 250 118 295" stroke="#FFF8EE" stroke-width="2.5" fill="none" opacity="0.7"/>
      <circle cx="492" cy="128" r="46" fill="#F472B6" opacity="0.9"/>
      <path d="M492 174 Q504 224 484 270" stroke="#FFF8EE" stroke-width="2.5" fill="none" opacity="0.7"/>
      <circle cx="430" cy="200" r="34" fill="#38BDF8" opacity="0.82"/>
      <g transform="translate(155, 210) rotate(-4)">
        <rect width="290" height="320" rx="22" fill="#FFFDF9" opacity="0.96"/>
        <rect x="20" y="20" width="250" height="225" rx="14" fill="#FFF1E6"/>
        <ellipse cx="145" cy="212" rx="82" ry="12" fill="#F5D0C5"/>
        <rect x="85" y="156" width="120" height="52" rx="12" fill="#FF6B4A"/>
        <path d="M85 170 Q105 182 125 170 Q145 182 165 170 Q185 182 205 170 L205 156 L85 156 Z" fill="#FFF8EE"/>
        <rect x="103" y="114" width="84" height="44" rx="10" fill="#FBBF24"/>
        <rect x="122" y="82" width="8" height="32" rx="4" fill="#FFFFFF"/>
        <rect x="141" y="76" width="8" height="38" rx="4" fill="#7C3AED"/>
        <rect x="160" y="82" width="8" height="32" rx="4" fill="#FFFFFF"/>
        <path d="M126 62 Q132 72 126 80 Q120 72 126 62 Z" fill="#FF6B4A"/>
        <path d="M145 55 Q152 66 145 74 Q138 66 145 55 Z" fill="#FBBF24"/>
        <path d="M164 62 Q170 72 164 80 Q158 72 164 62 Z" fill="#FF6B4A"/>
        <rect x="52" y="264" width="186" height="10" rx="5" fill="#E7D5C8"/>
        <rect x="84" y="284" width="122" height="8" rx="4" fill="#F0E2D8"/>
      </g>
      <circle cx="80" cy="340" r="8" fill="#FBBF24"/>
      <circle cx="520" cy="310" r="10" fill="#FFF8EE" opacity="0.8"/>
      <rect x="92" y="420" width="14" height="14" rx="3" transform="rotate(24 99 427)" fill="#38BDF8"/>
      <rect x="498" y="405" width="12" height="12" rx="3" transform="rotate(-18 504 411)" fill="#FBBF24"/>`
    ),

  'valentines-day': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#5B1024"/>
        <stop offset="55%" stop-color="#8B1D3B"/>
        <stop offset="100%" stop-color="#D96C83"/>
      </linearGradient>
      <radialGradient id="rose" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stop-color="#FFD1DC" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#5B1024" stop-opacity="0"/>
      </radialGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect width="600" height="750" fill="url(#rose)"/>
      <circle cx="140" cy="140" r="110" fill="#F4C2C2" opacity="0.12"/>
      <circle cx="480" cy="210" r="130" fill="#FFB6C1" opacity="0.12"/>
      <g transform="translate(120, 175)">
        <rect x="28" y="0" width="304" height="210" rx="18" fill="#FFFDFB" opacity="0.96"/>
        <line x1="68" y1="48" x2="292" y2="48" stroke="#D96C83" stroke-width="4" stroke-linecap="round" opacity="0.4"/>
        <line x1="68" y1="78" x2="255" y2="78" stroke="#8B1D3B" stroke-width="3" stroke-linecap="round" opacity="0.22"/>
        <line x1="68" y1="104" x2="220" y2="104" stroke="#8B1D3B" stroke-width="3" stroke-linecap="round" opacity="0.18"/>
        <rect x="0" y="105" width="360" height="225" rx="22" fill="#FFF5F7" stroke="#F4C2C2" stroke-width="2"/>
        <path d="M0 120 L180 235 L360 120" fill="none" stroke="#D96C83" stroke-width="3" opacity="0.45"/>
        <circle cx="180" cy="222" r="34" fill="#7A1631"/>
        <circle cx="180" cy="222" r="26" fill="none" stroke="#F4C2C2" stroke-width="1.5" opacity="0.7"/>
        <path d="M180 236 C180 236 163 224 163 214 C163 209 167 205 172 205 C176 205 178.5 207.5 180 211 C181.5 207.5 184 205 188 205 C193 205 197 209 197 214 C197 224 180 236 180 236 Z" fill="#F4C2C2"/>
      </g>
      <path d="M105 110 C105 110 90 99 90 90 C90 85 94 82 98 82 C101 82 103.5 84 105 87 C106.5 84 109 82 112 82 C116 82 120 85 120 90 C120 99 105 110 105 110 Z" fill="#FFD1DC" opacity="0.8"/>
      <path d="M495 145 C495 145 482 135 482 127 C482 123 485 120 489 120 C492 120 494 122 495 124.5 C496 122 498 120 501 120 C505 120 508 123 508 127 C508 135 495 145 495 145 Z" fill="#FFD1DC" opacity="0.7"/>`
    ),

  anniversary: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2D211B"/>
        <stop offset="50%" stop-color="#6B4F3B"/>
        <stop offset="100%" stop-color="#C5A367"/>
      </linearGradient>
      <radialGradient id="champagne" cx="50%" cy="35%" r="55%">
        <stop offset="0%" stop-color="#FFF4DF" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#2D211B" stop-opacity="0"/>
      </radialGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect width="600" height="750" fill="url(#champagne)"/>
      <rect x="95" y="105" width="410" height="440" rx="205" fill="#FBF7F0" opacity="0.95"/>
      <rect x="115" y="125" width="370" height="400" rx="185" fill="none" stroke="#C5A367" stroke-width="2" stroke-dasharray="6 6"/>
      <circle cx="262" cy="295" r="64" fill="none" stroke="#B8925A" stroke-width="6"/>
      <circle cx="338" cy="295" r="64" fill="none" stroke="#7A5B3E" stroke-width="6"/>
      <circle cx="300" cy="222" r="10" fill="#D4AF37"/>
      <line x1="175" y1="415" x2="425" y2="415" stroke="#B8925A" stroke-width="2" opacity="0.45"/>
      <circle cx="215" cy="415" r="6" fill="#C5A367"/>
      <circle cx="300" cy="415" r="8" fill="#7A5B3E"/>
      <circle cx="385" cy="415" r="6" fill="#C5A367"/>
      <rect x="210" y="452" width="180" height="10" rx="5" fill="#D8C3A5"/>`
    ),

  'best-friend': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F766E"/>
        <stop offset="55%" stop-color="#14B8A6"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="510" cy="110" r="90" fill="#FDE68A" opacity="0.25"/>
      <g transform="translate(95, 165) rotate(-7)">
        <rect width="235" height="285" rx="22" fill="#FFFFFF" stroke="#F59E0B" stroke-width="5"/>
        <rect x="20" y="20" width="195" height="190" rx="14" fill="#CCFBF1"/>
        <circle cx="90" cy="110" r="34" fill="#0F766E" opacity="0.8"/>
        <circle cx="145" cy="118" r="34" fill="#F97316" opacity="0.85"/>
        <rect x="46" y="232" width="142" height="12" rx="6" fill="#0F766E" opacity="0.25"/>
      </g>
      <g transform="translate(265, 225) rotate(8)">
        <rect width="235" height="285" rx="22" fill="#FFFFFF" stroke="#FB7185" stroke-width="5"/>
        <rect x="20" y="20" width="195" height="190" rx="14" fill="#FEF3C7"/>
        <path d="M118 66 L130 98 L164 98 L136 118 L146 150 L118 130 L90 150 L100 118 L72 98 L106 98 Z" fill="#F59E0B"/>
        <rect x="46" y="232" width="142" height="12" rx="6" fill="#FB7185" opacity="0.35"/>
      </g>
      <circle cx="120" cy="115" r="10" fill="#FDE68A"/>
      <circle cx="490" cy="520" r="12" fill="#FFFFFF" opacity="0.8"/>`
    ),

  friendship: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2D5A4C"/>
        <stop offset="55%" stop-color="#4A8B74"/>
        <stop offset="100%" stop-color="#E7B887"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="220" r="170" fill="#FFF7ED" opacity="0.14"/>
      <g transform="translate(115, 160) rotate(-5)">
        <rect width="220" height="260" rx="18" fill="#FFFBF5"/>
        <rect x="18" y="18" width="184" height="175" rx="12" fill="#D1FAE5"/>
        <circle cx="110" cy="105" r="46" fill="#34D399" opacity="0.65"/>
        <rect x="44" y="214" width="132" height="10" rx="5" fill="#A7F3D0"/>
      </g>
      <g transform="translate(260, 220) rotate(6)">
        <rect width="220" height="260" rx="18" fill="#FFFBF5"/>
        <rect x="18" y="18" width="184" height="175" rx="12" fill="#FFEDD5"/>
        <circle cx="88" cy="105" r="32" fill="#FB923C" opacity="0.75"/>
        <circle cx="132" cy="105" r="32" fill="#F43F5E" opacity="0.65"/>
        <rect x="44" y="214" width="132" height="10" rx="5" fill="#FED7AA"/>
      </g>`
    ),

  'friendship-day': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0284C7"/>
        <stop offset="50%" stop-color="#38BDF8"/>
        <stop offset="100%" stop-color="#FDE047"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="160" cy="180" r="95" fill="#FFFFFF" opacity="0.18"/>
      <circle cx="440" cy="180" r="95" fill="#FEF08A" opacity="0.25"/>
      <rect x="115" y="170" width="370" height="310" rx="32" fill="#FFFFFF" opacity="0.94"/>
      <circle cx="235" cy="295" r="55" fill="#38BDF8" opacity="0.75"/>
      <circle cx="365" cy="295" r="55" fill="#FACC15" opacity="0.8"/>
      <path d="M210 390 Q300 435 390 390" stroke="#0284C7" stroke-width="8" fill="none" stroke-linecap="round"/>`
    ),

  proposal: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="60%" stop-color="#1E1B4B"/>
        <stop offset="100%" stop-color="#4C1D95"/>
      </linearGradient>
      <radialGradient id="ringGlow" cx="50%" cy="42%" r="42%">
        <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>
      </radialGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect width="600" height="750" fill="url(#ringGlow)"/>
      <circle cx="130" cy="140" r="3" fill="#FDE68A"/>
      <circle cx="460" cy="120" r="4" fill="#FFFFFF"/>
      <circle cx="510" cy="260" r="3" fill="#FDE68A"/>
      <circle cx="95" cy="300" r="3" fill="#FFFFFF"/>
      <circle cx="300" cy="315" r="88" fill="none" stroke="#D4AF37" stroke-width="12"/>
      <polygon points="300,165 342,208 300,248 258,208" fill="#E0F2FE" stroke="#FFFFFF" stroke-width="3"/>
      <line x1="258" y1="208" x2="342" y2="208" stroke="#93C5FD" stroke-width="2"/>
      <line x1="300" y1="165" x2="300" y2="248" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>`
    ),

  'marriage-proposal': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1C1917"/>
        <stop offset="55%" stop-color="#3F2E21"/>
        <stop offset="100%" stop-color="#B48A3E"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="105" y="120" width="390" height="420" rx="195" fill="none" stroke="#E5C158" stroke-width="2.5" opacity="0.65"/>
      <rect x="135" y="290" width="330" height="190" rx="26" fill="#29201B" stroke="#D4AF37" stroke-width="2"/>
      <circle cx="300" cy="295" r="56" fill="none" stroke="#FDE68A" stroke-width="10"/>
      <polygon points="300,198 334,234 300,264 266,234" fill="#FFFBEB" stroke="#FDE68A" stroke-width="3"/>`
    ),

  'wedding-anniversary': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F7EFE5"/>
        <stop offset="50%" stop-color="#E5D1B8"/>
        <stop offset="100%" stop-color="#9E7B56"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="85" y="95" width="430" height="470" rx="215" fill="#FFFDF9" opacity="0.92"/>
      <circle cx="265" cy="290" r="62" fill="none" stroke="#B8925A" stroke-width="7"/>
      <circle cx="335" cy="290" r="62" fill="none" stroke="#D4AF37" stroke-width="7"/>
      <path d="M180 415 Q300 375 420 415" stroke="#8C6D4F" stroke-width="2.5" fill="none"/>
      <circle cx="300" cy="395" r="14" fill="#D98A7C" opacity="0.8"/>
      <circle cx="265" cy="402" r="10" fill="#6E8268" opacity="0.75"/>
      <circle cx="335" cy="402" r="10" fill="#6E8268" opacity="0.75"/>`
    ),

  engagement: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#831843"/>
        <stop offset="55%" stop-color="#BE185D"/>
        <stop offset="100%" stop-color="#F9A8D4"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="290" r="175" fill="#FFF1F2" opacity="0.16"/>
      <circle cx="300" cy="320" r="80" fill="none" stroke="#FDE68A" stroke-width="11"/>
      <polygon points="300,175 344,220 300,260 256,220" fill="#FFFFFF" stroke="#FDE68A" stroke-width="3"/>
      <circle cx="170" cy="180" r="6" fill="#FDE68A"/>
      <circle cx="430" cy="160" r="8" fill="#FFFFFF"/>
      <circle cx="450" cy="370" r="5" fill="#FDE68A"/>`
    ),

  graduation: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="55%" stop-color="#1E3A8A"/>
        <stop offset="100%" stop-color="#D97706"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="260" r="165" fill="#FBBF24" opacity="0.15"/>
      <polygon points="300,165 475,240 300,315 125,240" fill="#1E293B" stroke="#FBBF24" stroke-width="4"/>
      <path d="M195 272 L195 345 Q300 390 405 345 L405 272" fill="#0F172A" stroke="#FBBF24" stroke-width="3"/>
      <line x1="440" y1="255" x2="440" y2="365" stroke="#FBBF24" stroke-width="5"/>
      <circle cx="440" cy="375" r="12" fill="#FBBF24"/>
      <rect x="190" y="420" width="220" height="36" rx="18" fill="#FFFBEB" opacity="0.92"/>
      <rect x="282" y="416" width="36" height="44" rx="6" fill="#DC2626"/>`
    ),

  christmas: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#064E3B"/>
        <stop offset="55%" stop-color="#065F46"/>
        <stop offset="100%" stop-color="#991B1B"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="110" cy="115" r="6" fill="#FFFFFF" opacity="0.8"/>
      <circle cx="490" cy="145" r="7" fill="#FFFFFF" opacity="0.8"/>
      <circle cx="165" cy="240" r="5" fill="#FDE68A" opacity="0.85"/>
      <circle cx="440" cy="270" r="5" fill="#FFFFFF" opacity="0.75"/>
      <polygon points="300,130 312,162 346,162 318,182 328,214 300,194 272,214 282,182 254,162 288,162" fill="#FBBF24"/>
      <polygon points="300,185 390,305 210,305" fill="#10B981"/>
      <polygon points="300,250 425,390 175,390" fill="#059669"/>
      <polygon points="300,320 455,475 145,475" fill="#047857"/>
      <rect x="275" y="475" width="50" height="55" rx="6" fill="#78350F"/>
      <circle cx="275" cy="275" r="10" fill="#EF4444"/>
      <circle cx="335" cy="345" r="11" fill="#FBBF24"/>
      <circle cx="255" cy="415" r="11" fill="#EF4444"/>
      <circle cx="345" cy="435" r="10" fill="#FDE68A"/>`
    ),

  'new-year': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#090D16"/>
        <stop offset="55%" stop-color="#1E1B4B"/>
        <stop offset="100%" stop-color="#78350F"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="250" r="160" fill="#FBBF24" opacity="0.14"/>
      <g stroke="#FDE68A" stroke-width="3" stroke-linecap="round">
        <line x1="210" y1="125" x2="210" y2="215"/>
        <line x1="165" y1="170" x2="255" y2="170"/>
        <line x1="178" y1="138" x2="242" y2="202"/>
        <line x1="242" y1="138" x2="178" y2="202"/>
      </g>
      <g stroke="#FBBF24" stroke-width="3.5" stroke-linecap="round">
        <line x1="410" y1="150" x2="410" y2="260"/>
        <line x1="355" y1="205" x2="465" y2="205"/>
        <line x1="370" y1="165" x2="450" y2="245"/>
        <line x1="450" y1="165" x2="370" y2="245"/>
      </g>
      <circle cx="300" cy="360" r="95" fill="none" stroke="#FDE68A" stroke-width="5"/>
      <line x1="300" y1="360" x2="300" y2="295" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
      <line x1="300" y1="360" x2="345" y2="335" stroke="#FBBF24" stroke-width="5" stroke-linecap="round"/>`
    ),

  'mothers-day': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#9D174D"/>
        <stop offset="50%" stop-color="#DB2777"/>
        <stop offset="100%" stop-color="#FDE68A"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="105" y="130" width="390" height="410" rx="195" fill="#FFFDF9" opacity="0.93"/>
      <path d="M225 450 Q260 350 300 265 Q340 350 375 450" fill="none" stroke="#4D7C0F" stroke-width="6"/>
      <circle cx="300" cy="245" r="46" fill="#F43F5E" opacity="0.88"/>
      <circle cx="242" cy="295" r="36" fill="#FB7185" opacity="0.85"/>
      <circle cx="358" cy="295" r="36" fill="#FBBF24" opacity="0.85"/>
      <circle cx="300" cy="315" r="32" fill="#FDA4AF" opacity="0.9"/>
      <ellipse cx="235" cy="375" rx="34" ry="14" transform="rotate(-30 235 375)" fill="#65A30D"/>
      <ellipse cx="365" cy="375" rx="34" ry="14" transform="rotate(30 365 375)" fill="#65A30D"/>`
    ),

  'fathers-day': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E293B"/>
        <stop offset="55%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#92400E"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="115" y="130" width="370" height="390" rx="28" fill="#FAF6F0" opacity="0.95"/>
      <rect x="140" y="155" width="320" height="340" rx="18" fill="none" stroke="#B45309" stroke-width="2.5"/>
      <circle cx="300" cy="295" r="78" fill="#1E293B" stroke="#D97706" stroke-width="6"/>
      <line x1="300" y1="295" x2="300" y2="245" stroke="#FBBF24" stroke-width="5" stroke-linecap="round"/>
      <line x1="300" y1="295" x2="338" y2="318" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
      <rect x="235" y="405" width="130" height="12" rx="6" fill="#92400E" opacity="0.4"/>`
    ),

  'parents-anniversary': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4A3728"/>
        <stop offset="55%" stop-color="#8B6B4A"/>
        <stop offset="100%" stop-color="#E6D5B8"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="95" y="120" width="410" height="410" rx="205" fill="#FBF8F3" opacity="0.94"/>
      <circle cx="255" cy="300" r="65" fill="#E8D8C3"/>
      <circle cx="345" cy="300" r="65" fill="#D9B99B"/>
      <circle cx="255" cy="300" r="65" fill="none" stroke="#B8925A" stroke-width="4"/>
      <circle cx="345" cy="300" r="65" fill="none" stroke="#8B6B4A" stroke-width="4"/>
      <path d="M210 420 Q300 455 390 420" stroke="#B8925A" stroke-width="3" fill="none"/>`
    ),

  'parents-family': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7C2D12"/>
        <stop offset="55%" stop-color="#C2410C"/>
        <stop offset="100%" stop-color="#FDBA74"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="115" y="150" width="170" height="210" rx="18" fill="#FFF7ED" transform="rotate(-4 200 255)"/>
      <rect x="315" y="165" width="170" height="210" rx="18" fill="#FFF7ED" transform="rotate(5 400 270)"/>
      <rect x="210" y="255" width="180" height="220" rx="20" fill="#FFFFFF" stroke="#EA580C" stroke-width="4"/>
      <path d="M250 355 L300 310 L350 355 L350 415 L250 415 Z" fill="#FDBA74"/>
      <circle cx="300" cy="380" r="16" fill="#EA580C"/>`
    ),

  'family-memories': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3F6212"/>
        <stop offset="55%" stop-color="#65A30D"/>
        <stop offset="100%" stop-color="#FDE047"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="105" y="140" width="390" height="360" rx="28" fill="#FFFDF7" opacity="0.95"/>
      <rect x="135" y="170" width="155" height="145" rx="14" fill="#ECFCCB"/>
      <rect x="310" y="170" width="155" height="145" rx="14" fill="#FEF3C7"/>
      <rect x="135" y="335" width="330" height="135" rx="14" fill="#FFEDD5"/>
      <circle cx="212" cy="242" r="34" fill="#84CC16" opacity="0.7"/>
      <circle cx="387" cy="242" r="34" fill="#F59E0B" opacity="0.7"/>`
    ),

  'sibling-surprise': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0369A1"/>
        <stop offset="55%" stop-color="#0EA5E9"/>
        <stop offset="100%" stop-color="#FB923C"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <g transform="translate(125, 165) rotate(-6)">
        <rect width="210" height="250" rx="20" fill="#FFFFFF"/>
        <rect x="18" y="18" width="174" height="165" rx="12" fill="#E0F2FE"/>
        <circle cx="105" cy="100" r="42" fill="#0EA5E9" opacity="0.8"/>
      </g>
      <g transform="translate(260, 215) rotate(7)">
        <rect width="210" height="250" rx="20" fill="#FFFFFF"/>
        <rect x="18" y="18" width="174" height="165" rx="12" fill="#FFEDD5"/>
        <circle cx="105" cy="100" r="42" fill="#F97316" opacity="0.8"/>
      </g>`
    ),

  'first-date': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3B1D2A"/>
        <stop offset="55%" stop-color="#9D5C63"/>
        <stop offset="100%" stop-color="#F5D0C5"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="270" r="160" fill="#FFF5F2" opacity="0.16"/>
      <rect x="135" y="190" width="330" height="290" rx="28" fill="#FFFDFB" opacity="0.94"/>
      <rect x="185" y="275" width="90" height="82" rx="16" fill="#9D5C63"/>
      <rect x="325" y="275" width="90" height="82" rx="16" fill="#D9777F"/>
      <path d="M210 250 Q222 230 210 215" stroke="#C99E86" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M370 250 Q382 230 370 215" stroke="#C99E86" stroke-width="4" fill="none" stroke-linecap="round"/>`
    ),

  'first-kiss': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4A154B"/>
        <stop offset="55%" stop-color="#9D174D"/>
        <stop offset="100%" stop-color="#F472B6"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="270" r="155" fill="#FBCFE8" opacity="0.2"/>
      <circle cx="255" cy="290" r="68" fill="#FFF1F2" opacity="0.85"/>
      <circle cx="345" cy="290" r="68" fill="#FCE7F3" opacity="0.85"/>
      <path d="M300 220 L310 248 L338 258 L310 268 L300 296 L290 268 L262 258 L290 248 Z" fill="#FDE68A"/>`
    ),

  'miss-you': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1E1B4B"/>
        <stop offset="60%" stop-color="#4338CA"/>
        <stop offset="100%" stop-color="#A78BFA"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="130" cy="145" r="4" fill="#FDE68A"/>
      <circle cx="465" cy="135" r="5" fill="#FFFFFF"/>
      <circle cx="170" cy="360" r="3" fill="#FDE68A"/>
      <circle cx="485" cy="310" r="4" fill="#FFFFFF"/>
      <path d="M335 165 A95 95 0 1 0 415 320 A74 74 0 1 1 335 165 Z" fill="#FEF3C7"/>
      <path d="M120 430 Q300 345 480 430" stroke="#DDD6FE" stroke-width="3" stroke-dasharray="8 8" fill="none"/>`
    ),

  'i-miss-you': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#312E81"/>
        <stop offset="55%" stop-color="#6D28D9"/>
        <stop offset="100%" stop-color="#F9A8D4"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="270" r="150" fill="#FFFFFF" opacity="0.12"/>
      <polygon points="180,310 420,210 330,375 280,315" fill="#FFFDF9" opacity="0.94"/>
      <line x1="180" y1="310" x2="420" y2="210" stroke="#A78BFA" stroke-width="3"/>
      <path d="M110 435 Q200 390 270 345" stroke="#FDE68A" stroke-width="3" stroke-dasharray="7 7" fill="none"/>`
    ),

  'long-distance': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="50%" stop-color="#2563EB"/>
        <stop offset="100%" stop-color="#FDBA74"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="295" r="145" fill="none" stroke="#93C5FD" stroke-width="2.5" opacity="0.45"/>
      <ellipse cx="300" cy="295" rx="145" ry="60" fill="none" stroke="#93C5FD" stroke-width="2" opacity="0.45"/>
      <path d="M140 365 Q300 185 460 365" fill="none" stroke="#FDE68A" stroke-width="4" stroke-dasharray="8 8"/>
      <circle cx="140" cy="365" r="14" fill="#FDE68A"/>
      <circle cx="460" cy="365" r="14" fill="#FB7185"/>`
    ),

  'love-confession': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#9F1239"/>
        <stop offset="55%" stop-color="#E11D48"/>
        <stop offset="100%" stop-color="#FECDD3"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="135" y="175" width="330" height="310" rx="28" fill="#FFFDFD" opacity="0.95"/>
      <path d="M300 390 C300 390 215 335 215 280 C215 252 238 232 264 232 C282 232 294 242 300 256 C306 242 318 232 336 232 C362 232 385 252 385 280 C385 335 300 390 300 390 Z" fill="#E11D48"/>`
    ),

  'romantic-surprise': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4C0519"/>
        <stop offset="55%" stop-color="#881337"/>
        <stop offset="100%" stop-color="#F43F5E"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="165" y="255" width="270" height="210" rx="24" fill="#FFF1F2"/>
      <rect x="145" y="210" width="310" height="58" rx="14" fill="#FFE4E6"/>
      <rect x="278" y="210" width="44" height="255" fill="#E11D48"/>
      <circle cx="265" cy="185" r="28" fill="none" stroke="#FDE68A" stroke-width="8"/>
      <circle cx="335" cy="185" r="28" fill="none" stroke="#FDE68A" stroke-width="8"/>`
    ),

  'just-because': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#BE185D"/>
        <stop offset="50%" stop-color="#FB7185"/>
        <stop offset="100%" stop-color="#FDE68A"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="285" r="145" fill="#FFFBEB" opacity="0.22"/>
      <circle cx="300" cy="285" r="88" fill="#FEF08A" opacity="0.92"/>
      <circle cx="225" cy="220" r="24" fill="#FFFFFF" opacity="0.7"/>
      <circle cx="385" cy="340" r="28" fill="#FDA4AF" opacity="0.8"/>`
    ),

  apology: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E293B"/>
        <stop offset="55%" stop-color="#475569"/>
        <stop offset="100%" stop-color="#CBD5E1"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="125" y="160" width="350" height="330" rx="26" fill="#F8FAFC" opacity="0.95"/>
      <line x1="175" y1="245" x2="425" y2="245" stroke="#64748B" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
      <line x1="175" y1="290" x2="395" y2="290" stroke="#94A3B8" stroke-width="4" stroke-linecap="round" opacity="0.45"/>
      <line x1="175" y1="335" x2="355" y2="335" stroke="#94A3B8" stroke-width="4" stroke-linecap="round" opacity="0.4"/>
      <ellipse cx="380" cy="405" rx="34" ry="14" transform="rotate(-25 380 405)" fill="#65A30D" opacity="0.8"/>`
    ),

  'make-them-smile': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#D97706"/>
        <stop offset="50%" stop-color="#FBBF24"/>
        <stop offset="100%" stop-color="#FB7185"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="295" r="130" fill="#FFFBEB" opacity="0.94"/>
      <circle cx="255" cy="265" r="14" fill="#B45309"/>
      <circle cx="345" cy="265" r="14" fill="#B45309"/>
      <path d="M240 325 Q300 380 360 325" stroke="#D97706" stroke-width="10" fill="none" stroke-linecap="round"/>`
    ),

  'feeling-sad': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E1B4B"/>
        <stop offset="55%" stop-color="#4F46E5"/>
        <stop offset="100%" stop-color="#C4B5FD"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="280" r="150" fill="#EEF2FF" opacity="0.16"/>
      <rect x="195" y="275" width="210" height="145" rx="34" fill="#FFFBEB" opacity="0.94"/>
      <path d="M405 305 C445 305 445 375 405 375" fill="none" stroke="#FFFBEB" stroke-width="14"/>
      <path d="M265 245 Q275 215 265 190" stroke="#DDD6FE" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M335 245 Q345 215 335 190" stroke="#DDD6FE" stroke-width="5" fill="none" stroke-linecap="round"/>`
    ),

  'open-when-sad': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#312E81"/>
        <stop offset="55%" stop-color="#6366F1"/>
        <stop offset="100%" stop-color="#FDE68A"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="125" y="210" width="350" height="235" rx="24" fill="#FFFDF9" opacity="0.95"/>
      <path d="M125 225 L300 345 L475 225" fill="none" stroke="#6366F1" stroke-width="4" opacity="0.5"/>
      <circle cx="300" cy="340" r="28" fill="#F59E0B"/>`
    ),

  'thank-you': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#065F46"/>
        <stop offset="55%" stop-color="#10B981"/>
        <stop offset="100%" stop-color="#FDE68A"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="115" y="145" width="370" height="350" rx="28" fill="#FFFDF9" opacity="0.94"/>
      <circle cx="300" cy="295" r="78" fill="#D1FAE5"/>
      <path d="M260 295 L288 323 L345 266" stroke="#059669" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    ),

  'get-well-soon': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F766E"/>
        <stop offset="55%" stop-color="#2DD4BF"/>
        <stop offset="100%" stop-color="#FEF08A"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="290" r="145" fill="#FFFFFF" opacity="0.9"/>
      <rect x="278" y="215" width="44" height="150" rx="14" fill="#14B8A6"/>
      <rect x="225" y="268" width="150" height="44" rx="14" fill="#14B8A6"/>`
    ),

  appreciation: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#78350F"/>
        <stop offset="55%" stop-color="#D97706"/>
        <stop offset="100%" stop-color="#FEF3C7"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="285" r="145" fill="#FFFBEB" opacity="0.92"/>
      <polygon points="300,175 328,245 404,252 346,302 364,376 300,336 236,376 254,302 196,252 272,245" fill="#F59E0B"/>`
    ),

  congratulations: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0E1C31"/>
        <stop offset="55%" stop-color="#152238"/>
        <stop offset="100%" stop-color="#243147"/>
      </linearGradient>
      <radialGradient id="halo" cx="50%" cy="38%" r="42%">
        <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#D4AF37" stop-opacity="0"/>
      </radialGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="275" r="210" fill="url(#halo)"/>
      <rect x="135" y="130" width="330" height="310" rx="28" fill="#1B2A44" stroke="#D4AF37" stroke-width="3"/>
      <path d="M245 205 H355 V255 C355 292 330 318 300 318 C270 318 245 292 245 255 Z" fill="#D4AF37"/>
      <path d="M245 220 H218 C218 255 234 270 245 270" fill="none" stroke="#FFEFCC" stroke-width="7" stroke-linecap="round"/>
      <path d="M355 220 H382 C382 255 366 270 355 270" fill="none" stroke="#FFEFCC" stroke-width="7" stroke-linecap="round"/>
      <rect x="288" y="318" width="24" height="42" rx="4" fill="#D4AF37"/>
      <rect x="250" y="356" width="100" height="18" rx="9" fill="#FFEFCC"/>
      <rect x="115" y="140" width="12" height="22" rx="3" fill="#D4AF37" transform="rotate(-18 115 140)"/>
      <circle cx="475" cy="165" r="9" fill="#F7D9C4"/>
      <rect x="465" y="365" width="16" height="9" rx="3" fill="#E6DDF2" transform="rotate(24 465 365)"/>
      <circle cx="135" cy="390" r="7" fill="#FFEFCC"/>`
    ),

  'new-job': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#064E3B"/>
        <stop offset="55%" stop-color="#047857"/>
        <stop offset="100%" stop-color="#6EE7B7"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="145" y="215" width="310" height="230" rx="28" fill="#FFFDF9" opacity="0.95"/>
      <rect x="240" y="175" width="120" height="44" rx="14" fill="none" stroke="#FFFDF9" stroke-width="10"/>
      <rect x="145" y="300" width="310" height="14" fill="#10B981"/>
      <circle cx="300" cy="307" r="20" fill="#FBBF24"/>`
    ),

  promotion: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E3A8A"/>
        <stop offset="55%" stop-color="#3B82F6"/>
        <stop offset="100%" stop-color="#FBBF24"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <rect x="140" y="370" width="85" height="90" rx="10" fill="#DBEAFE" opacity="0.85"/>
      <rect x="255" y="300" width="85" height="160" rx="10" fill="#FEF3C7" opacity="0.92"/>
      <rect x="370" y="215" width="85" height="245" rx="10" fill="#FBBF24"/>
      <polygon points="412,135 426,168 462,172 434,196 442,230 412,212 382,230 390,196 362,172 398,168" fill="#FFFFFF"/>`
    ),

  achievement: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#18181B"/>
        <stop offset="55%" stop-color="#52525B"/>
        <stop offset="100%" stop-color="#D97706"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="260" r="155" fill="#FBBF24" opacity="0.16"/>
      <path d="M210 185 L390 185 L370 315 Q300 375 230 315 Z" fill="#FBBF24"/>
      <rect x="282" y="340" width="36" height="65" fill="#D97706"/>
      <rect x="235" y="405" width="130" height="28" rx="8" fill="#FDE68A"/>`
    ),

  diwali: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3B0764"/>
        <stop offset="55%" stop-color="#9333EA"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="260" r="155" fill="#FDE68A" opacity="0.22"/>
      <path d="M300 155 Q340 225 300 280 Q260 225 300 155 Z" fill="#FBBF24"/>
      <path d="M300 190 Q322 230 300 265 Q278 230 300 190 Z" fill="#FFFBEB"/>
      <path d="M165 300 Q300 415 435 300 Q390 420 300 420 Q210 420 165 300 Z" fill="#B45309" stroke="#FDE68A" stroke-width="4"/>`
    ),

  holi: () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#DB2777"/>
        <stop offset="50%" stop-color="#7C3AED"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="195" cy="230" r="105" fill="#EC4899" opacity="0.75"/>
      <circle cx="385" cy="245" r="115" fill="#06B6D4" opacity="0.7"/>
      <circle cx="295" cy="365" r="110" fill="#FACC15" opacity="0.8"/>
      <circle cx="300" cy="275" r="72" fill="#FFFFFF" opacity="0.85"/>`
    ),

  'womens-day': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#581C87"/>
        <stop offset="55%" stop-color="#9333EA"/>
        <stop offset="100%" stop-color="#F472B6"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <circle cx="300" cy="260" r="105" fill="none" stroke="#FDE68A" stroke-width="14"/>
      <line x1="300" y1="365" x2="300" y2="465" stroke="#FDE68A" stroke-width="14" stroke-linecap="round"/>
      <line x1="255" y1="420" x2="345" y2="420" stroke="#FDE68A" stroke-width="14" stroke-linecap="round"/>`
    ),

  'childrens-day': () =>
    wrapSvg(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0284C7"/>
        <stop offset="55%" stop-color="#38BDF8"/>
        <stop offset="100%" stop-color="#FDE047"/>
      </linearGradient>`,
      `<rect width="600" height="750" fill="url(#bg)"/>
      <path d="M120 350 A180 180 0 0 1 480 350" fill="none" stroke="#FB7185" stroke-width="22" stroke-linecap="round"/>
      <path d="M155 350 A145 145 0 0 1 445 350" fill="none" stroke="#FACC15" stroke-width="22" stroke-linecap="round"/>
      <path d="M190 350 A110 110 0 0 1 410 350" fill="none" stroke="#34D399" stroke-width="22" stroke-linecap="round"/>
      <circle cx="155" cy="180" r="24" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="445" cy="175" r="28" fill="#FEF08A" opacity="0.9"/>`
    ),
};

const ALIAS_MAP = {
  'valentine': 'valentines-day',
  'bestfriend': 'best-friend',
  'say-sorry': 'apology',
};

const buildDynamicFallback = (occasion) => {
  const c1 = occasion?.primary_color || occasion?.themeColor || occasion?.theme_color || '#7A1631';
  const c2 = occasion?.secondary_color || '#D96C83';
  const c3 = occasion?.accent_color || '#F4C2C2';
  return wrapSvg(
    `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="55%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c3}"/>
    </linearGradient>`,
    `<rect width="600" height="750" fill="url(#bg)"/>
    <circle cx="300" cy="275" r="155" fill="#FFFFFF" opacity="0.16"/>
    <rect x="135" y="160" width="330" height="330" rx="32" fill="#FFFDF9" opacity="0.92"/>
    <circle cx="300" cy="295" r="65" fill="${c1}" opacity="0.22"/>
    <circle cx="300" cy="295" r="32" fill="${c1}" opacity="0.75"/>`
  );
};

export function getOccasionFallbackImage(occasion) {
  const slug = (occasion?.slug || '').toLowerCase().trim();
  const key = ALIAS_MAP[slug] || slug;
  const builder = OCCASION_ARTWORK_BUILDERS[key];
  if (builder) return builder();
  return buildDynamicFallback(occasion);
}

/**
 * Resolves the best representative image for an occasion card on the homepage.
 * Priority:
 * 1. Explicit occasion thumbnail_url / banner_url from DB
 * 2. Representative template thumbnail/preview image matching this occasion
 * 3. Bespoke Keepsake template artwork for this specific occasion
 */
export function getOccasionCardImage(occasion, templates = []) {
  if (occasion?.thumbnail_url) return occasion.thumbnail_url;
  if (occasion?.banner_url) return occasion.banner_url;

  const matchingTemplates = Array.isArray(templates)
    ? templates.filter(
        (t) =>
          (t.occasion_id && occasion?.id && t.occasion_id === occasion.id) ||
          (t.occasionSlug && occasion?.slug && t.occasionSlug === occasion.slug)
      )
    : [];

  const preferred =
    matchingTemplates.find((t) => (t.is_featured || t.isFeatured) && (t.thumbnail_url || t.preview_image_url || t.thumbnail)) ||
    matchingTemplates.find((t) => t.thumbnail_url || t.preview_image_url || t.thumbnail);

  if (preferred) {
    return preferred.thumbnail_url || preferred.preview_image_url || preferred.thumbnail;
  }

  return getOccasionFallbackImage(occasion);
}
