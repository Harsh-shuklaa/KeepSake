// Centralized Stitch & generated photographic image mapping for all 39 Keepsake occasions.
// Every single occasion has its own unique image (no duplicates).

export const STITCH_OCCASION_IMAGE_MAP = {
  // Romantic (10)
  'valentines-day': '/images/stitch/hero-or-card-7.jpg',
  anniversary: '/images/stitch/hero-or-card-8.jpg',
  proposal: '/images/stitch/occasions/proposal.jpg',
  'first-date': '/images/stitch/occasions/first-date.jpg',
  'first-kiss': '/images/stitch/occasions/first-kiss.jpg',
  'miss-you': '/images/stitch/occasions/miss-you.jpg',
  'long-distance': '/images/stitch/occasions/long-distance.jpg',
  'love-confession': '/images/stitch/occasions/love-confession.jpg',
  'romantic-surprise': '/images/stitch/occasions/romantic-surprise.jpg',
  'just-because': '/images/stitch/occasions/just-because.jpg',

  // Birthday & Celebrations (8)
  birthday: '/images/stitch/hero-or-card-4.jpg',
  'wedding-anniversary': '/images/stitch/hero-or-card-9.jpg',
  engagement: '/images/stitch/occasions/engagement.jpg',
  graduation: '/images/stitch/occasions/graduation.jpg',
  congratulations: '/images/stitch/hero-or-card-6.jpg',
  'new-job': '/images/stitch/occasions/new-job.jpg',
  promotion: '/images/stitch/occasions/promotion.jpg',
  achievement: '/images/stitch/occasions/achievement.jpg',

  // Emotional & Personal (8)
  apology: '/images/stitch/occasions/apology.jpg',
  'make-them-smile': '/images/stitch/occasions/make-them-smile.jpg',
  'feeling-sad': '/images/stitch/occasions/feeling-sad.jpg',
  'thank-you': '/images/stitch/hero-or-card-5.jpg',
  'get-well-soon': '/images/stitch/occasions/get-well-soon.jpg',
  'i-miss-you': '/images/stitch/occasions/i-miss-you.jpg',
  'open-when-sad': '/images/stitch/occasions/open-when-sad.jpg',
  appreciation: '/images/stitch/occasions/appreciation.jpg',

  // Friendship & Family (7)
  'best-friend': '/images/stitch/occasions/best-friend.jpg',
  'friendship-day': '/images/stitch/occasions/friendship-day.jpg',
  'parents-anniversary': '/images/stitch/hero-or-card-2.jpg',
  'mothers-day': '/images/stitch/occasions/mothers-day.jpg',
  'fathers-day': '/images/stitch/occasions/fathers-day.jpg',
  'sibling-surprise': '/images/stitch/occasions/sibling-surprise.jpg',
  'family-memories': '/images/stitch/occasions/family-memories.jpg',

  // Special Moments & Festivals (6)
  'new-year': '/images/stitch/occasions/new-year.jpg',
  christmas: '/images/stitch/occasions/christmas.jpg',
  diwali: '/images/stitch/occasions/diwali.jpg',
  holi: '/images/stitch/occasions/holi.jpg',
  'womens-day': '/images/stitch/occasions/womens-day.jpg',
  'childrens-day': '/images/stitch/occasions/childrens-day.jpg',
};

export function getStitchOccasionImage(slug) {
  return STITCH_OCCASION_IMAGE_MAP[slug] || '/images/stitch/hero-or-card-3.jpg';
}
