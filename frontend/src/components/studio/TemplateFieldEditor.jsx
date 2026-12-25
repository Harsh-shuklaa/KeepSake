import React from 'react';
import {
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  Music,
  AlertCircle,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { STICKER_PRESETS } from '../../lib/bestFriendTemplates';
import MusicSelector from './MusicSelector';
import PhotoUploadManager from './PhotoUploadManager';

const TemplateFieldEditor = ({
  fields = [],
  content = {},
  onChangeField,
  photos = [],
  templateSlug = '',
  onPhotoUpload,
  onFilesSelected = null,
  onMovePhoto,
  onUpdatePhotoCaption,
  onDeletePhoto,
  onReplacePhoto,
  onCropPhoto = null,
  onReorderPhotos = null,
  uploadingPhoto = false,
  uploadProgress = '',
  uploadQueue = [],
  photoError = '',
  onRetryPhotoUpload = null,
  onRetryItem = null,
  onDismissQueueItem = null,
  maxPhotos = 12,
  fieldErrors = {},
  musicConfig = null,
  musicSelection = null,
  onChangeMusic = null,
  occasionSlug = 'all',
  surpriseId = null,
}) => {
  const supportsMusic = musicConfig?.supportsMusic !== false;
  const supportsBuiltInMusic = musicConfig?.supportsBuiltInMusic !== false;
  const supportsCustomMusic = musicConfig?.supportsCustomMusic !== false;

  return (
    <div className="space-y-5">

      {fields.map((field) => {
        const val = content[field.key] ?? '';
        const err = fieldErrors[field.key];

        if (field.type === 'text' || field.type === 'date') {
          const charLen = String(val).length;
          const atLimit = Boolean(field.maxLength && charLen >= field.maxLength);
          const errId = `field-err-${field.key}`;
          return (
            <div key={field.key} className="space-y-1">
              <label htmlFor={`field-${field.key}`} className="flex items-center justify-between text-xs font-semibold text-charcoal">
                <span>
                  {field.label} {field.required && <span className="text-roseAccent">*</span>}
                </span>
                {field.maxLength && (
                  <span className={`text-[10px] font-normal ${atLimit ? 'text-amber-700 font-semibold' : 'text-mutedInk'}`}>
                    {charLen}/{field.maxLength}
                  </span>
                )}
              </label>
              <input
                id={`field-${field.key}`}
                name={field.key}
                type={field.type}
                value={val}
                maxLength={field.maxLength}
                placeholder={field.placeholder || ''}
                aria-invalid={Boolean(err)}
                aria-describedby={err ? errId : undefined}
                onChange={(e) => onChangeField(field.key, e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
                  err ? 'border-roseAccent bg-rose-50/40' : 'border-borderWarm focus:border-charcoal bg-white'
                }`}
              />
              {err ? (
                <p id={errId} role="alert" className="text-[11px] text-roseAccent flex items-center gap-1">
                  <AlertCircle size={12} className="shrink-0" /> {err}
                </p>
              ) : atLimit ? (
                <p className="text-[11px] text-amber-700">
                  Maximum limit of {field.maxLength} characters reached.
                </p>
              ) : null}
            </div>
          );
        }

        if (field.type === 'textarea') {
          const charLen = String(val).length;
          const atLimit = Boolean(field.maxLength && charLen >= field.maxLength);
          const errId = `field-err-${field.key}`;
          return (
            <div key={field.key} className="space-y-1">
              <label htmlFor={`field-${field.key}`} className="flex items-center justify-between text-xs font-semibold text-charcoal">
                <span>
                  {field.label} {field.required && <span className="text-roseAccent">*</span>}
                </span>
                {field.maxLength && (
                  <span className={`text-[10px] font-normal ${atLimit ? 'text-amber-700 font-semibold' : 'text-mutedInk'}`}>
                    {charLen}/{field.maxLength}
                  </span>
                )}
              </label>
              <textarea
                id={`field-${field.key}`}
                name={field.key}
                rows={3}
                value={val}
                maxLength={field.maxLength}
                placeholder={field.placeholder || ''}
                aria-invalid={Boolean(err)}
                aria-describedby={err ? errId : undefined}
                onChange={(e) => onChangeField(field.key, e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
                  err ? 'border-roseAccent bg-rose-50/40' : 'border-borderWarm focus:border-charcoal bg-white'
                }`}
              />
              {err ? (
                <p id={errId} role="alert" className="text-[11px] text-roseAccent flex items-center gap-1">
                  <AlertCircle size={12} className="shrink-0" /> {err}
                </p>
              ) : atLimit ? (
                <p className="text-[11px] text-amber-700">
                  Maximum limit of {field.maxLength} characters reached.
                </p>
              ) : null}
            </div>
          );
        }

        if (field.type === 'select') {
          const options = Array.isArray(field.options) ? field.options : [];
          return (
            <div key={field.key} className="space-y-1">
              <label className="block text-xs font-semibold text-charcoal">
                {field.label} {field.required && <span className="text-roseAccent">*</span>}
              </label>
              <select
                value={val || options[0]?.value || ''}
                onChange={(e) => onChangeField(field.key, e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white focus:border-charcoal outline-none"
              >
                {options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        if (field.type === 'list' || field.type === 'reasons') {
          const items = Array.isArray(val) ? val : [];
          const maxItems = field.maxItems || 12;
          const isReasons = field.type === 'reasons';
          return (
            <div key={field.key} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-charcoal">
                  {field.label} {field.required && <span className="text-roseAccent">*</span>}
                </label>
                {items.length < maxItems && (
                  <button
                    type="button"
                    onClick={() => onChangeField(field.key, [...items, ''])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
                  >
                    <Plus size={13} /> {isReasons ? 'Add Reason' : 'Add Memory'}
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-mutedInk w-5 text-center shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <input
                      value={item}
                      placeholder={field.placeholder || (isReasons ? `Reason #${idx + 1}` : `Memory ${idx + 1}`)}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = e.target.value;
                        onChangeField(field.key, next);
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-borderWarm text-sm bg-white"
                    />
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        if (idx === 0) return;
                        const next = [...items];
                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                        onChangeField(field.key, next);
                      }}
                      className="p-1.5 rounded-lg text-mutedInk hover:bg-canvas disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => {
                        if (idx === items.length - 1) return;
                        const next = [...items];
                        [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                        onChangeField(field.key, next);
                      }}
                      className="p-1.5 rounded-lg text-mutedInk hover:bg-canvas disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeField(field.key, items.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg text-mutedInk hover:text-roseAccent hover:bg-rose-50"
                      aria-label="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {items.length === 0 && (
                  <p className="text-xs text-mutedInk">
                    No items added yet. Click “{isReasons ? 'Add Reason' : 'Add Memory'}” to add one.
                  </p>
                )}
              </div>
              {err && (
                <p className="text-[11px] text-roseAccent flex items-center gap-1">
                  <AlertCircle size={12} /> {err}
                </p>
              )}
            </div>
          );
        }

        if (field.type === 'photos') {
          const limit = field.maxPhotos || maxPhotos;
          return (
            <div key={field.key} className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-charcoal">
                  {field.label} ({photos.length}/{limit})
                </label>
                {uploadProgress && (
                  <span className="text-[11px] font-medium text-roseAccent">{uploadProgress}</span>
                )}
              </div>

              <PhotoUploadManager
                photos={photos}
                maxPhotos={limit}
                templateSlug={templateSlug}
                uploadingPhoto={uploadingPhoto}
                uploadQueue={uploadQueue}
                photoError={photoError}
                allowCaptions={field.allowCaptions !== false}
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
          );
        }

        if (field.type === 'music') {
          if (!supportsMusic || (!supportsBuiltInMusic && !supportsCustomMusic)) {
            return null;
          }
          return (
            <div key={field.key} className="space-y-2.5">
              <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
                <Music size={13} className="text-roseAccent" /> {field.label}
              </label>
              <MusicSelector
                value={musicSelection || val}
                occasionSlug={occasionSlug}
                supportsBuiltInMusic={supportsBuiltInMusic}
                supportsCustomMusic={supportsCustomMusic}
                surpriseId={surpriseId}
                compact
                onChange={(nextSelection) => {
                  if (onChangeMusic) {
                    onChangeMusic(nextSelection);
                  } else {
                    onChangeField(field.key, nextSelection?.storagePath || '');
                  }
                }}
              />
            </div>
          );
        }

        if (field.type === 'stickers') {
          const selected = Array.isArray(val) ? val : [];
          return (
            <div key={field.key} className="space-y-2">
              <label className="text-xs font-semibold text-charcoal">{field.label}</label>
              <div className="flex flex-wrap gap-2">
                {STICKER_PRESETS.map((st) => {
                  const active = selected.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        onChangeField(
                          field.key,
                          active ? selected.filter((id) => id !== st.id) : [...selected, st.id]
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        active
                          ? 'bg-charcoal text-white border-charcoal'
                          : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        if (field.type === 'timeline') {
          const items = Array.isArray(val) ? val : [];
          const maxItems = field.maxItems || 6;
          return (
            <div key={field.key} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-charcoal">
                  {field.label} ({items.length}/{maxItems})
                </label>
                {items.length < maxItems && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeField(field.key, [
                        ...items,
                        { date: '', title: '', text: '', description: '', caption: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
                  >
                    <Plus size={13} /> Add Milestone
                  </button>
                )}
              </div>
              <div className="space-y-2.5">
                {items.map((item, idx) => {
                  const dateVal = item.date ?? item.year ?? '';
                  const titleVal = item.title ?? item.text ?? '';
                  const descVal = item.description ?? item.caption ?? '';
                  return (
                    <div key={idx} className="p-3 rounded-xl border border-borderWarm bg-white space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          value={dateVal}
                          placeholder="Date / Year (e.g. 14 Feb 2023)"
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], date: e.target.value, year: e.target.value };
                            onChangeField(field.key, next);
                          }}
                          className="w-36 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                        />
                        <input
                          value={titleVal}
                          placeholder="Milestone title (e.g. Our First Trip)"
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], title: e.target.value, text: e.target.value };
                            onChangeField(field.key, next);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs font-medium"
                        />
                        <button
                          type="button"
                          onClick={() => onChangeField(field.key, items.filter((_, i) => i !== idx))}
                          className="p-1.5 rounded-lg text-mutedInk hover:text-roseAccent"
                          aria-label="Remove milestone"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={descVal}
                        placeholder="Memory caption or story description..."
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = {
                            ...next[idx],
                            description: e.target.value,
                            caption: e.target.value,
                          };
                          onChangeField(field.key, next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        if (field.type === 'story-sections') {
          const items = Array.isArray(val) ? val : [];
          const maxItems = field.maxItems || 5;
          return (
            <div key={field.key} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-charcoal">{field.label}</label>
                {items.length < maxItems && (
                  <button
                    type="button"
                    onClick={() => onChangeField(field.key, [...items, { heading: '', body: '' }])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
                  >
                    <Plus size={13} /> Add Chapter
                  </button>
                )}
              </div>
              <div className="space-y-2.5">
                {items.map((sec, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-borderWarm bg-white space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        value={sec.heading || ''}
                        placeholder={`Chapter ${idx + 1} heading`}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...next[idx], heading: e.target.value };
                          onChangeField(field.key, next);
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => onChangeField(field.key, items.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-mutedInk hover:text-roseAccent"
                        aria-label="Remove chapter"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={sec.body || ''}
                      placeholder="Write this part of your friendship story..."
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], body: e.target.value };
                        onChangeField(field.key, next);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (field.type === 'quiz') {
          const questions = Array.isArray(val) ? val : [];
          const maxItems = field.maxItems || 8;
          return (
            <div key={field.key} className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-charcoal">
                  {field.label} ({questions.length}/{maxItems})
                </label>
                {questions.length < maxItems && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeField(field.key, [
                        ...questions,
                        { question: '', options: ['Option A', 'Option B', 'Option C', 'Option D'], correctIndex: 0 },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
                  >
                    <Plus size={13} /> Add Question
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {questions.map((q, qIdx) => (
                  <div key={qIdx} className="p-3 rounded-xl border border-borderWarm bg-white space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-mutedInk">Q{qIdx + 1}</span>
                      <input
                        value={q.question || ''}
                        placeholder="Enter quiz question..."
                        onChange={(e) => {
                          const next = [...questions];
                          next[qIdx] = { ...next[qIdx], question: e.target.value };
                          onChangeField(field.key, next);
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs font-semibold"
                      />
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onChangeField(field.key, questions.filter((_, i) => i !== qIdx))}
                          className="p-1.5 rounded-lg text-mutedInk hover:text-roseAccent"
                          aria-label="Remove question"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {(q.options || ['', '', '', '']).map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-1.5">
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={Number(q.correctIndex) === oIdx}
                            onChange={() => {
                              const next = [...questions];
                              next[qIdx] = { ...next[qIdx], correctIndex: oIdx };
                              onChangeField(field.key, next);
                            }}
                            title="Mark as correct answer"
                          />
                          <input
                            value={opt}
                            placeholder={`Option ${oIdx + 1}`}
                            onChange={(e) => {
                              const next = [...questions];
                              const nextOpts = [...(next[qIdx].options || ['', '', '', ''])];
                              nextOpts[oIdx] = e.target.value;
                              next[qIdx] = { ...next[qIdx], options: nextOpts };
                              onChangeField(field.key, next);
                            }}
                            className="flex-1 px-2 py-1 rounded-lg border border-borderWarm text-[11px]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (field.type === 'open-when-letters') {
          const letters = Array.isArray(val) ? val : [];
          const maxItems = field.maxItems || 8;
          return (
            <div key={field.key} className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-charcoal">
                  {field.label} ({letters.length}/{maxItems})
                </label>
                {letters.length < maxItems && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeField(field.key, [
                        ...letters,
                        { category: 'Open when...', title: '', message: '', photoUrl: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-roseAccent hover:underline"
                  >
                    <Plus size={13} /> Add Letter
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {letters.map((ltr, lIdx) => (
                  <div key={lIdx} className="p-3 rounded-xl border border-borderWarm bg-white space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        value={ltr.category || ''}
                        placeholder="Category (e.g. Open when you're sad)"
                        onChange={(e) => {
                          const next = [...letters];
                          next[lIdx] = { ...next[lIdx], category: e.target.value };
                          onChangeField(field.key, next);
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs font-semibold"
                      />
                      {letters.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onChangeField(field.key, letters.filter((_, i) => i !== lIdx))}
                          className="p-1.5 rounded-lg text-mutedInk hover:text-roseAccent"
                          aria-label="Remove letter"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <input
                      value={ltr.title || ''}
                      placeholder="Letter title / headline"
                      onChange={(e) => {
                        const next = [...letters];
                        next[lIdx] = { ...next[lIdx], title: e.target.value };
                        onChangeField(field.key, next);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                    />
                    <textarea
                      rows={2}
                      value={ltr.message || ''}
                      placeholder="Hidden letter message..."
                      onChange={(e) => {
                        const next = [...letters];
                        next[lIdx] = { ...next[lIdx], message: e.target.value };
                        onChangeField(field.key, next);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};

export default TemplateFieldEditor;
