// Centralized Stitch photographic image mapping for all 39 Keepsake occasions.
// Local extracted Stitch assets are under /images/stitch/, complemented by Stitch-hosted occasion photos.

const STITCH_PHOTOS = {
  birthday: '/images/stitch/hero-or-card-4.jpg',
  birthdayCake: '/images/stitch/hero-or-card-1.jpg',
  coupleSunlit: '/images/stitch/hero-or-card-2.jpg',
  thankYou: '/images/stitch/hero-or-card-5.jpg',
  congratulations: '/images/stitch/hero-or-card-6.jpg',
  openWhenLocal: '/images/stitch/hero-or-card-3.jpg',
  anniversary:
    'https://lh3.googleusercontent.com/aida/ALJJyrBIvOKsMNxpcSOedsmKaSQKaopQFMyN2lWpjv2hj9Lc3R9Bf5k4v9_29snSP-vdklGJVzGmq2ZnG6W2n1wbOtQQkLxPlvzO8u9XIvNrIIM_mxfzOqzcqlcKdCPR-MbE7U2p0shMOlJCvKDa0HgYoUM6B7agpGtuPPusm0G6tUNz-vQQmmn348drCAfymkUaxnc3R6x3t4gedXCuLTNUO61zpCnLP5JJj6Y8DT1PrB7uqj3nh24dQtqB5yg',
  openWhen:
    'https://lh3.googleusercontent.com/aida/ALJJyrCpsy36vntLAgnl2NeLhbrzAnXOkb4qKiihPyuLLPWKKYMjkK-DCBadMo63f0qrADWt8sizO9EsmH59kQblw_QozHflpHTQIQREXb3TJrZ_6NsXlcdjnQdQsVpgUI7ZdyOKLmMs8YkqCyMsSd9SZR0wQXTACXoRft3P2wJFoUJuf5ug55gvUGztfDazruEkeMddId1AIKbK2B4Czep5rAFR9vbj5aBli49eD3sefr13FK4S_PLD-PCA',
  valentines:
    'https://lh3.googleusercontent.com/aida/ALJJyrCjaTi-Am6W6Jg7erj8C8_PP6ZhL0XUsvvaXIKTGZdNtxz2Vty0-lkpUOKolmnnxm87k1_aSb5DMLJWpVAidjhTg2DLwms9sWkO4DniGIlo8P7_HfvfJkBUSpcCZYZvy7wWXkUQ99lm7NFLgArWgXtp5TPY-ASr0jEyY31GnuCvcJMbYQ2JrF3FJKhgZvC_if_gAQt51Nt6Ok_fqrgMg4HKjo3TGc2HvDwhyqtHdhg17Eybr-FbjUkc3A',
  wedding:
    'https://lh3.googleusercontent.com/aida/ALJJyrBTFnAEMdzTKUyfyDiJYY4r4GmZ1KLwBpCIm9gwfMtptX2EuHpXc33aiydwpZtVs3ryPh0qQ1mHAugtZyEjE_c5I__Dgkl-1VQiMmUuZ0Yu5RAWKJY0f8iHbiyx2oyX04qqo04zC1KgU6iZ6ogbuwxqV91JEjurl-MbdGz5LcB6x6N5HxYsP895UGXWxOdlSDRv2RWKiQOqN9w1zKzs-b45Gd8jOnUaY3DL8-B9NsyBRl1wRjCY',
  friendship:
    'https://lh3.googleusercontent.com/aida/ALJJyrCx-u0QAc6M9FM20d0XPqkAndLwSGcq3K0g4Ak-J_Xk6Wi74liItpiJRqcvIaD_eAs6T7TlfDSuQA785I0KDNqaZfo-_6orHQmoSx7f7UAbMVvH3dbEPTu8d1hgvEh7S721CzL86Ca7d3CNgNWlQH6wdA4Af0twZtvaQ_nBba0FeaG_7fKe4MtfUR-pvdU9pI12mB_txZsvmiAeItIXMpLYvrE_Lz71RfKkRdr5ah9P1vUw3NoUYtJm',
  mothersDay:
    'https://lh3.googleusercontent.com/aida/ALJJyrBMd-TYvDPowxJ6smqHHI2GiHC2tVyoSUCDMKoDF8tzRWpx6x5ji69NsQe86amsxs8Zz0XnMCj-iMVzbiK3r-MbRIV4I9H67iXMF-sPf7dnTSfk7Y9Xc3NKbgJLiCjjjYibZH8Fcfe_4MKvTzhqPNoIQNug2HDJr61wfvtsTozt5dhk3K6C-vwtH3lY876ERArCCwcnOV8zthVzx9TB5zMmn8k6O01yB9wv1ej8mCTarCi_vpiqv5frmw',
  fathersDay:
    'https://lh3.googleusercontent.com/aida/ALJJyrBMWVeoSSjJtjzHwxL6WqysQwWXt7gwrEldzyJRR-m3CpFlwgIMcJIaOFer1dVG4jg_1mjshM3ti1f5BZD7Ix64yZhp9Xl7Iya8JK2AsP_FC3F6PC3otq4OlrORZcm3RLQwqSAwQtrCszX681frVCxXXWb9a5i5fcapazgi_Q0LYPQTMEUHXe-k5n8PJLMhCJI-6ePbIQ3eRNyXUDicS53fMSjD8FayO-QXy-5HNHcyJ9q-DOlRCZFsS6s',
};

export const STITCH_OCCASION_IMAGE_MAP = {
  // Romantic
  'valentines-day': STITCH_PHOTOS.valentines,
  anniversary: STITCH_PHOTOS.anniversary,
  proposal: STITCH_PHOTOS.wedding,
  'first-date': STITCH_PHOTOS.coupleSunlit,
  'first-kiss': STITCH_PHOTOS.valentines,
  'miss-you': STITCH_PHOTOS.openWhen,
  'long-distance': STITCH_PHOTOS.coupleSunlit,
  'love-confession': STITCH_PHOTOS.valentines,
  'romantic-surprise': STITCH_PHOTOS.anniversary,
  'just-because': STITCH_PHOTOS.openWhenLocal,

  // Birthday & Celebrations
  birthday: STITCH_PHOTOS.birthday,
  'wedding-anniversary': STITCH_PHOTOS.wedding,
  engagement: STITCH_PHOTOS.wedding,
  graduation: STITCH_PHOTOS.congratulations,
  congratulations: STITCH_PHOTOS.congratulations,
  'new-job': STITCH_PHOTOS.congratulations,
  promotion: STITCH_PHOTOS.congratulations,
  achievement: STITCH_PHOTOS.congratulations,

  // Emotional & Personal
  apology: STITCH_PHOTOS.openWhenLocal,
  'make-them-smile': STITCH_PHOTOS.birthdayCake,
  'feeling-sad': STITCH_PHOTOS.openWhen,
  'thank-you': STITCH_PHOTOS.thankYou,
  'get-well-soon': STITCH_PHOTOS.mothersDay,
  'i-miss-you': STITCH_PHOTOS.openWhen,
  'open-when-sad': STITCH_PHOTOS.openWhen,
  appreciation: STITCH_PHOTOS.thankYou,

  // Friendship & Family
  'best-friend': STITCH_PHOTOS.friendship,
  'friendship-day': STITCH_PHOTOS.friendship,
  'parents-anniversary': STITCH_PHOTOS.anniversary,
  'mothers-day': STITCH_PHOTOS.mothersDay,
  'fathers-day': STITCH_PHOTOS.fathersDay,
  'sibling-surprise': STITCH_PHOTOS.friendship,
  'family-memories': STITCH_PHOTOS.coupleSunlit,

  // Special Moments & Festivals
  'new-year': STITCH_PHOTOS.birthdayCake,
  christmas: STITCH_PHOTOS.birthday,
  diwali: STITCH_PHOTOS.birthdayCake,
  holi: STITCH_PHOTOS.friendship,
  'womens-day': STITCH_PHOTOS.mothersDay,
  'childrens-day': STITCH_PHOTOS.birthday,
};

export function getStitchOccasionImage(slug) {
  return STITCH_OCCASION_IMAGE_MAP[slug] || STITCH_PHOTOS.openWhenLocal;
}
