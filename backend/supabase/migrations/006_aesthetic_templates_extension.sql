-- ============================================================================
-- Pinterest-Inspired Aesthetic Templates Extension (Idempotent)
-- ============================================================================

alter table public.templates add column if not exists preview_url text;
alter table public.templates add column if not exists tier text not null default 'mini';
alter table public.templates add column if not exists theme text not null default 'minimal';
alter table public.templates add column if not exists layout_configuration jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists supported_sections jsonb not null default '[]'::jsonb;
alter table public.templates add column if not exists customization_options jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists animation_configuration jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists is_featured boolean not null default false;
alter table public.templates add column if not exists is_active boolean not null default true;
alter table public.templates add column if not exists display_order int not null default 0;
alter table public.templates add column if not exists popularity_score int not null default 0;

insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium, theme,
  layout_configuration, supported_sections, customization_options, animation_configuration,
  is_featured, is_active, is_published, display_order, popularity_score
)
values
  (
    'Pinterest Moodboard',
    'pinterest-moodboard',
    null,
    'Asymmetric photo pinboard with decorative stickers, textured linen canvas, and optional micro-captions.',
    'classic', 9900, true, 'romantic',
    '{"layout":"pinterest-moodboard","styleTags":["Aesthetic","Photo Based","Scrapbook"],"imageFirst":true,"palette":{"bg":"#FAF7F2","accent":"#C85A72","text":"#24211F"},"demo":{"title":"Little Things I Love","subtitle":"A curated board of our favorite moments."}}'::jsonb,
    '["hero","gallery","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 21, 97
  ),
  (
    'Digital Scrapbook',
    'digital-scrapbook',
    null,
    'Tactile paper textures, Polaroid frames, diagonal washi tape, handwritten notes, and layered doodles.',
    'classic', 9900, true, 'playful',
    '{"layout":"digital-scrapbook","styleTags":["Scrapbook","Aesthetic","Romantic"],"imageFirst":true,"palette":{"bg":"#F7F1E5","accent":"#B85D43","text":"#2C241E"},"demo":{"title":"Our Scrapbook Pages","subtitle":"Taped together with love & messy memories."}}'::jsonb,
    '["hero","gallery","letter","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 22, 95
  ),
  (
    'Polaroid Memories',
    'polaroid-memories',
    null,
    'Tilted instant-film frames with soft drop shadows and optional handwritten captions beneath each snapshot.',
    'mini', 4900, false, 'minimal',
    '{"layout":"polaroid-memories","styleTags":["Photo Based","Retro","Scrapbook"],"imageFirst":true,"palette":{"bg":"#F4F1EC","accent":"#374151","text":"#1F2937"},"demo":{"title":"Instant Memories","subtitle":"Snapshots worth keeping forever."}}'::jsonb,
    '["hero","gallery"]'::jsonb,
    '{"maxPhotos":10,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    false, true, true, 23, 92
  ),
  (
    'Aesthetic Photo Gallery',
    'aesthetic-photo-gallery',
    null,
    'Image-first exhibition layout with large feature frames, whisper-quiet typography, and smooth transitions.',
    'classic', 9900, true, 'minimal',
    '{"layout":"aesthetic-photo-gallery","styleTags":["Photo Based","Aesthetic","Minimal"],"imageFirst":true,"palette":{"bg":"#FFFFFF","accent":"#24211F","text":"#24211F"},"demo":{"title":"Exhibition 01","subtitle":"Captured frames."}}'::jsonb,
    '["gallery","hero"]'::jsonb,
    '{"maxPhotos":20,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 24, 94
  ),
  (
    'Memory Wall',
    'memory-wall',
    null,
    'Multi-size mosaic collage wall with pinned visual accents, varied frame proportions, and optional captions.',
    'premium', 19900, true, 'romantic',
    '{"layout":"memory-wall","styleTags":["Photo Based","Aesthetic","Scrapbook"],"imageFirst":true,"palette":{"bg":"#F6F3EE","accent":"#9D4E63","text":"#24211F"},"demo":{"title":"Wall of Us","subtitle":"Every corner holds a story."}}'::jsonb,
    '["hero","gallery","reasons"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    false, true, true, 25, 91
  ),
  (
    'Minimal Aesthetic',
    'minimal-aesthetic',
    null,
    'Generous neutral whitespace, restrained editorial typography, and calm focus on your photographs.',
    'mini', 4900, false, 'minimal',
    '{"layout":"minimal-aesthetic","styleTags":["Minimal","Aesthetic","Photo Based"],"imageFirst":true,"palette":{"bg":"#FAF9F6","accent":"#57534E","text":"#1C1917"},"demo":{"title":"Quiet Moments","subtitle":"Less noise, more feeling."}}'::jsonb,
    '["hero","gallery","personal_message"]'::jsonb,
    '{"maxPhotos":10,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    false, true, true, 26, 89
  ),
  (
    'Cinematic Experience',
    'cinematic-experience',
    null,
    'Full-bleed dark-room presentation with widescreen letterbox framing, scroll reveals, and dramatic lighting.',
    'luxury', 39900, true, 'elegant',
    '{"layout":"cinematic-experience","styleTags":["Cinematic","Romantic","Photo Based"],"imageFirst":false,"palette":{"bg":"#141211","accent":"#D4AF37","text":"#FAF8F5"},"demo":{"title":"A Film About Us","subtitle":"Directed by every moment we shared."}}'::jsonb,
    '["hero","gallery","letter","music","final_message"]'::jsonb,
    '{"maxPhotos":100,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    true, true, true, 27, 98
  ),
  (
    'Digital Journal',
    'digital-journal',
    null,
    'Ruled notebook spread with date margin stamps, handwritten thoughts, and tucked-in photo cutouts.',
    'classic', 9900, true, 'minimal',
    '{"layout":"digital-journal","styleTags":["Scrapbook","Minimal","Romantic"],"imageFirst":false,"palette":{"bg":"#FCF9F2","accent":"#7C5C46","text":"#2B2118"},"demo":{"title":"Dear Diary, Today Was Us","subtitle":"Notes from the chapters I never want to forget."}}'::jsonb,
    '["hero","letter","gallery","timeline","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    false, true, true, 28, 88
  ),
  (
    'Retro Film',
    'retro-film',
    null,
    '35mm sprocket borders, subtle film grain, amber LED date stamps, and warm analog color grading.',
    'premium', 19900, true, 'elegant',
    '{"layout":"retro-film","styleTags":["Retro","Photo Based","Cinematic"],"imageFirst":true,"palette":{"bg":"#1C1815","accent":"#E58E3C","text":"#F5EFE6"},"demo":{"title":"KODAK 400 · ROLL 08","subtitle":"Warm analog frames from our favorite days."}}'::jsonb,
    '["hero","gallery","music"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 29, 96
  ),
  (
    'Collage Grid',
    'collage-grid',
    null,
    'Crisp geometric photo tiles mixing portrait, square, and wide crops with minimal editorial badges.',
    'classic', 9900, true, 'minimal',
    '{"layout":"collage-grid","styleTags":["Aesthetic","Photo Based","Minimal"],"imageFirst":true,"palette":{"bg":"#F8F7F4","accent":"#24211F","text":"#24211F"},"demo":{"title":"Frames in Harmony","subtitle":"A visual grid of our best days."}}'::jsonb,
    '["gallery","hero","final_message"]'::jsonb,
    '{"maxPhotos":20,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    false, true, true, 30, 90
  ),
  (
    'Romantic Editorial',
    'romantic-editorial',
    null,
    'Magazine-style spread pairing expressive serif headlines, pull-quotes, and arched portrait photography.',
    'premium', 19900, true, 'romantic',
    '{"layout":"romantic-editorial","styleTags":["Romantic","Aesthetic","Minimal"],"imageFirst":false,"palette":{"bg":"#FAF3F4","accent":"#C85A72","text":"#24211F"},"demo":{"title":"The Love Issue","subtitle":"An editorial keepsake written just for you."}}'::jsonb,
    '["hero","letter","gallery","reasons","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 31, 95
  ),
  (
    'Interactive Visual Story',
    'interactive-visual-story',
    null,
    'Tap-through chapter cards where each photograph unlocks a hidden memory note, question, or gift reveal.',
    'luxury', 39900, true, 'dreamy',
    '{"layout":"interactive-visual-story","styleTags":["Interactive","Cinematic","Romantic"],"imageFirst":true,"palette":{"bg":"#F3F0FA","accent":"#7C6FB0","text":"#1E1B4B"},"demo":{"title":"Tap Through Our Story","subtitle":"Every frame hides a secret waiting to be revealed."}}'::jsonb,
    '["hero","gallery","question","gift_reveal","final_message"]'::jsonb,
    '{"maxPhotos":100,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    true, true, true, 32, 96
  )
on conflict (slug) do update set
  layout_configuration = excluded.layout_configuration,
  supported_sections = excluded.supported_sections,
  description = excluded.description,
  is_published = true,
  is_active = true;
