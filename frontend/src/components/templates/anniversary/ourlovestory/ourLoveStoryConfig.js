export const DEFAULT_ANNIVERSARY_PHOTO_SLOTS = {
  hero_1: { defaultImage: '/images/anniversary-149/hero_couple_rooftop.jpg', label: 'Hero Polaroid 1 · Rooftop' },
  hero_2: { defaultImage: '/images/anniversary-149/hero_coffee_date.jpg', label: 'Hero Polaroid 2 · Coffee Date' },
  hero_3: { defaultImage: '/images/anniversary-149/hero_arcade_night.jpg', label: 'Hero Polaroid 3 · Arcade Night' },
  wrapped_memory: { defaultImage: '/images/anniversary-149/wrapped_beach_sunset.jpg', label: 'Wrapped · Top Moment' },
  wrapped_partner: { defaultImage: '/images/anniversary-149/wrapped_partner_portrait.jpg', label: 'Wrapped · Partner Portrait' },
  movie_poster: { defaultImage: '/images/anniversary-149/movie_poster_rain.jpg', label: 'Film · Movie Poster' },
  scene_0: { defaultImage: '/images/anniversary-149/scene_01_bookstore.jpg', label: 'Film · Scene 01 Bookstore' },
  scene_1: { defaultImage: '/images/anniversary-149/scene_02_roadtrip.jpg', label: 'Film · Scene 02 Road Trip' },
  scene_2: { defaultImage: '/images/anniversary-149/scene_03_concert.jpg', label: 'Film · Scene 03 Concert' },
  scene_3: { defaultImage: '/images/anniversary-149/scene_04_kitchen.jpg', label: 'Film · Scene 04 Kitchen' },
  scrapbook_1: { defaultImage: '/images/anniversary-149/scrapbook_polaroid_1.jpg', label: 'Scrapbook 1 · Momos & Scooter' },
  scrapbook_2: { defaultImage: '/images/anniversary-149/scrapbook_polaroid_2.jpg', label: 'Scrapbook 2 · Sneakers' },
  scrapbook_3: { defaultImage: '/images/anniversary-149/scrapbook_polaroid_3.jpg', label: 'Scrapbook 3 · Photobooth' },
  scrapbook_4: { defaultImage: '/images/anniversary-149/scrapbook_polaroid_4.jpg', label: 'Scrapbook 4 · Train Sunset' },
  vault_secret: { defaultImage: '/images/anniversary-149/vault_secret_letter_photo.jpg', label: 'Vault · Secret Letter Photo' },
  future_trip: { defaultImage: '/images/anniversary-149/future_kyoto_trip.jpg', label: 'Future · Kyoto Trip' },
  finale_couple: { defaultImage: '/images/anniversary-149/finale_couple_embrace.jpg', label: 'Finale · Couple Embrace' },
};

export const ANNIVERSARY_SLOT_ORDER = Object.keys(DEFAULT_ANNIVERSARY_PHOTO_SLOTS);

export const OUR_LOVE_STORY_DEFAULTS = {
  partner1Name: 'Aarav',
  partner2Name: 'Meera',
  senderName: 'Aarav',
  recipientName: 'Meera',
  relationshipStartDate: '2022-10-14',
  anniversaryDateLabel: 'OCTOBER 14, 2022 • ANNIVERSARY EDITION',
  openingBrandLabel: 'KEEPSAKE • OUR LOVE STORY',
  openingHeadline: 'EVERYTHING STARTED WITH US.',
  openingSubtext: 'Three years, four cities, 1,248 days, and one story we never get tired of replaying.',
  openingCta: 'ENTER OUR UNIVERSE',
  heroCaption1: 'rooftop golden hour, 2023',
  heroCaption2: 'our usual coffee table',
  heroCaption3: 'midnight arcade rematch',
  soundtrackLabel: 'Late Night Drive',
  musicUrl: '',

  wrappedEyebrow: 'RELATIONSHIP RECAP • 2022–2026',
  wrappedHeadline: 'YOUR LOVE STORY, RECAPTURED.',
  wrappedCard1Body: 'Every late-night drive, shared playlist, and inside joke—measured in pure feeling.',
  wrappedCard1Note: 'ready to rewind?',
  wrappedDaysOverride: 1248,
  wrappedMemoryTitle: 'OUR FAVOURITE MEMORY',
  wrappedMemoryCaption: 'Barefoot on Gokarna beach before the rain hit.',
  wrappedNickname: 'Bubbles',
  wrappedNicknameCount: 'typed 4,812 times in our chats',
  wrappedNicknameBadge: '98% used before 1 AM',
  wrappedPartnerTitle: 'THE PERSON YOU NEVER GET TIRED OF',
  wrappedPartnerNote: 'Still my favourite notification every single morning.',
  wrappedPercent: '100%',
  wrappedPercentTitle: 'STILL OBSESSED',
  wrappedPercentQuote: '“Zero skips. Lifetime repeat.”',

  chatEyebrow: 'WHERE IT ALL BEGAN',
  chatHeadline: 'ONE LATE-NIGHT TEXT CHANGED EVERYTHING.',
  chatSubtext: 'Every message, timestamp, voice note, and reaction—preserved exactly as it felt at 11:42 PM.',
  chatStatus: 'Active now • Our Universe',
  chatDatePill: 'Oct 14, 2022',
  chatMessages: [
    { id: 'c1', from: 'them', text: 'Hey...', time: '11:41 PM', reaction: '' },
    { id: 'c2', from: 'them', text: 'Do you remember our first conversation?', time: '11:42 PM', reaction: '♥ 2' },
    { id: 'c3', from: 'me', text: 'Of course I do. You asked me about that vinyl record.', time: '11:43 PM', reaction: '' },
  ],
  voiceNoteDuration: '0:18',
  voiceNoteTime: '11:44 PM • Voice Note',

  movieEyebrow: 'THE FEATURE FILM',
  movieHeadline: 'FOUR SCENES THAT MADE US.',
  movieBadge: 'A KEEPSAKE ORIGINAL FILM',
  movieMeta: 'PREMIERED OCT 14, 2022 • 4 CHAPTERS',
  scenes: [
    {
      id: 'scene-0',
      slotId: 'scene_0',
      code: 'SCENE 01',
      title: 'THE BEGINNING',
      tag: 'SCENE 01 – THE BEGINNING',
      caption: '“We reached for the exact same vinyl in an empty record store, and neither of us wanted to let go.”',
    },
    {
      id: 'scene-1',
      slotId: 'scene_1',
      code: 'SCENE 02',
      title: 'OUR FIRST ADVENTURE',
      tag: 'SCENE 02 – OUR FIRST ADVENTURE',
      caption: '“5 AM mountain fog, warm chai in paper cups, and singing off-key the whole way up.”',
    },
    {
      id: 'scene-2',
      slotId: 'scene_2',
      code: 'SCENE 03',
      title: 'THE UNFORGETTABLE MOMENTS',
      tag: 'SCENE 03 – THE UNFORGETTABLE MOMENTS',
      caption: '“Lost our voices under purple stage lights while our favourite song played as the encore.”',
    },
    {
      id: 'scene-3',
      slotId: 'scene_3',
      code: 'SCENE 04',
      title: 'STILL CHOOSING YOU',
      tag: 'SCENE 04 – STILL CHOOSING YOU',
      caption: '“Burnt garlic bread at midnight, laughing on the kitchen floor—my favourite place to be.”',
    },
  ],

  scrapbookEyebrow: 'pages from our camera roll',
  scrapbookHeadline: 'THE SCRAPBOOK BOARD.',
  scrapbookHint: 'click any Polaroid to read the memory on the back →',
  polaroids: [
    {
      id: 'pol-1',
      slotId: 'scrapbook_1',
      caption: 'street momos & scooter rides',
      noteTitle: 'Late night momos by the scooter',
      noteBody: 'We waited 40 minutes in the cold just for extra spicy chutney.',
      tapeColor: '#FDE047',
      tilt: -3,
    },
    {
      id: 'pol-2',
      slotId: 'scrapbook_2',
      caption: 'matching sneakers, oct ’23',
      noteTitle: 'Autumn walks in matching sneakers',
      noteBody: 'Two miles of crunching leaves and zero sense of direction.',
      tapeColor: '#FFB3C6',
      tilt: 2,
    },
    {
      id: 'pol-3',
      slotId: 'scrapbook_3',
      caption: 'photobooth chaos',
      noteTitle: '90s mall photobooth chaos',
      noteBody: 'Four frames, zero serious faces, still pinned to my fridge.',
      tapeColor: '#DDB8FF',
      tilt: -2,
    },
    {
      id: 'pol-4',
      slotId: 'scrapbook_4',
      caption: 'train window sunset',
      noteTitle: 'Train window golden hour',
      noteBody: 'Sharing one pair of wired earphones all the way to the hills.',
      tapeColor: '#E11D48',
      tilt: 3,
    },
  ],

  vaultEyebrow: 'PRIVATE VAULT • PIN PROTECTED',
  vaultHeadline: 'SOME MEMORIES ARE ONLY MEANT FOR US.',
  vaultPin: '1410',
  vaultHint: 'Enter our 4-digit anniversary PIN (Hint: 1410)',
  vaultTitle: 'The letter I wrote at 3 AM.',
  vaultLetter:
    '“You make ordinary Tuesdays feel like something worth framing. Thank you for being my safest place and my favourite adventure.”',

  envelopesEyebrow: 'SEALED FOR LATER',
  envelopesHeadline: 'OPEN WHEN YOU NEED ME.',
  envelopes: [
    {
      id: 'env-1',
      code: 'LETTER 01',
      title: 'OPEN WHEN YOU MISS ME.',
      bg: '#FFB3C6',
      fg: '#40000C',
      message: 'Close your eyes for five seconds. I am probably looking at the exact same moon and thinking about our next coffee run.',
    },
    {
      id: 'env-2',
      code: 'LETTER 02',
      title: 'OPEN WHEN YOU ARE SAD.',
      bg: '#DDB8FF',
      fg: '#2C0051',
      message: 'You do not have to carry heavy days alone. Call me, even if we sit on the line in silence until you feel lighter.',
    },
    {
      id: 'env-3',
      code: 'LETTER 03',
      title: 'OPEN WHEN YOU NEED A SMILE.',
      bg: '#FDE047',
      fg: '#211B00',
      message: 'Friendly reminder that you still think you won that arcade basketball game (the scoreboard says otherwise).',
    },
    {
      id: 'env-4',
      code: 'LETTER 04',
      title: 'OPEN WHEN YOU WANT TO REMEMBER US.',
      bg: '#9333EA',
      fg: '#FFFFFF',
      message: 'Go back to the rooftop photo at the top of this page. That laugh is still my favourite sound in the world.',
    },
    {
      id: 'env-5',
      code: 'LETTER 05',
      title: 'OPEN WHEN YOU NEED TO KNOW HOW MUCH I LOVE YOU.',
      bg: '#E11D48',
      fg: '#FFFFFF',
      message: 'More than late-night pasta, more than window seats, and more than every song on our shared playlist.',
    },
  ],

  futureEyebrow: 'CHAPTERS UNWRITTEN',
  futureHeadline: 'THE BEST PART OF OUR STORY IS STILL AHEAD.',
  futureTripLabel: '01 • OUR NEXT TRIP',
  futureTripTitle: 'Kyoto in Autumn',
  futureTripBody: 'Matcha mornings, quiet bamboo trails, and two disposable film cameras.',
  futurePlans: [
    { id: 'fp-1', icon: 'flight', color: '#FFB3C6', title: 'Places We Want To Visit', body: 'Ladakh stargazing, Amalfi cliffside drives, and late-night Tokyo ramen.' },
    { id: 'fp-2', icon: 'palette', color: '#FDE047', title: 'Things We Want To Try', body: 'Pottery wheel classes, midnight sourdough baking, and surfing lessons.' },
    { id: 'fp-3', icon: 'party', color: '#E11D48', title: 'Our Next Anniversary', body: 'Oct 14, 2027 — Rooftop vinyl session & handwritten letters.' },
    { id: 'fp-4', icon: 'sparkles', color: '#DDB8FF', title: 'Our Little Dreams', body: 'A sunlit balcony, a shelf full of polaroids, and a golden retriever.' },
  ],

  finaleEyebrow: 'AND AFTER ALL THIS TIME...',
  finaleHeadline: 'I WOULD STILL CHOOSE YOU.',
  finaleMessage: '“Happy Anniversary, Meera. Here’s to every version of us we haven’t met yet.”',
  finaleCta: 'REPLAY OUR STORY',
};

export function computeDaysTogether(startDateStr, fallbackDays = 1248) {
  if (!startDateStr) return fallbackDays;
  const parsed = new Date(startDateStr);
  if (Number.isNaN(parsed.getTime())) return fallbackDays;
  const diff = Math.floor((Date.now() - parsed.getTime()) / 86400000);
  return diff > 0 ? diff : fallbackDays;
}

export function hydrateOurLoveStoryConfig(content = {}) {
  const rawPhotos = Array.isArray(content.photos) ? content.photos : [];
  const photoSlots = {};

  ANNIVERSARY_SLOT_ORDER.forEach((slotId, idx) => {
    const def = DEFAULT_ANNIVERSARY_PHOTO_SLOTS[slotId];
    const explicit = content.photoSlots?.[slotId] || null;
    const legacy = rawPhotos[idx] || null;
    const legacySrc = typeof legacy === 'string' ? legacy : legacy?.url || legacy?.src || null;
    const legacyCrop = typeof legacy === 'object' ? legacy?.crop || null : null;
    const crop = explicit?.crop || legacyCrop || null;

    photoSlots[slotId] = {
      slotId,
      slotIndex: idx,
      label: def.label,
      defaultImage: explicit?.defaultImage || def.defaultImage,
      uploadedImage: explicit?.uploadedImage || legacySrc || null,
      src: explicit?.uploadedImage || legacySrc || def.defaultImage,
      crop,
    };
  });

  const partner1Name = String(content.partner1Name || content.senderName || OUR_LOVE_STORY_DEFAULTS.partner1Name).trim();
  const partner2Name = String(content.partner2Name || content.recipientName || OUR_LOVE_STORY_DEFAULTS.partner2Name).trim();
  const daysTogether = computeDaysTogether(
    content.relationshipStartDate || OUR_LOVE_STORY_DEFAULTS.relationshipStartDate,
    Number(content.wrappedDaysOverride) || OUR_LOVE_STORY_DEFAULTS.wrappedDaysOverride
  );

  return {
    ...OUR_LOVE_STORY_DEFAULTS,
    ...content,
    partner1Name,
    partner2Name,
    senderName: partner1Name,
    recipientName: partner2Name,
    daysTogether,
    hoursTogether: daysTogether * 24,
    photoSlots,
    chatMessages:
      Array.isArray(content.chatMessages) && content.chatMessages.length > 0
        ? content.chatMessages
        : OUR_LOVE_STORY_DEFAULTS.chatMessages,
    scenes:
      Array.isArray(content.scenes) && content.scenes.length > 0
        ? content.scenes
        : OUR_LOVE_STORY_DEFAULTS.scenes,
    polaroids:
      Array.isArray(content.polaroids) && content.polaroids.length > 0
        ? content.polaroids
        : OUR_LOVE_STORY_DEFAULTS.polaroids,
    envelopes:
      Array.isArray(content.envelopes) && content.envelopes.length > 0
        ? content.envelopes
        : OUR_LOVE_STORY_DEFAULTS.envelopes,
    futurePlans:
      Array.isArray(content.futurePlans) && content.futurePlans.length > 0
        ? content.futurePlans
        : OUR_LOVE_STORY_DEFAULTS.futurePlans,
  };
}
