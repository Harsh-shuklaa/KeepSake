import React, { useEffect, useRef, useState } from 'react';
import { Eye, PencilLine, RotateCcw } from 'lucide-react';

const safeLoad = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const safeSave = (key, data) => {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
};

const safeClear = (key) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
};

export const useLocalCustomizer = ({
  storageKey,
  initialDefaults,
  slotCount = 4,
  isPublishedView = false,
  externalPhotos = [],
  idleHint = 'Edit any text or photo inline',
}) => {
  const [copy, setCopy] = useState(() => {
    if (isPublishedView) return initialDefaults;
    const saved = safeLoad(storageKey);
    return saved?.copy ? { ...initialDefaults, ...saved.copy } : initialDefaults;
  });

  const [localPhotos, setLocalPhotos] = useState(() => {
    if (isPublishedView) return Array(slotCount).fill(null);
    const saved = safeLoad(storageKey);
    return Array.isArray(saved?.photos) && saved.photos.length === slotCount
      ? saved.photos
      : Array(slotCount).fill(null);
  });

  const [mode, setMode] = useState(isPublishedView ? 'preview' : 'customize');
  const [savedNotice, setSavedNotice] = useState(idleHint);
  const fileInputRefs = useRef([]);
  const timerRef = useRef(null);

  const canEdit = !isPublishedView && mode === 'customize';

  const persist = (nextCopy, nextPhotos) => {
    if (isPublishedView) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    const ok = safeSave(storageKey, { copy: nextCopy, photos: nextPhotos });
    setSavedNotice(ok ? 'Personalization saved' : 'Could not save locally (storage full)');
    timerRef.current = setTimeout(() => setSavedNotice(idleHint), 2600);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const updateCopy = (key, value) => {
    setCopy((prev) => {
      const next = { ...prev, [key]: value };
      persist(next, localPhotos);
      return next;
    });
  };

  const handlePhotoUpload = (slotIndex, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setLocalPhotos((prev) => {
        const next = [...prev];
        next[slotIndex] = { url: dataUrl, caption: '' };
        persist(copy, next);
        return next;
      });
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleReset = () => {
    safeClear(storageKey);
    setCopy(initialDefaults);
    setLocalPhotos(Array(slotCount).fill(null));
    setSavedNotice('Restored default template');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSavedNotice(idleHint), 2400);
  };

  const resolvePhoto = (index) => {
    if (localPhotos[index]?.url) return localPhotos[index];
    const raw = Array.isArray(externalPhotos) ? externalPhotos[index] : null;
    if (!raw) return null;
    if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
    const url = raw.url || raw.src || '';
    return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
  };

  return {
    copy,
    mode,
    setMode,
    canEdit,
    savedNotice,
    updateCopy,
    fileInputRefs,
    handlePhotoUpload,
    handleReset,
    resolvePhoto,
    slotCount,
  };
};

export const InlineField = ({
  value,
  onChange,
  editable,
  as: Tag = 'span',
  className = '',
  style = {},
  multiline = false,
  ariaLabel = 'Editable text',
  outlineClass = 'hover:outline-[#C9A96E]/80 focus:outline-[#C9A96E] focus:bg-black/5',
}) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.innerText !== String(value ?? '')) {
      ref.current.innerText = String(value ?? '');
    }
  }, [value]);

  const handleBlur = (e) => {
    const next = e.currentTarget.innerText.replace(/\r/g, '');
    if (next !== value) onChange(next);
  };

  const handleKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  return (
    <Tag
      ref={ref}
      contentEditable={editable}
      suppressContentEditableWarning
      role={editable ? 'textbox' : undefined}
      aria-label={editable ? ariaLabel : undefined}
      aria-multiline={editable && multiline ? true : undefined}
      onBlur={editable ? handleBlur : undefined}
      onKeyDown={editable ? handleKeyDown : undefined}
      className={`${className} ${
        editable
          ? `cursor-text rounded px-1 -mx-1 transition-colors outline-none hover:outline hover:outline-1 hover:outline-dashed focus:outline focus:outline-1 focus:outline-dashed ${outlineClass}`
          : ''
      }`.trim()}
      style={style}
    >
      {value}
    </Tag>
  );
};

export const CustomizerBar = ({
  brandTitle,
  badge = '₹49 Edition',
  icon: Icon,
  mode,
  setMode,
  savedNotice,
  onReset,
  bgColor = 'rgba(255,255,255,0.92)',
  borderColor = '#E6E2DB',
  textColor = '#1C1C18',
  mutedColor = '#544245',
  accentColor = '#5C1628',
  accentTextColor = '#FFFFFF',
  fileInputRefs,
  slotCount = 0,
  onPhotoUpload,
}) => (
  <>
    {Array.from({ length: slotCount }).map((_, idx) => (
      <input
        key={idx}
        ref={(el) => {
          if (fileInputRefs?.current) fileInputRefs.current[idx] = el;
        }}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onPhotoUpload?.(idx, e)}
        aria-label={`Upload image for slot ${idx}`}
      />
    ))}
    <div
      className="sticky top-0 z-50 w-full border-b backdrop-blur-md"
      style={{ backgroundColor: bgColor, borderColor }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0"
              style={{ backgroundColor: accentColor, color: accentTextColor }}
            >
              <Icon size={14} />
            </span>
          )}
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold truncate" style={{ color: textColor }}>
              {brandTitle} <span style={{ color: accentColor }}>({badge})</span>
            </p>
            <p className="text-[10px] truncate" style={{ color: mutedColor }}>
              {mode === 'preview' ? 'Viewing uninterrupted recipient gift' : savedNotice}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] border transition cursor-pointer"
            style={{ borderColor, color: mutedColor }}
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'customize' ? 'preview' : 'customize'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] font-semibold transition cursor-pointer"
            style={{ backgroundColor: accentColor, color: accentTextColor }}
          >
            {mode === 'customize' ? <Eye size={13} /> : <PencilLine size={13} />}
            <span>{mode === 'customize' ? 'Preview Gift' : 'Customize'}</span>
          </button>
        </div>
      </div>
    </div>
  </>
);
