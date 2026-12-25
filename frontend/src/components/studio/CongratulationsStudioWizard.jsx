import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  MessageSquareHeart,
  Sparkles,
  Image as ImageIcon,
  Clock,
  Music,
  Mic,
  Users,
  Eye,
  Plus,
  Trash2,
  Upload,
  Play,
  Pause,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Wand2,
} from 'lucide-react';
import {
  ACHIEVEMENT_TYPES,
  CONGRATULATIONS_LETTER_SUGGESTIONS,
} from '../../lib/congratulationsTemplates';
import { resolveCongratulationsTier } from '../templates/congratulations/congratulationsShared';
import PhotoUploadManager from './PhotoUploadManager';
import MusicSelector from './MusicSelector';
import { uploadSurprisePhoto, uploadMusicAsset } from '../../lib/supabaseClient';
import { getMusicStorageUrl } from '../../lib/musicLibrary';
import { useAuth } from '../../context/AuthContext';

const STUDIO_STEPS = [
  { id: 1, label: 'Basic Info', icon: User },
  { id: 2, label: 'Message', icon: MessageSquareHeart },
  { id: 3, label: 'Cards', icon: Sparkles },
  { id: 4, label: 'Photos', icon: ImageIcon },
  { id: 5, label: 'Timeline', icon: Clock },
  { id: 6, label: 'Music', icon: Music },
  { id: 7, label: 'Voice', icon: Mic },
  { id: 8, label: 'Wishes', icon: Users },
  { id: 9, label: 'Preview', icon: Eye },
];

const ALLOWED_VOICE_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
]);
const ALLOWED_VOICE_EXTS = ['.mp3', '.wav', '.ogg', '.m4a'];
const MAX_VOICE_BYTES = 10 * 1024 * 1024;

const CongratulationsStudioWizard = ({
  templateSlug,
  selectedPlan,
  content = {},
  senderName = '',
  receiverName = '',
  onChangeField,
  photos = [],
  onPhotoUpload,
  onFilesSelected,
  onMovePhoto,
  onUpdatePhotoCaption,
  onDeletePhoto,
  onReplacePhoto,
  onCropPhoto,
  onReorderPhotos,
  uploadingPhoto,
  uploadProgress,
  uploadQueue,
  photoError,
  onRetryPhotoUpload,
  onRetryItem,
  onDismissQueueItem,
  fieldErrors = {},
  musicConfig = null,
  musicSelection = null,
  onChangeMusic = null,
  occasionSlug = 'congratulations',
  surpriseId = null,
  onProceedToCheckout,
  onOpenFullPreview,
}) => {
  const { user } = useAuth();
  const [wizardStep, setWizardStep] = useState(1);
  const [inlineUploadBusy, setInlineUploadBusy] = useState('');
  const [inlineUploadErr, setInlineUploadErr] = useState('');

  // Voice upload & preview state
  const [voiceUploading, setVoiceUploading] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const [voiceError, setVoiceError] = useState('');
  const [voicePlaying, setVoicePlaying] = useState(false);
  const voiceAudioRef = useRef(null);
  const voiceInputRef = useRef(null);

  const tier = resolveCongratulationsTier(templateSlug, content, selectedPlan);
  const cards = Array.isArray(content.celebrationCards) ? content.celebrationCards : [];
  const timeline = Array.isArray(content.timeline) ? content.timeline : [];
  const wishes = Array.isArray(content.familyWishes) ? content.familyWishes : [];

  useEffect(() => {
    const el = voiceAudioRef.current;
    return () => {
      if (el) el.pause();
    };
  }, []);

  const uploadSingleImage = async (file, keyTag, onDone) => {
    if (!file) return;
    setInlineUploadErr('');
    setInlineUploadBusy(keyTag);
    try {
      const res = await uploadSurprisePhoto(file, file.name, {
        surpriseId,
        userId: user?.id || null,
      });
      if (res?.url) onDone(res.url);
    } catch (err) {
      setInlineUploadErr(err?.message || 'Could not upload image. Please try again.');
    } finally {
      setInlineUploadBusy('');
    }
  };

  const handleVoiceFile = async (file) => {
    if (!file) return;
    setVoiceError('');
    const lowerName = (file.name || '').toLowerCase();
    const validExt = ALLOWED_VOICE_EXTS.some((ext) => lowerName.endsWith(ext));
    const validMime = !file.type || ALLOWED_VOICE_MIMES.has(file.type.toLowerCase());
    if (!validExt || !validMime) {
      setVoiceError('Unsupported audio format. Please upload an MP3, WAV, OGG, or M4A recording.');
      return;
    }
    if (file.size > MAX_VOICE_BYTES) {
      setVoiceError('Audio file exceeds the 10MB limit. Please choose a smaller recording.');
      return;
    }

    setVoiceUploading(true);
    setVoiceProgress(10);
    try {
      const uploaded = await uploadMusicAsset(file, {
        userId: user?.id || null,
        surpriseId,
        onProgress: (pct) => setVoiceProgress(pct),
      });
      const publicUrl = getMusicStorageUrl(uploaded.storagePath);
      onChangeField('voiceMessageUrl', publicUrl);
      onChangeField('voiceMessageTitle', `Voice Note from ${senderName || 'You'}`);
      onChangeField('voiceMessageFileName', uploaded.fileName || file.name);
    } catch (err) {
      setVoiceError(err?.message || 'Failed to upload voice message.');
    } finally {
      setVoiceUploading(false);
    }
  };

  const toggleVoicePreview = () => {
    const el = voiceAudioRef.current;
    if (!el || !content.voiceMessageUrl) return;
    if (voicePlaying) {
      el.pause();
      setVoicePlaying(false);
    } else {
      el.play()
        .then(() => setVoicePlaying(true))
        .catch(() => setVoiceError('Unable to play this audio file in browser.'));
    }
  };

  const applySuggestedLetter = () => {
    const type = content.achievementType || 'Other Achievement';
    const suggestion =
      CONGRATULATIONS_LETTER_SUGGESTIONS[type] || CONGRATULATIONS_LETTER_SUGGESTIONS['Other Achievement'];
    onChangeField('letterBody', suggestion);
  };

  const LockedTierNotice = ({ requiredLabel, featureName }) => (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-2">
      <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
        <Lock size={16} />
        <span>{featureName} is included in {requiredLabel}</span>
      </div>
      <p className="text-xs text-amber-800 leading-relaxed">
        You are currently customizing the <strong>{tier.badge}</strong> tier. You can continue with your current plan or upgrade in the final step to unlock {featureName.toLowerCase()}.
      </p>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* 9-Step Progress Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {STUDIO_STEPS.map((st) => {
          const Icon = st.icon;
          const active = wizardStep === st.id;
          const locked =
            ((st.id === 5 || st.id === 6) && !tier.allowTimeline) ||
            ((st.id === 7 || st.id === 8) && !tier.allowVoiceMessage);

          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setWizardStep(st.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                active
                  ? 'bg-[#152238] text-white border-[#152238]'
                  : locked
                  ? 'bg-stone-50 text-mutedInk border-borderWarm opacity-75'
                  : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
              }`}
            >
              <Icon size={13} />
              <span>{st.id}. {st.label}</span>
              {locked && <Lock size={10} />}
            </button>
          );
        })}
      </div>

      {inlineUploadErr && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle size={14} />
          <span>{inlineUploadErr}</span>
        </div>
      )}

      {/* STEP 1 — BASIC INFORMATION */}
      {wizardStep === 1 && (
        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
              Step 1 of 9
            </span>
            <h3 className="font-serif text-xl font-semibold text-charcoal">Basic Information</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="field-recipientName" className="text-xs font-semibold text-charcoal block">
                Recipient Name <span className="text-roseAccent">*</span>
              </label>
              <input
                id="field-recipientName"
                value={receiverName}
                maxLength={60}
                placeholder="e.g. Rohan Verma"
                onChange={(e) => onChangeField('recipientName', e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white ${
                  fieldErrors.recipientName ? 'border-roseAccent' : 'border-borderWarm'
                }`}
              />
              {fieldErrors.recipientName && (
                <p className="text-[11px] text-roseAccent">{fieldErrors.recipientName}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="field-senderName" className="text-xs font-semibold text-charcoal block">
                Sender Name <span className="text-roseAccent">*</span>
              </label>
              <input
                id="field-senderName"
                value={senderName}
                maxLength={60}
                placeholder="e.g. Ananya"
                onChange={(e) => onChangeField('senderName', e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white ${
                  fieldErrors.senderName ? 'border-roseAccent' : 'border-borderWarm'
                }`}
              />
              {fieldErrors.senderName && (
                <p className="text-[11px] text-roseAccent">{fieldErrors.senderName}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="field-achievementType" className="text-xs font-semibold text-charcoal block">
                Achievement Type <span className="text-roseAccent">*</span>
              </label>
              <select
                id="field-achievementType"
                value={content.achievementType || 'New Job'}
                onChange={(e) => onChangeField('achievementType', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white"
              >
                {ACHIEVEMENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="field-achievementDate" className="text-xs font-semibold text-charcoal block">
                Achievement Date <span className="text-roseAccent">*</span>
              </label>
              <input
                id="field-achievementDate"
                type="date"
                value={content.achievementDate || ''}
                onChange={(e) => onChangeField('achievementDate', e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white ${
                  fieldErrors.achievementDate ? 'border-roseAccent' : 'border-borderWarm'
                }`}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="field-achievementTitle" className="text-xs font-semibold text-charcoal block">
              Achievement Title <span className="text-roseAccent">*</span>
            </label>
            <input
              id="field-achievementTitle"
              value={content.achievementTitle || ''}
              maxLength={100}
              placeholder="e.g. Senior Product Designer, Studio Arc"
              onChange={(e) => onChangeField('achievementTitle', e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white ${
                fieldErrors.achievementTitle ? 'border-roseAccent' : 'border-borderWarm'
              }`}
            />
            {fieldErrors.achievementTitle && (
              <p className="text-[11px] text-roseAccent">{fieldErrors.achievementTitle}</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-charcoal block">
              Achievement Spotlight Summary (Optional)
            </label>
            <textarea
              rows={2}
              value={content.achievementSummary || ''}
              maxLength={350}
              placeholder="A short highlight of what makes this milestone special..."
              onChange={(e) => onChangeField('achievementSummary', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white"
            />
          </div>
        </div>
      )}

      {/* STEP 2 — PERSONAL MESSAGE */}
      {wizardStep === 2 && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
                Step 2 of 9
              </span>
              <h3 className="font-serif text-xl font-semibold text-charcoal">Personal Message</h3>
            </div>
            <button
              type="button"
              onClick={applySuggestedLetter}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Wand2 size={13} /> Use {content.achievementType || 'Milestone'} Suggestion
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="field-letterHeading" className="text-xs font-semibold text-charcoal block">
                Letter Heading <span className="text-roseAccent">*</span>
              </label>
              <input
                id="field-letterHeading"
                value={content.letterHeading || ''}
                maxLength={100}
                placeholder="A Message Just For You"
                onChange={(e) => onChangeField('letterHeading', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-charcoal block">
                Signed By (Sender Name)
              </label>
              <input
                value={senderName}
                maxLength={60}
                placeholder="Your Name"
                onChange={(e) => onChangeField('senderName', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="field-letterBody" className="text-xs font-semibold text-charcoal block">
              Congratulations Letter <span className="text-roseAccent">*</span>
            </label>
            <textarea
              id="field-letterBody"
              rows={6}
              value={content.letterBody || ''}
              maxLength={1600}
              placeholder="Write your heartfelt congratulations message..."
              onChange={(e) => onChangeField('letterBody', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white"
            />
          </div>

          {tier.allowSurprise && (
            <div className="p-4 rounded-2xl border border-borderWarm bg-stone-50/70 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-charcoal">
                Hidden Surprise Reveal ({tier.key === 'ultimate' ? 'Ultimate' : 'Premium'})
              </p>
              <input
                value={content.surpriseTitle || ''}
                maxLength={100}
                placeholder="Surprise Title (e.g. Weekend Retreat or Dinner Celebration)"
                onChange={(e) => onChangeField('surpriseTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-borderWarm text-sm bg-white"
              />
              <textarea
                rows={2}
                value={content.surpriseMessage || ''}
                maxLength={600}
                placeholder="Hidden message revealed when they click 'Open Your Surprise'..."
                onChange={(e) => onChangeField('surpriseMessage', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-borderWarm text-sm bg-white"
              />
            </div>
          )}
        </div>
      )}

      {/* STEP 3 — CELEBRATION CARDS */}
      {wizardStep === 3 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
                Step 3 of 9
              </span>
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Celebration Cards ({cards.length}/{tier.maxCards})
              </h3>
            </div>
            {cards.length < tier.maxCards && (
              <button
                type="button"
                onClick={() =>
                  onChangeField('celebrationCards', [
                    ...cards,
                    { title: '', message: '', from: senderName || '', imageUrl: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
              >
                <Plus size={14} /> Add Card
              </button>
            )}
          </div>

          <div className="space-y-3">
            {cards.slice(0, tier.maxCards).map((card, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl border border-borderWarm bg-white space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-charcoal">Card #{idx + 1}</span>
                  {cards.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeField(
                          'celebrationCards',
                          cards.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1 text-mutedInk hover:text-roseAccent"
                      aria-label="Remove card"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <input
                  value={card.title || ''}
                  placeholder="Card Title (e.g. Your hard work paid off!)"
                  onChange={(e) => {
                    const next = [...cards];
                    next[idx] = { ...next[idx], title: e.target.value };
                    onChangeField('celebrationCards', next);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-borderWarm text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={card.message || ''}
                  placeholder="Personal note revealed when tapped..."
                  onChange={(e) => {
                    const next = [...cards];
                    next[idx] = { ...next[idx], message: e.target.value };
                    onChangeField('celebrationCards', next);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-borderWarm text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    value={card.from || ''}
                    placeholder="From (e.g. Mom & Dad)"
                    onChange={(e) => {
                      const next = [...cards];
                      next[idx] = { ...next[idx], from: e.target.value };
                      onChangeField('celebrationCards', next);
                    }}
                    className="w-44 px-3 py-1.5 rounded-lg border border-borderWarm text-xs"
                  />
                  <div className="flex items-center gap-2">
                    {card.imageUrl && (
                      <div className="flex items-center gap-1.5">
                        <img
                          src={card.imageUrl}
                          alt="Card"
                          className="w-8 h-8 rounded object-cover border border-borderWarm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cards];
                            next[idx] = { ...next[idx], imageUrl: '' };
                            onChangeField('celebrationCards', next);
                          }}
                          className="text-[11px] text-roseAccent hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-[11px] font-semibold cursor-pointer hover:bg-canvas">
                      {inlineUploadBusy === `card-${idx}` ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Upload size={12} />
                      )}
                      {card.imageUrl ? 'Replace Image' : 'Optional Image'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          uploadSingleImage(f, `card-${idx}`, (url) => {
                            const next = [...cards];
                            next[idx] = { ...next[idx], imageUrl: url };
                            onChangeField('celebrationCards', next);
                          });
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 4 — PHOTO UPLOAD */}
      {wizardStep === 4 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
                Step 4 of 9
              </span>
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Photo Upload ({photos.length}/{tier.maxPhotos})
              </h3>
            </div>
            {uploadProgress && (
              <span className="text-[11px] font-medium text-roseAccent">{uploadProgress}</span>
            )}
          </div>

          <PhotoUploadManager
            photos={photos}
            maxPhotos={tier.maxPhotos}
            templateSlug={templateSlug}
            uploadingPhoto={uploadingPhoto}
            uploadQueue={uploadQueue}
            photoError={photoError}
            allowCaptions={true}
            onFilesSelected={(files) => {
              if (onFilesSelected) onFilesSelected(files);
              else if (onPhotoUpload) onPhotoUpload({ target: { files, value: '' } });
            }}
            onRetryItem={onRetryItem}
            onDismissQueueItem={onDismissQueueItem}
            onRetryAll={onRetryPhotoUpload}
            onCropPhoto={onCropPhoto}
            onReplacePhoto={onReplacePhoto}
            onMovePhoto={onMovePhoto}
            onDeletePhoto={onDeletePhoto}
            onUpdateCaption={onUpdatePhotoCaption}
            onReorderPhotos={onReorderPhotos}
          />
        </div>
      )}

      {/* STEP 5 — ACHIEVEMENT TIMELINE */}
      {wizardStep === 5 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
                Step 5 of 9
              </span>
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Achievement Timeline ({timeline.length}/{tier.maxTimeline || 6})
              </h3>
            </div>
            {tier.allowTimeline && timeline.length < tier.maxTimeline && (
              <button
                type="button"
                onClick={() =>
                  onChangeField('timeline', [
                    ...timeline,
                    { date: '', title: '', description: '', photoUrl: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
              >
                <Plus size={14} /> Add Milestone
              </button>
            )}
          </div>

          {!tier.allowTimeline ? (
            <LockedTierNotice requiredLabel="Premium (₹79) & Ultimate (₹99)" featureName="Achievement Timeline" />
          ) : (
            <div className="space-y-3">
              {timeline.slice(0, tier.maxTimeline).map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl border border-borderWarm bg-white space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      value={item.date || item.year || ''}
                      placeholder="Date (e.g. AUG 2025)"
                      onChange={(e) => {
                        const next = [...timeline];
                        next[idx] = { ...next[idx], date: e.target.value };
                        onChangeField('timeline', next);
                      }}
                      className="w-32 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                    />
                    <input
                      value={item.title || item.text || ''}
                      placeholder="Milestone title"
                      onChange={(e) => {
                        const next = [...timeline];
                        next[idx] = { ...next[idx], title: e.target.value };
                        onChangeField('timeline', next);
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeField(
                          'timeline',
                          timeline.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1 text-mutedInk hover:text-roseAccent"
                      aria-label="Remove milestone"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={item.description || item.caption || ''}
                    placeholder="Describe this milestone..."
                    onChange={(e) => {
                      const next = [...timeline];
                      next[idx] = { ...next[idx], description: e.target.value };
                      onChangeField('timeline', next);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                  />
                  <div className="flex items-center justify-between">
                    {item.photoUrl ? (
                      <div className="flex items-center gap-2">
                        <img
                          src={item.photoUrl}
                          alt="Milestone"
                          className="w-9 h-9 rounded object-cover border border-borderWarm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...timeline];
                            next[idx] = { ...next[idx], photoUrl: '' };
                            onChangeField('timeline', next);
                          }}
                          className="text-[11px] text-roseAccent hover:underline"
                        >
                          Remove Photo
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-mutedInk">Optional milestone photo</span>
                    )}
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-[11px] font-semibold cursor-pointer hover:bg-canvas">
                      {inlineUploadBusy === `tl-${idx}` ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Upload size={12} />
                      )}
                      {item.photoUrl ? 'Replace' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          uploadSingleImage(f, `tl-${idx}`, (url) => {
                            const next = [...timeline];
                            next[idx] = { ...next[idx], photoUrl: url };
                            onChangeField('timeline', next);
                          });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 6 — MUSIC */}
      {wizardStep === 6 && (
        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
              Step 6 of 9
            </span>
            <h3 className="font-serif text-xl font-semibold text-charcoal">Background Music</h3>
          </div>

          {!tier.allowMusic ? (
            <LockedTierNotice requiredLabel="Premium (₹79) & Ultimate (₹99)" featureName="Background Music" />
          ) : (
            <MusicSelector
              value={musicSelection}
              occasionSlug={occasionSlug}
              supportsBuiltInMusic={musicConfig?.supportsBuiltInMusic !== false}
              supportsCustomMusic={musicConfig?.supportsCustomMusic !== false}
              surpriseId={surpriseId}
              compact
              onChange={(nextSel) => {
                if (onChangeMusic) onChangeMusic(nextSel);
              }}
            />
          )}
        </div>
      )}

      {/* STEP 7 — VOICE MESSAGE */}
      {wizardStep === 7 && (
        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
              Step 7 of 9
            </span>
            <h3 className="font-serif text-xl font-semibold text-charcoal">Personal Voice Message</h3>
          </div>

          {!tier.allowVoiceMessage ? (
            <LockedTierNotice requiredLabel="Ultimate (₹99)" featureName="Personal Voice Message Upload" />
          ) : (
            <div className="p-4 rounded-2xl border border-borderWarm bg-white space-y-4">
              <audio
                ref={voiceAudioRef}
                src={content.voiceMessageUrl || undefined}
                onEnded={() => setVoicePlaying(false)}
              />
              <input
                ref={voiceInputRef}
                type="file"
                accept=".mp3,.wav,.ogg,.m4a,audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  handleVoiceFile(f);
                }}
              />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-charcoal block">Voice Note Title</label>
                <input
                  value={content.voiceMessageTitle || ''}
                  maxLength={80}
                  placeholder={`Voice Note from ${senderName || 'You'}`}
                  onChange={(e) => onChangeField('voiceMessageTitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-borderWarm text-sm"
                />
              </div>

              {content.voiceMessageUrl ? (
                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={toggleVoicePreview}
                      className="w-10 h-10 rounded-full bg-[#152238] text-[#D4AF37] flex items-center justify-center shrink-0"
                    >
                      {voicePlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
                    </button>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-charcoal truncate">
                        {content.voiceMessageFileName || 'Personal Voice Recording'}
                      </p>
                      <p className="text-[11px] text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 size={11} /> Ready for playback
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => voiceInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-borderWarm text-xs font-semibold hover:bg-canvas"
                    >
                      <RefreshCw size={12} /> Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (voiceAudioRef.current) voiceAudioRef.current.pause();
                        setVoicePlaying(false);
                        onChangeField('voiceMessageUrl', '');
                        onChangeField('voiceMessageFileName', '');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold text-roseAccent hover:bg-rose-50"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={voiceUploading}
                  onClick={() => voiceInputRef.current?.click()}
                  className="w-full py-6 rounded-xl border-2 border-dashed border-borderWarm hover:border-charcoal flex flex-col items-center justify-center gap-2 text-xs text-mutedInk transition"
                >
                  {voiceUploading ? (
                    <>
                      <Loader2 size={20} className="animate-spin text-roseAccent" />
                      <span>Uploading voice recording ({voiceProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <Mic size={20} className="text-roseAccent" />
                      <span className="font-semibold text-charcoal">Upload Personal Voice Message</span>
                      <span>Supports MP3, WAV, OGG, M4A (max 10MB)</span>
                    </>
                  )}
                </button>
              )}

              {voiceError && (
                <p role="alert" className="text-xs text-roseAccent flex items-center gap-1.5">
                  <AlertCircle size={13} /> {voiceError}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* STEP 8 — FAMILY & FRIEND WISHES */}
      {wizardStep === 8 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
                Step 8 of 9
              </span>
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Family &amp; Friend Wishes ({wishes.length}/12)
              </h3>
            </div>
            {tier.allowFamilyWishes && wishes.length < 12 && (
              <button
                type="button"
                onClick={() =>
                  onChangeField('familyWishes', [
                    ...wishes,
                    { name: '', relation: '', message: '', photoUrl: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
              >
                <Plus size={14} /> Add Wish
              </button>
            )}
          </div>

          {!tier.allowFamilyWishes ? (
            <LockedTierNotice requiredLabel="Ultimate (₹99)" featureName="Friends & Family Wishes" />
          ) : (
            <div className="space-y-3">
              {wishes.map((wish, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl border border-borderWarm bg-white space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      value={wish.name || ''}
                      placeholder="Person's Name (e.g. Amma & Appa)"
                      onChange={(e) => {
                        const next = [...wishes];
                        next[idx] = { ...next[idx], name: e.target.value };
                        onChangeField('familyWishes', next);
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs font-semibold"
                    />
                    <input
                      value={wish.relation || ''}
                      placeholder="Relation (e.g. Parents)"
                      onChange={(e) => {
                        const next = [...wishes];
                        next[idx] = { ...next[idx], relation: e.target.value };
                        onChangeField('familyWishes', next);
                      }}
                      className="w-36 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeField(
                          'familyWishes',
                          wishes.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1 text-mutedInk hover:text-roseAccent"
                      aria-label="Remove wish"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={wish.message || ''}
                    placeholder="Their congratulatory wish..."
                    onChange={(e) => {
                      const next = [...wishes];
                      next[idx] = { ...next[idx], message: e.target.value };
                      onChangeField('familyWishes', next);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                  />
                  <div className="flex items-center justify-between">
                    {wish.photoUrl ? (
                      <div className="flex items-center gap-2">
                        <img
                          src={wish.photoUrl}
                          alt={wish.name || 'Friend'}
                          className="w-8 h-8 rounded-full object-cover border border-borderWarm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...wishes];
                            next[idx] = { ...next[idx], photoUrl: '' };
                            onChangeField('familyWishes', next);
                          }}
                          className="text-[11px] text-roseAccent hover:underline"
                        >
                          Remove Photo
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-mutedInk">Optional person photograph</span>
                    )}
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-[11px] font-semibold cursor-pointer hover:bg-canvas">
                      {inlineUploadBusy === `wish-${idx}` ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Upload size={12} />
                      )}
                      {wish.photoUrl ? 'Replace' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          uploadSingleImage(f, `wish-${idx}`, (url) => {
                            const next = [...wishes];
                            next[idx] = { ...next[idx], photoUrl: url };
                            onChangeField('familyWishes', next);
                          });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 9 — FINAL PREVIEW */}
      {wizardStep === 9 && (
        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
              Step 9 of 9
            </span>
            <h3 className="font-serif text-xl font-semibold text-charcoal">
              Final Preview &amp; Ready to Publish
            </h3>
            <p className="text-xs text-mutedInk mt-1">
              Review your live preview on the right (or tap Preview Full Screen) before choosing your plan and publishing.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-borderWarm bg-stone-50/70 space-y-2 text-xs text-charcoal">
            <div className="flex justify-between">
              <span className="text-mutedInk">Recipient</span>
              <span className="font-semibold">{receiverName || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mutedInk">Achievement</span>
              <span className="font-semibold">{content.achievementTitle || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mutedInk">Active Tier</span>
              <span className="font-semibold">{tier.badge}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mutedInk">Celebration Cards</span>
              <span className="font-semibold">{Math.min(cards.length, tier.maxCards)}/{tier.maxCards}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mutedInk">Photos</span>
              <span className="font-semibold">{Math.min(photos.length, tier.maxPhotos)}/{tier.maxPhotos}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {onOpenFullPreview && (
              <button
                type="button"
                onClick={onOpenFullPreview}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-borderWarm bg-white text-xs font-semibold text-charcoal hover:bg-canvas"
              >
                <Eye size={14} /> Full-Screen Preview
              </button>
            )}
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#152238] text-white text-xs font-semibold hover:opacity-95"
            >
              Continue to Plan &amp; Publish <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Wizard Navigation Footer */}
      {wizardStep < 9 && (
        <div className="pt-3 border-t border-borderWarm flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={wizardStep === 1}
            onClick={() => setWizardStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-borderWarm text-xs font-semibold text-charcoal disabled:opacity-40"
          >
            <ChevronLeft size={14} /> Previous
          </button>
          <button
            type="button"
            onClick={() => setWizardStep((s) => Math.min(9, s + 1))}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#152238] text-white text-xs font-semibold hover:opacity-95"
          >
            Next Step <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export default CongratulationsStudioWizard;
