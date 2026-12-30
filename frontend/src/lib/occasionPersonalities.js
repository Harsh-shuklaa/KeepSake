/**
 * Unified Keepsake Occasion Personalities
 *
 * Every occasion shares the homepage's core visual design language:
 * - Warm editorial canvas (#FAF8F5 / #F5F1EC)
 * - Charcoal ink (#25221F) & Muted ink (#625E5A)
 * - Playfair Display serif headings + DM Sans body
 * - Rounded-3xl editorial frames, rounded-2xl cards, rounded-full CTAs
 * - Warm borderWarm (#E8E1DC) hairlines & subtle shadows
 *
 * Each personality layers a tasteful, occasion-relevant soft gradient glow,
 * subtle pill tint, and curated copy so moving from the homepage to any
 * occasion feels like browsing sections of the same premium product.
 */

const DEFAULT_HOW_IT_WORKS = [
  {
    step: '01',
    title: '01 — Choose',
    desc: 'Pick a template that matches their story and vibe.',
  },
  {
    step: '02',
    title: '02 — Personalize',
    desc: 'Add names, photos, captions, and heartfelt notes.',
  },
  {
    step: '03',
    title: '03 — Preview',
    desc: 'See your exact gift live before publishing.',
  },
  {
    step: '04',
    title: '04 — Share',
    desc: 'Complete one-time checkout and share your private link.',
  },
];

const DEFAULT_FAQS = [
  {
    q: 'Does the recipient need an account or app to open the gift?',
    a: 'No. They simply tap your unique Keepsake link on any phone, tablet, or computer and enjoy their personalized surprise immediately.',
  },
  {
    q: 'Can I preview the full experience before paying?',
    a: 'Yes. Every template includes an interactive live demo, and the Customization Studio shows your exact photos and words in real time before checkout.',
  },
  {
    q: 'Will my edits break the template layout?',
    a: 'Never. Each template preserves its art-directed typography, spacing, and animations—you simply fill in your personal memories.',
  },
  {
    q: 'How long does my published Keepsake link stay live?',
    a: 'Basic stays live for 60 days, Premium for 180 days, and Ultimate for 365 days so they can revisit your surprise whenever they like.',
  },
];

export const OCCASION_PERSONALITIES = {
  birthday: {
    eyebrow: 'Birthday Edition',
    headline: 'Make Their Birthday',
    headlineAccent: 'Unforgettable.',
    subtitle:
      'Create a joyful, personalized birthday surprise filled with favorite memories, photographs, interactive wishes, and heartfelt notes.',
    vibeLabel: 'Celebratory & Playful',
    heroGradient:
      'radial-gradient(at 8% 15%, rgba(255, 224, 178, 0.55) 0, transparent 48%), radial-gradient(at 92% 20%, rgba(248, 200, 212, 0.45) 0, transparent 46%), radial-gradient(at 55% 95%, rgba(233, 223, 210, 0.45) 0, transparent 50%)',
    eyebrowClass: 'bg-stitchGoldSoft text-charcoal border border-stitchGold/35',
    badgeClass: 'bg-stitchGoldSoft text-charcoal border-stitchGold/35',
    frameBgClass: 'bg-[#FBF3E8]',
    dotClass: 'bg-[#E5A95C]',
    trustPoints: [
      'Interactive candle & wish reveals.',
      'Personalize in minutes.',
      'Share with one simple link.',
    ],
    ctaTitle: 'Ready to Make Their Birthday Shine?',
    ctaSubtitle:
      'Choose a celebratory template, add your favorite moments, and send a birthday link they will remember.',
    ctaButton: 'Create Birthday Gift',
    howItWorks: [
      { step: '01', title: '01 — Choose', desc: 'Pick a moodboard, scrapbook, gift box, or celebration design.' },
      { step: '02', title: '02 — Personalize', desc: 'Upload birthday photos, inside jokes, and warm wishes.' },
      { step: '03', title: '03 — Preview', desc: 'Test every animation and candle reveal before publishing.' },
      { step: '04', title: '04 — Share', desc: 'Send your private link via WhatsApp, text, or a QR card.' },
    ],
    faqs: [
      {
        q: 'Does the birthday recipient need to create an account?',
        a: 'No! They simply tap your unique Keepsake link on any phone or computer and immediately experience their personalized birthday surprise.',
      },
      {
        q: 'Can I preview the template before paying?',
        a: 'Yes. Every birthday template has a live interactive demo, and the Studio shows your exact photos and words before checkout.',
      },
      {
        q: 'Can I schedule or prepare it ahead of midnight?',
        a: 'Yes. You can build your draft anytime, autosave your progress, and publish right when you are ready to send the link.',
      },
      {
        q: 'How long does my birthday surprise stay live?',
        a: 'Basic stays live for 60 days, Premium for 180 days, and Ultimate for 365 days.',
      },
    ],
  },

  anniversary: {
    eyebrow: 'Anniversary Edition',
    headline: 'Every Year Together Deserves Its Own',
    headlineAccent: 'Story.',
    subtitle:
      'Craft a timeless champagne, ivory, and rose-gold digital keepsake — complete with your favorite photos, relationship milestones, music, and vows.',
    vibeLabel: 'Romantic & Timeless',
    heroGradient:
      'radial-gradient(at 10% 18%, rgba(233, 223, 210, 0.72) 0, transparent 50%), radial-gradient(at 90% 12%, rgba(223, 174, 159, 0.42) 0, transparent 48%), radial-gradient(at 60% 95%, rgba(198, 164, 109, 0.22) 0, transparent 50%)',
    eyebrowClass: 'bg-stitchSecondary text-charcoal border border-stitchGold/30',
    badgeClass: 'bg-stitchSecondary text-charcoal border-stitchGold/35',
    frameBgClass: 'bg-[#F6F0E7]',
    dotClass: 'bg-stitchGold',
    trustPoints: [
      'Editorial timelines & Polaroids.',
      'Add background music & vows.',
      'Share one private keepsake link.',
    ],
    ctaTitle: 'Turn Your Years Into a Lasting Keepsake.',
    ctaSubtitle:
      'Select an anniversary design, curate your favorite milestones, and gift a story they can revisit every year.',
    ctaButton: 'Create Anniversary Gift',
    howItWorks: [
      { step: '01', title: '01 — Choose', desc: 'Select an editorial, timeline, scrapbook, or cinematic layout.' },
      { step: '02', title: '02 — Personalize', desc: 'Add couple photos, milestone dates, vows, and music.' },
      { step: '03', title: '03 — Preview', desc: 'Review every chapter live on desktop and mobile frames.' },
      { step: '04', title: '04 — Share', desc: 'Publish securely and send a private link they can keep.' },
    ],
    faqs: [
      {
        q: 'Can I customize every chapter and milestone date?',
        a: 'Yes. Upload couple photographs, add captions, edit headings, and write personal anniversary letters with instant live preview.',
      },
      {
        q: 'Does my partner need an account to open the link?',
        a: 'No. Simply send your private link over WhatsApp or text and they can experience the animated keepsake immediately.',
      },
      {
        q: 'Can I save a draft and finish later?',
        a: 'Yes. Drafts autosave to your account so you can return anytime from My Gifts and publish when ready.',
      },
      {
        q: 'How long does our anniversary website stay live?',
        a: 'Basic stays live for 60 days, Premium for 180 days, and Ultimate for 365 days.',
      },
    ],
  },

  'valentines-day': {
    eyebrow: "Valentine's Day Edition",
    headline: 'Say It In A Way They Will Never',
    headlineAccent: 'Forget.',
    subtitle:
      'Craft an expressive romantic surprise filled with wax-sealed love letters, interactive reasons, starlit galleries, and Polaroid collages.',
    vibeLabel: 'Romantic & Expressive',
    heroGradient:
      'radial-gradient(at 12% 15%, rgba(255, 224, 228, 0.7) 0, transparent 50%), radial-gradient(at 88% 20%, rgba(223, 174, 159, 0.45) 0, transparent 48%), radial-gradient(at 50% 95%, rgba(233, 223, 210, 0.4) 0, transparent 52%)',
    eyebrowClass: 'bg-stitchAccentSoft text-[#7A3042] border border-roseAccent/25',
    badgeClass: 'bg-stitchAccentSoft text-[#7A3042] border-roseAccent/25',
    frameBgClass: 'bg-[#FAF0EF]',
    dotClass: 'bg-roseAccent',
    trustPoints: [
      'Wax-sealed letters & secret notes.',
      'Optional passcode & romantic music.',
      'Made to feel deeply personal.',
    ],
    ctaTitle: 'Ready to Make Their Heart Skip a Beat?',
    ctaSubtitle:
      'Pick a romantic design, pour your feelings into words and photos, and share one unforgettable link.',
    ctaButton: "Create Valentine's Gift",
    howItWorks: [
      { step: '01', title: '01 — Choose', desc: 'Pick a love letter, Polaroid wall, royal romance, or starlit story.' },
      { step: '02', title: '02 — Personalize', desc: 'Write your heartfelt message and upload your favorite photos.' },
      { step: '03', title: '03 — Preview', desc: 'Watch every envelope reveal and animation update live.' },
      { step: '04', title: '04 — Share', desc: 'Send one private romantic link over WhatsApp or a QR note.' },
    ],
    faqs: [
      {
        q: 'Can my partner open the Valentine surprise without logging in?',
        a: 'Yes. Your published link opens directly on any phone or desktop browser with no account or app required.',
      },
      {
        q: 'Can I add a secret passcode or background music?',
        a: 'Yes. Supported templates and tiers let you add romantic background music and protect your keepsake with a passcode.',
      },
      {
        q: 'Are my photos and letters saved while I edit?',
        a: 'Yes. Drafts autosave automatically so you can polish your message without losing progress.',
      },
    ],
  },

  'best-friend': {
    eyebrow: 'Best Friend Edition',
    headline: 'Celebrate Your Favorite Human in Warmth &',
    headlineAccent: 'Style.',
    subtitle:
      'Turn inside jokes, chaotic road trips, Polaroid memories, interactive quizzes, and “Open When...” letters into a keepsake they will actually screenshot.',
    vibeLabel: 'Fun, Youthful & Creative',
    heroGradient:
      'radial-gradient(at 10% 18%, rgba(255, 238, 200, 0.6) 0, transparent 48%), radial-gradient(at 90% 22%, rgba(217, 236, 224, 0.52) 0, transparent 48%), radial-gradient(at 55% 95%, rgba(255, 237, 232, 0.45) 0, transparent 50%)',
    eyebrowClass: 'bg-[#EEF5F0] text-[#2F5A3E] border border-[#C9E0D1]',
    badgeClass: 'bg-[#EEF5F0] text-[#2F5A3E] border-[#C9E0D1]',
    frameBgClass: 'bg-[#F4F6F1]',
    dotClass: 'bg-[#5B8E70]',
    trustPoints: [
      'Quizzes, scrapbooks & inside jokes.',
      'No design skills needed.',
      'Instant link for WhatsApp or DMs.',
    ],
    ctaTitle: 'Ready to Surprise Your Ride-or-Die?',
    ctaSubtitle:
      'Pick a playful friendship design, drop your best photos and inside jokes, and send a link in minutes.',
    ctaButton: 'Create Best Friend Gift',
    howItWorks: [
      { step: '01', title: '01 — Choose', desc: 'Pick a moodboard, Polaroid scrapbook, quiz, or Open When letters.' },
      { step: '02', title: '02 — Personalize', desc: 'Add funny captions, memories, and custom quiz questions.' },
      { step: '03', title: '03 — Preview', desc: 'Try the quiz and see every card update in live preview.' },
      { step: '04', title: '04 — Share', desc: 'Drop your unique link in their chat and wait for their reaction.' },
    ],
    faqs: [
      {
        q: 'Can I write my own quiz questions and Open When letters?',
        a: 'Yes! You can customize questions, options, funny score messages, and every hidden letter.',
      },
      {
        q: 'Does my best friend need an account to view it?',
        a: 'Not at all. They just tap the link and dive straight into the collage or quiz.',
      },
      {
        q: 'Can I save my draft and finish later?',
        a: 'Yes, your drafts autosave in My Gifts until you are ready to publish.',
      },
    ],
  },

  'parents-anniversary': {
    eyebrow: "Parents' Anniversary Edition",
    headline: 'Honor a Lifetime of Love &',
    headlineAccent: 'Grace.',
    subtitle:
      'Create a warm, dignified family tribute filled with cherished photographs, milestones, and heartfelt gratitude for Mom & Dad.',
    vibeLabel: 'Warm, Emotional & Heritage',
    heroGradient:
      'radial-gradient(at 10% 15%, rgba(233, 223, 210, 0.72) 0, transparent 50%), radial-gradient(at 88% 25%, rgba(255, 238, 217, 0.58) 0, transparent 48%), radial-gradient(at 50% 95%, rgba(223, 174, 159, 0.25) 0, transparent 50%)',
    eyebrowClass: 'bg-stitchSecondary text-[#5C4938] border border-stitchGold/35',
    badgeClass: 'bg-stitchSecondary text-[#5C4938] border-stitchGold/35',
    frameBgClass: 'bg-[#F7F1E8]',
    dotClass: 'bg-stitchGold',
    trustPoints: [
      'Warm, easy-to-read family layouts.',
      'Combine family photos & letters.',
      'Opens effortlessly on any phone.',
    ],
    ctaTitle: 'Give Mom & Dad a Tribute They Will Treasure.',
    ctaSubtitle:
      'Gather family photographs and loving words into a timeless digital heirloom they can revisit anytime.',
    ctaButton: 'Create Parents Tribute',
  },

  congratulations: {
    eyebrow: 'Congratulations Edition',
    headline: 'Celebrate Their Proudest',
    headlineAccent: 'Milestone.',
    subtitle:
      'Honor graduations, new jobs, promotions, and big wins with an editorial keepsake crafted to applaud their hard work.',
    vibeLabel: 'Proud & Refined',
    heroGradient:
      'radial-gradient(at 10% 16%, rgba(255, 238, 217, 0.65) 0, transparent 48%), radial-gradient(at 90% 20%, rgba(226, 229, 239, 0.55) 0, transparent 48%), radial-gradient(at 50% 95%, rgba(233, 223, 210, 0.4) 0, transparent 50%)',
    eyebrowClass: 'bg-stitchGoldSoft text-[#4A3A1E] border border-stitchGold/40',
    badgeClass: 'bg-stitchGoldSoft text-[#4A3A1E] border-stitchGold/40',
    frameBgClass: 'bg-[#F6F3EC]',
    dotClass: 'bg-stitchGold',
    trustPoints: [
      'Ideal for graduations, jobs & wins.',
      'Add wishes, timeline & photos.',
      'Celebrate with one lasting link.',
    ],
    ctaTitle: 'Ready to Applaud Their Big Moment?',
    ctaSubtitle:
      'Turn their achievement into an unforgettable digital celebration filled with pride and encouragement.',
    ctaButton: 'Create Congratulations Gift',
  },

  'thank-you': {
    eyebrow: 'Thank You Edition',
    headline: 'Express Gratitude With Lasting',
    headlineAccent: 'Warmth.',
    subtitle:
      'Say thank you for their kindness, patience, and support with a calm, beautifully designed note filled with personal appreciation.',
    vibeLabel: 'Warm & Grateful',
    heroGradient:
      'radial-gradient(at 12% 18%, rgba(220, 236, 232, 0.55) 0, transparent 48%), radial-gradient(at 88% 20%, rgba(233, 223, 210, 0.55) 0, transparent 48%)',
    eyebrowClass: 'bg-[#EEF5F3] text-[#2B524C] border border-[#CFE0DC]',
    badgeClass: 'bg-[#EEF5F3] text-[#2B524C] border-[#CFE0DC]',
    frameBgClass: 'bg-[#F3F5F2]',
    dotClass: 'bg-[#4E8077]',
    trustPoints: [
      'Thoughtful, unhurried note layouts.',
      'Pair words with meaningful photos.',
      'Ready to share in minutes.',
    ],
    ctaTitle: 'Someone Deserves a Heartfelt Thank You.',
    ctaSubtitle:
      'Create a graceful keepsake that lets them know how deeply their kindness matters.',
    ctaButton: 'Create Thank You Gift',
  },

  proposal: {
    eyebrow: 'Proposal Edition',
    headline: 'Ask the Biggest Question',
    headlineAccent: 'Unforgettably.',
    subtitle:
      'Build up to the moment you ask forever with a cinematic, heartfelt story leading to the ultimate “Will you marry me?” reveal.',
    vibeLabel: 'Timeless & Cinematic',
    heroGradient:
      'radial-gradient(at 15% 18%, rgba(255, 238, 217, 0.62) 0, transparent 50%), radial-gradient(at 88% 20%, rgba(233, 223, 210, 0.62) 0, transparent 50%)',
    eyebrowClass: 'bg-stitchGoldSoft text-[#5C451C] border border-stitchGold/45',
    badgeClass: 'bg-stitchGoldSoft text-[#5C451C] border-stitchGold/45',
    frameBgClass: 'bg-[#F7F2E8]',
    dotClass: 'bg-stitchGold',
    trustPoints: [
      'Interactive proposal reveal moment.',
      'Passcode option for the big surprise.',
      'Designed to treasure for years.',
    ],
    ctaTitle: 'Ready for Your Forever Moment?',
    ctaSubtitle:
      'Create a graceful proposal story they will replay for the rest of their lives.',
    ctaButton: 'Create Proposal Gift',
  },

  'long-distance': {
    eyebrow: 'Long Distance Edition',
    headline: 'Close the Miles With Words That',
    headlineAccent: 'Stay.',
    subtitle:
      'Bridge every time zone with live reunion countdowns, shared photo memories, and late-night letters crafted for two hearts apart.',
    vibeLabel: 'Tender & Connected',
    heroGradient:
      'radial-gradient(at 10% 15%, rgba(226, 226, 245, 0.58) 0, transparent 48%), radial-gradient(at 90% 22%, rgba(255, 235, 224, 0.5) 0, transparent 48%)',
    eyebrowClass: 'bg-lavenderSoft text-[#4C4378] border border-lavenderAccent/25',
    badgeClass: 'bg-lavenderSoft text-[#4C4378] border border-lavenderAccent/25',
    frameBgClass: 'bg-[#F2F1F7]',
    dotClass: 'bg-lavenderAccent',
    trustPoints: [
      'Live countdowns to your next visit.',
      'Share across any time zone instantly.',
      'Always one tap away when they miss you.',
    ],
    ctaTitle: 'Remind Them They Are Never Far Away.',
    ctaSubtitle:
      'Craft a warm long-distance keepsake to bridge the quiet hours until you meet again.',
    ctaButton: 'Create Long Distance Gift',
  },

  apology: {
    eyebrow: 'Sincere Apology',
    headline: 'Say I’m Sorry With Honest',
    headlineAccent: 'Grace.',
    subtitle:
      'Calm, distraction-free letter layouts crafted to help you express sincerity, share gentle memories, and speak from the heart.',
    vibeLabel: 'Calm & Heartfelt',
    heroGradient:
      'radial-gradient(at 12% 18%, rgba(232, 228, 224, 0.65) 0, transparent 50%), radial-gradient(at 88% 20%, rgba(233, 223, 210, 0.45) 0, transparent 50%)',
    eyebrowClass: 'bg-surfaceLow text-charcoal border border-borderWarm',
    badgeClass: 'bg-surfaceLow text-charcoal border border-borderWarm',
    frameBgClass: 'bg-[#F3F0EC]',
    dotClass: 'bg-[#8A7D76]',
    trustPoints: [
      'Quiet, unhurried editorial design.',
      'No distracting loud animations.',
      'Gives them space to read sincerely.',
    ],
    ctaTitle: 'Speak From the Heart, Gently.',
    ctaSubtitle:
      'Create a calm, sincere note they can open and read in their own time.',
    ctaButton: 'Create Apology Note',
  },

  'open-when-sad': {
    eyebrow: 'Open When Collection',
    headline: 'A Little Comfort Whenever They',
    headlineAccent: 'Need It.',
    subtitle:
      'Sealed digital envelopes filled with reassurance, warm memories, compliments, and comforting songs they can unlock one by one.',
    vibeLabel: 'Gentle & Comforting',
    heroGradient:
      'radial-gradient(at 10% 15%, rgba(241, 239, 248, 0.8) 0, transparent 50%), radial-gradient(at 90% 22%, rgba(255, 237, 232, 0.55) 0, transparent 48%)',
    eyebrowClass: 'bg-lavenderSoft text-[#4C4378] border border-lavenderAccent/25',
    badgeClass: 'bg-lavenderSoft text-[#4C4378] border border-lavenderAccent/25',
    frameBgClass: 'bg-[#F4F1F8]',
    dotClass: 'bg-lavenderAccent',
    trustPoints: [
      'Interactive wax-sealed envelopes.',
      'Pair comfort notes with songs.',
      'A virtual hug they can keep close.',
    ],
    ctaTitle: 'Give Them a Safe Little Place to Smile.',
    ctaSubtitle:
      'Fill each envelope with warm words and favorite memories for the days they need you most.',
    ctaButton: 'Create Open When Gift',
  },
};

const FAMILY_SLUGS = new Set([
  'mothers-day',
  'fathers-day',
  'sibling-surprise',
  'family-memories',
]);

const ROMANTIC_SLUGS = new Set([
  'first-date',
  'first-kiss',
  'miss-you',
  'love-confession',
  'romantic-surprise',
  'just-because',
  'i-miss-you',
]);

const CELEBRATION_SLUGS = new Set([
  'wedding-anniversary',
  'engagement',
  'graduation',
  'new-job',
  'promotion',
  'achievement',
  'new-year',
  'christmas',
  'diwali',
  'holi',
  'womens-day',
  'childrens-day',
]);

const FRIENDSHIP_SLUGS = new Set(['friendship-day']);

export function getOccasionPersonality(slug, occasion = null) {
  if (OCCASION_PERSONALITIES[slug]) {
    return {
      ...OCCASION_PERSONALITIES[slug],
      howItWorks: OCCASION_PERSONALITIES[slug].howItWorks || DEFAULT_HOW_IT_WORKS,
      faqs: OCCASION_PERSONALITIES[slug].faqs || DEFAULT_FAQS,
    };
  }

  const name = occasion?.name || 'Special Moment';
  const description =
    occasion?.description ||
    occasion?.shortDescription ||
    `Create a personalized ${name.toLowerCase()} digital keepsake filled with memories, heartfelt messages, and thoughtful surprises.`;

  if (FAMILY_SLUGS.has(slug)) {
    return {
      eyebrow: `${name} Edition`,
      headline: name,
      headlineAccent: '',
      subtitle: description,
      vibeLabel: 'Warm & Family',
      heroGradient:
        'radial-gradient(at 10% 15%, rgba(233, 223, 210, 0.72) 0, transparent 50%), radial-gradient(at 90% 25%, rgba(255, 238, 217, 0.55) 0, transparent 48%)',
      eyebrowClass: 'bg-stitchSecondary text-[#5C4938] border border-stitchGold/35',
      badgeClass: 'bg-stitchSecondary text-[#5C4938] border-stitchGold/35',
      frameBgClass: 'bg-[#F7F1E8]',
      dotClass: 'bg-stitchGold',
      trustPoints: ['Warm, easy-to-read layouts.', 'Personalize in minutes.', 'Share with the whole family.'],
      ctaTitle: `Create a ${name} Keepsake They Will Treasure.`,
      ctaSubtitle: 'Personalize photos, letters, and memories in minutes.',
      ctaButton: `Explore ${name} Templates`,
      howItWorks: DEFAULT_HOW_IT_WORKS,
      faqs: DEFAULT_FAQS,
    };
  }

  if (ROMANTIC_SLUGS.has(slug)) {
    return {
      eyebrow: `${name} Edition`,
      headline: name,
      headlineAccent: '',
      subtitle: description,
      vibeLabel: 'Romantic & Personal',
      heroGradient:
        'radial-gradient(at 10% 15%, rgba(255, 224, 228, 0.65) 0, transparent 50%), radial-gradient(at 88% 20%, rgba(223, 174, 159, 0.42) 0, transparent 48%)',
      eyebrowClass: 'bg-stitchAccentSoft text-[#7A3042] border border-roseAccent/25',
      badgeClass: 'bg-stitchAccentSoft text-[#7A3042] border-roseAccent/25',
      frameBgClass: 'bg-[#FAF0EF]',
      dotClass: 'bg-roseAccent',
      trustPoints: ['No design skills needed.', 'Personalize in minutes.', 'Share with one private link.'],
      ctaTitle: `Turn Your ${name} Into a Lasting Memory.`,
      ctaSubtitle: 'Make something personal. Make something memorable.',
      ctaButton: 'Browse Available Templates',
      howItWorks: DEFAULT_HOW_IT_WORKS,
      faqs: DEFAULT_FAQS,
    };
  }

  if (CELEBRATION_SLUGS.has(slug)) {
    return {
      eyebrow: `${name} Edition`,
      headline: name,
      headlineAccent: '',
      subtitle: description,
      vibeLabel: 'Celebratory & Warm',
      heroGradient:
        'radial-gradient(at 10% 16%, rgba(255, 238, 217, 0.62) 0, transparent 48%), radial-gradient(at 90% 22%, rgba(233, 223, 210, 0.55) 0, transparent 48%)',
      eyebrowClass: 'bg-stitchGoldSoft text-[#4A3A1E] border border-stitchGold/40',
      badgeClass: 'bg-stitchGoldSoft text-[#4A3A1E] border-stitchGold/40',
      frameBgClass: 'bg-[#F8F3EA]',
      dotClass: 'bg-stitchGold',
      trustPoints: ['No design skills needed.', 'Personalize in minutes.', 'Share with one simple link.'],
      ctaTitle: `Celebrate ${name} With a Personal Keepsake.`,
      ctaSubtitle: 'Start with a handcrafted template and make it uniquely theirs.',
      ctaButton: 'Browse Available Templates',
      howItWorks: DEFAULT_HOW_IT_WORKS,
      faqs: DEFAULT_FAQS,
    };
  }

  if (FRIENDSHIP_SLUGS.has(slug)) {
    return {
      eyebrow: `${name} Edition`,
      headline: name,
      headlineAccent: '',
      subtitle: description,
      vibeLabel: 'Fun & Friendly',
      heroGradient:
        'radial-gradient(at 10% 18%, rgba(217, 236, 224, 0.58) 0, transparent 48%), radial-gradient(at 90% 20%, rgba(255, 238, 200, 0.5) 0, transparent 48%)',
      eyebrowClass: 'bg-[#EEF5F0] text-[#2F5A3E] border border-[#C9E0D1]',
      badgeClass: 'bg-[#EEF5F0] text-[#2F5A3E] border-[#C9E0D1]',
      frameBgClass: 'bg-[#F4F6F1]',
      dotClass: 'bg-[#5B8E70]',
      trustPoints: ['No design skills needed.', 'Personalize in minutes.', 'Share with one simple link.'],
      ctaTitle: `Celebrate ${name} in Style.`,
      ctaSubtitle: 'Create a playful keepsake filled with inside jokes and memories.',
      ctaButton: 'Browse Available Templates',
      howItWorks: DEFAULT_HOW_IT_WORKS,
      faqs: DEFAULT_FAQS,
    };
  }

  return {
    eyebrow: `${name} Edition`,
    headline: name,
    headlineAccent: '',
    subtitle: description,
    vibeLabel: 'Personal Keepsake',
    heroGradient:
      'radial-gradient(at 0% 0%, rgba(248, 236, 239, 0.7) 0, transparent 45%), radial-gradient(at 100% 0%, rgba(241, 239, 248, 0.7) 0, transparent 45%)',
    eyebrowClass: 'bg-stitchSecondary text-charcoal border border-borderWarm',
    badgeClass: 'bg-stitchSecondary text-charcoal border-borderWarm',
    frameBgClass: 'bg-stitchSecondary/40',
    dotClass: 'bg-stitchAccent',
    trustPoints: ['No design skills needed.', 'Personalize in minutes.', 'Share with one simple link.'],
    ctaTitle: 'Someone Deserves a Little Surprise Today.',
    ctaSubtitle: 'Make something personal. Make something memorable.',
    ctaButton: 'Browse Available Templates',
    howItWorks: DEFAULT_HOW_IT_WORKS,
    faqs: DEFAULT_FAQS,
  };
}
