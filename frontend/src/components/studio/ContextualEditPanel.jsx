import React, { useRef } from 'react';
import {
  Type,
  Image as ImageIcon,
  Upload,
  Crop,
  Trash2,
  X,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sparkles,
  Music,
  Layers,
  Check,
  Loader2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  RotateCcw,
  RotateCw,
  Palette,
} from 'lucide-react';
import TemplateFieldEditor from './TemplateFieldEditor';
import PhotoUploadManager from './PhotoUploadManager';
import MusicSelector from './MusicSelector';
import CroppedPhoto from './CroppedPhoto';
import { PHOTO_SHAPE_PRESETS } from '../../lib/templatePhotoSlots';
import { formatInr } from '../../lib/pricing';

const TEXT_COLOR_SWATCHES = [
  { label: 'Default', value: '' },
  { label: 'Charcoal', value: '#25221F' },
  { label: 'Burgundy', value: '#7C242C' },
  { label: 'Terracotta', value: '#A03E3C' },
  { label: 'Champagne', value: '#DDC399' },
  { label: 'Blush Rose', value: '#FAB4C1' },
  { label: 'Ivory', value: '#EDDFE2' },
];

const BG_COLOR_SWATCHES = [
  { label: 'Original', value: '' },
  { label: 'Ivory', value: '#FAF6F0' },
  { label: 'Blush', value: '#FCEEF2' },
  { label: 'Lavender', value: '#F1ECFA' },
  { label: 'Cream', value: '#FFF8EB' },
  { label: 'Midnight', value: '#1C1926' },
];

const BG_GRADIENTS = [
  { label: 'Soft Rose', value: 'linear-gradient(135deg, #FFF5F7 0%, #FADCE4 100%)' },
  { label: 'Warm Sunset', value: 'linear-gradient(135deg, #FFF4E6 0%, #FAD2C3 100%)' },
  { label: 'Dreamy Lilac', value: 'linear-gradient(135deg, #F5F2FF 0%, #E1D6FA 100%)' },
  { label: 'Champagne Gold', value: 'linear-gradient(135deg, #FCF8EF 0%, #EFE2C0 100%)' },
  { label: 'Midnight Velvet', value: 'linear-gradient(135deg, #1E1624 0%, #4A1C32 100%)' },
];

const DECORATION_TYPES = [
  { id: 'hearts', label: 'Hearts ♥' },
  { id: 'stars', label: 'Stars ✦' },
  { id: 'flowers', label: 'Flowers ✿' },
  { id: 'sparkles', label: 'Sparkles ✨' },
  { id: 'balloons', label: 'Balloons 🎈' },
];

export default function ContextualEditPanel({
  selectedElement,
  onClearSelection,
  onSelectElement,
  template,
  templateContent = {},
  onChangeField,
  onChangeTextStyle,
  onResetTextStyle,
  onUpdatePhotoCrop,
  onUpdateBackground,
  onUploadBackgroundImage,
  onUpdateDecorations,
  onUpdateAnimations,
  onResetTemplate,
  canvasSections = [],
  onJumpToSection = null,
  musicSelection = null,
  onChangeMusicSelection = null,
  surpriseId = null,
  photos = [],
  maxPhotos = 15,
  uploadingPhoto = false,
  onUploadSinglePhoto,
  onBulkUploadDirect,
  onReplacePhoto,
  onCropPhoto,
  onDeletePhoto,
  onUpdatePhotoCaption,
  onMovePhoto,
  onReorderPhotos,
  uploadQueue = [],
  photoError = '',
  onRetryItem,
  onDismissQueueItem,
  onRetryPhotoUpload,
  plans = [],
  selectedPlan = 'basic',
  availablePlans = ['basic', 'premium', 'ultimate'],
  onSelectPlan,
  onOpenExtras,
  onContinue,
  isMobileSheet = false,
}) {
  const fileInputRef = useRef(null);
  const fields = template?.editableFields || template?.customization_options?.fields || [];
  const stylesMap = templateContent?._styles || {};

  const renderPanelContent = () => {
    // 1. TEXT SELECTED
    if (selectedElement?.type === 'text') {
      const key = selectedElement.key;
      const val = templateContent?.[key] ?? '';
      const currentStyle = stylesMap[key] || {};
      const fieldMeta = fields.find((f) => f.key === key);
      const isMultiline =
        selectedElement.multiline ||
        fieldMeta?.type === 'textarea' ||
        String(val).length > 80 ||
        String(val).includes('\n');

      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-roseSoft text-roseAccent flex items-center justify-center">
                <Type size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">
                  {selectedElement.label || fieldMeta?.label || 'Edit Text'}
                </p>
                <p className="text-[11px] text-mutedInk">Changes update live</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Done editing text"
            >
              <X size={15} />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-charcoal">Text Content</label>
            {isMultiline ? (
              <textarea
                rows={5}
                value={val}
                maxLength={fieldMeta?.maxLength || 1500}
                onChange={(e) => onChangeField(key, e.target.value)}
                placeholder={`Enter ${selectedElement.label || 'text'}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm bg-white text-sm text-charcoal focus:outline-none focus:border-charcoal leading-relaxed"
              />
            ) : (
              <input
                type="text"
                value={val}
                maxLength={fieldMeta?.maxLength || 160}
                onChange={(e) => onChangeField(key, e.target.value)}
                placeholder={`Enter ${selectedElement.label || 'text'}...`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm bg-white text-sm text-charcoal focus:outline-none focus:border-charcoal"
              />
            )}
          </div>

          {/* Font Family */}
          {/* Font Family */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Font Style
            </label>
            <div className="grid grid-cols-5 gap-1">
              {[
                { id: 'default', label: 'Auto' },
                { id: 'serif', label: 'Serif' },
                { id: 'sans', label: 'Clean' },
                { id: 'handwritten', label: 'Script' },
                { id: 'mono', label: 'Mono' },
              ].map((opt) => {
                const active = (currentStyle.font || 'default') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTextStyle?.(key, { font: opt.id })}
                    className={`py-1.5 rounded-lg border text-[11px] font-medium transition ${
                      opt.id === 'serif'
                        ? 'font-serif'
                        : opt.id === 'handwritten'
                        ? 'font-handwritten text-xs'
                        : opt.id === 'mono'
                        ? 'font-mono'
                        : ''
                    } ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size & Bold / Italic */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Size &amp; Emphasis
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'sm', label: 'Small' },
                { id: 'md', label: 'Default' },
                { id: 'lg', label: 'Large' },
                { id: 'xl', label: 'XL' },
              ].map((opt) => {
                const active = (currentStyle.size || 'md') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTextStyle?.(key, { size: opt.id })}
                    className={`py-1.5 rounded-lg border text-[11px] font-medium transition ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onChangeTextStyle?.(key, { bold: !currentStyle.bold })}
                className={`py-1.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1 transition ${
                  currentStyle.bold
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                }`}
                title="Bold"
              >
                <Bold size={13} />
              </button>
              <button
                type="button"
                onClick={() => onChangeTextStyle?.(key, { italic: !currentStyle.italic })}
                className={`py-1.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1 transition ${
                  currentStyle.italic
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                }`}
                title="Italic"
              >
                <Italic size={13} />
              </button>
              <button
                type="button"
                onClick={() => onChangeTextStyle?.(key, { underline: !currentStyle.underline })}
                className={`py-1.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1 transition ${
                  currentStyle.underline
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                }`}
                title="Underline"
              >
                <Underline size={13} />
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeTextStyle?.(key, { strikethrough: !currentStyle.strikethrough })
                }
                className={`py-1.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1 transition ${
                  currentStyle.strikethrough
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                }`}
                title="Strikethrough"
              >
                <Strikethrough size={13} />
              </button>
            </div>
          </div>

          {/* Alignment */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Alignment
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'left', icon: AlignLeft, label: 'Left' },
                { id: 'center', icon: AlignCenter, label: 'Center' },
                { id: 'right', icon: AlignRight, label: 'Right' },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = currentStyle.align === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTextStyle?.(key, { align: opt.id })}
                    className={`py-1.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1 transition ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                    }`}
                  >
                    <Icon size={13} /> {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spacing & Line Height */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedInk">
                Letter Spacing
              </label>
              <select
                value={currentStyle.letterSpacing || 'default'}
                onChange={(e) => onChangeTextStyle?.(key, { letterSpacing: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm bg-white text-xs text-charcoal"
              >
                <option value="default">Original</option>
                <option value="tight">Tight</option>
                <option value="normal">Normal</option>
                <option value="wide">Wide</option>
                <option value="wider">Wider</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-mutedInk">
                Line Height
              </label>
              <select
                value={currentStyle.lineHeight || 'default'}
                onChange={(e) => onChangeTextStyle?.(key, { lineHeight: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm bg-white text-xs text-charcoal"
              >
                <option value="default">Original</option>
                <option value="tight">Tight</option>
                <option value="normal">Normal</option>
                <option value="relaxed">Relaxed</option>
                <option value="loose">Loose</option>
              </select>
            </div>
          </div>

          {/* Text Shadow */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Text Shadow
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'none', label: 'None' },
                { id: 'soft', label: 'Soft' },
                { id: 'glow', label: 'Glow' },
              ].map((opt) => {
                const active = (currentStyle.shadow || 'none') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTextStyle?.(key, { shadow: opt.id })}
                    className={`py-1.5 rounded-lg border text-xs font-medium transition ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Text Color
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {TEXT_COLOR_SWATCHES.map((sw) => {
                const active = (currentStyle.color || '') === sw.value;
                return (
                  <button
                    key={sw.label}
                    type="button"
                    onClick={() => onChangeTextStyle?.(key, { color: sw.value })}
                    title={sw.label}
                    className={`w-7 h-7 rounded-full border flex items-center justify-center transition ${
                      active ? 'ring-2 ring-roseAccent ring-offset-2 border-charcoal' : 'border-borderWarm'
                    }`}
                    style={{ backgroundColor: sw.value || '#F5F1EC' }}
                  >
                    {!sw.value && <span className="text-[9px] font-bold text-charcoal">A</span>}
                  </button>
                );
              })}
              <input
                type="color"
                aria-label="Custom text color"
                value={currentStyle.color || '#25221F'}
                onChange={(e) => onChangeTextStyle?.(key, { color: e.target.value })}
                className="w-7 h-7 rounded-full border border-borderWarm cursor-pointer overflow-hidden p-0 bg-transparent"
                title="Custom color"
              />
            </div>
          </div>

          {/* Highlight & Opacity */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                Highlight
              </label>
              <div className="flex items-center gap-1.5">
                {['', '#FDE68A', '#FBCFE8', '#DDD6FE', '#18151C'].map((bg) => (
                  <button
                    key={bg || 'none'}
                    type="button"
                    onClick={() => onChangeTextStyle?.(key, { highlight: bg })}
                    title={bg ? `Highlight ${bg}` : 'No highlight'}
                    className={`w-6 h-6 rounded-md border flex items-center justify-center text-[9px] font-bold ${
                      (currentStyle.highlight || '') === bg
                        ? 'ring-2 ring-roseAccent ring-offset-1 border-charcoal'
                        : 'border-borderWarm'
                    }`}
                    style={{ backgroundColor: bg || '#FFFFFF' }}
                  >
                    {!bg && '×'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                  Opacity
                </label>
                <span className="text-[11px] font-mono text-charcoal">
                  {Math.round((currentStyle.opacity ?? 1) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="1"
                step="0.05"
                value={currentStyle.opacity ?? 1}
                onChange={(e) => onChangeTextStyle?.(key, { opacity: Number(e.target.value) })}
                aria-label="Text opacity"
                className="w-full accent-roseAccent cursor-pointer"
              />
            </div>
          </div>

          {onResetTextStyle && (
            <button
              type="button"
              onClick={() => onResetTextStyle(key)}
              className="w-full py-2 rounded-xl border border-borderWarm text-xs font-medium text-mutedInk hover:text-charcoal hover:border-charcoal inline-flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw size={12} /> Reset Text Style
            </button>
          )}
        </div>
      );
    }

    // 2. IMAGE SELECTED
    if (selectedElement?.type === 'image') {
      const idx = selectedElement.index ?? 0;
      const photo = photos[idx] || null;
      const photoUrl = typeof photo === 'string' ? photo : photo?.url || '';
      const photoCaption = typeof photo === 'object' ? photo?.caption || '' : '';

      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-lavenderSoft text-lavenderAccent flex items-center justify-center">
                <ImageIcon size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">
                  {selectedElement.label || `Photo #${idx + 1}`}
                </p>
                <p className="text-[11px] text-mutedInk">
                  Slot ID: <span className="font-mono text-charcoal">photo_{idx + 1}</span> · {photos.filter((p) => p && (typeof p === 'string' ? p : p.url || p.src)).length} / {maxPhotos} used
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Done editing photo"
            >
              <X size={15} />
            </button>
          </div>

          {/* Thumbnail */}
          <div className="rounded-2xl overflow-hidden border border-borderWarm bg-surfaceLow h-44 flex items-center justify-center">
            {photoUrl ? (
              <CroppedPhoto
                src={photoUrl}
                crop={photo?.crop}
                alt={photoCaption || `Photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center space-y-1.5 px-4">
                <ImageIcon size={24} className="mx-auto text-mutedInk/60" />
                <p className="text-xs text-mutedInk">No photo in this slot yet</p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              // Always target this exact slot index so other photo placeholders are never overwritten
              if (onReplacePhoto) {
                onReplacePhoto(idx, file);
              } else if (onUploadSinglePhoto) {
                onUploadSinglePhoto([file]);
              }
              e.target.value = '';
            }}
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={uploadingPhoto}
              onClick={() => fileInputRef.current?.click()}
              className="col-span-2 py-2.5 px-4 rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {uploadingPhoto ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload size={14} /> {photoUrl ? 'Replace Image' : 'Upload Image'}
                </>
              )}
            </button>

            {photoUrl && (
              <>
                <button
                  type="button"
                  onClick={() => onCropPhoto?.(idx)}
                  className="py-2 px-3 rounded-xl border border-borderWarm bg-white text-xs font-medium text-charcoal hover:border-charcoal transition inline-flex items-center justify-center gap-1.5"
                >
                  <Crop size={13} /> Crop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeletePhoto?.(idx);
                    onClearSelection();
                  }}
                  className="py-2 px-3 rounded-xl border border-red-200 bg-red-50 text-xs font-medium text-red-700 hover:bg-red-100 transition inline-flex items-center justify-center gap-1.5"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectElement?.({ type: 'photos-manager', label: 'All Photos' })}
            className="w-full py-2 px-3 rounded-xl bg-surfaceLow border border-borderWarm text-xs font-semibold text-charcoal hover:border-charcoal transition inline-flex items-center justify-center gap-1.5"
          >
            <ImageIcon size={13} className="text-roseAccent" />
            Manage All Photos ({photos.filter((p) => p && (typeof p === 'string' ? p : p.url || p.src)).length}/{maxPhotos}) · Bulk Upload
          </button>

          {photoUrl && (
            <div className="space-y-4 pt-1 border-t border-borderWarm">
              {/* Frame Shape */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                  Frame Shape
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {PHOTO_SHAPE_PRESETS.map((preset) => {
                    const active = (photo?.crop?.shape || 'default') === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onUpdatePhotoCrop?.(idx, { shape: preset.id })}
                        className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition ${
                          active
                            ? 'bg-charcoal text-white border-charcoal'
                            : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Zoom & Rotate */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                  <span>Zoom</span>
                  <span className="font-mono text-charcoal">
                    {Number(photo?.crop?.zoom || 1).toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.05"
                  value={Number(photo?.crop?.zoom || 1)}
                  onChange={(e) => onUpdatePhotoCrop?.(idx, { zoom: Number(e.target.value) })}
                  className="w-full accent-roseAccent cursor-pointer"
                />
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePhotoCrop?.(idx, {
                        rotate: (((Number(photo?.crop?.rotate || 0) - 90) % 360) + 360) % 360,
                      })
                    }
                    className="py-1.5 rounded-lg border border-borderWarm bg-white text-[11px] font-medium text-charcoal hover:border-charcoal inline-flex items-center justify-center gap-1"
                  >
                    <RotateCcw size={12} /> -90°
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePhotoCrop?.(idx, {
                        rotate: (((Number(photo?.crop?.rotate || 0) + 90) % 360) + 360) % 360,
                      })
                    }
                    className="py-1.5 rounded-lg border border-borderWarm bg-white text-[11px] font-medium text-charcoal hover:border-charcoal inline-flex items-center justify-center gap-1"
                  >
                    <RotateCw size={12} /> +90°
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePhotoCrop?.(idx, { x: 50, y: 50, zoom: 1, rotate: 0, shape: 'default' })
                    }
                    className="py-1.5 rounded-lg border border-borderWarm bg-white text-[11px] font-medium text-mutedInk hover:text-charcoal hover:border-charcoal"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-charcoal">Photo Caption</label>
                <input
                  type="text"
                  value={photoCaption}
                  maxLength={140}
                  onChange={(e) => onUpdatePhotoCaption?.(idx, e.target.value)}
                  placeholder="Add a sweet caption or date..."
                  className="w-full px-3 py-2 rounded-xl border border-borderWarm bg-white text-xs text-charcoal focus:outline-none focus:border-charcoal"
                />
              </div>
            </div>
          )}
        </div>
      );
    }

    // 2b. BULK PHOTO MANAGER (Upload all 12+ scrapbook photos at once)
    if (selectedElement?.type === 'photos-manager') {
      const usedCount = photos.filter((p) => p && (typeof p === 'string' ? p : p.url || p.src)).length;
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-lavenderSoft text-lavenderAccent flex items-center justify-center">
                <ImageIcon size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">
                  All Photos ({usedCount} / {maxPhotos})
                </p>
                <p className="text-[11px] text-mutedInk">
                  Select multiple photos at once to fill your scrapbook
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Done managing photos"
            >
              <X size={15} />
            </button>
          </div>

          {onBulkUploadDirect && usedCount < maxPhotos && (
            <label className="w-full py-2.5 px-4 rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition inline-flex items-center justify-center gap-2 cursor-pointer">
              {uploadingPhoto ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload size={14} /> Quick Upload Multiple Photos (Skip Crop)
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                disabled={uploadingPhoto}
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  e.target.value = '';
                  if (files.length > 0) onBulkUploadDirect(files);
                }}
              />
            </label>
          )}

          <PhotoUploadManager
            photos={photos}
            maxPhotos={maxPhotos}
            templateSlug={template?.slug || ''}
            uploadingPhoto={uploadingPhoto}
            uploadQueue={uploadQueue}
            photoError={photoError}
            allowCaptions={true}
            onFilesSelected={onUploadSinglePhoto}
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

    // 3. SECTION SELECTED (Timeline, Open When, Promises, Music)
    if (selectedElement?.type === 'section') {
      const targetField = fields.find((f) => f.key === selectedElement.key);
      const sectionTemplate = targetField
        ? { ...template, editableFields: [targetField], customization_options: { ...(template?.customization_options || {}), fields: [targetField] } }
        : template;

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-stitchAccentSoft text-charcoal flex items-center justify-center">
                <Layers size={14} />
              </span>
              <p className="text-xs font-semibold text-charcoal">
                {selectedElement.label || targetField?.label || 'Edit Section'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Done editing section"
            >
              <X size={15} />
            </button>
          </div>

          <TemplateFieldEditor
            fields={targetField ? [targetField] : fields}
            content={templateContent}
            onChangeField={onChangeField}
            photos={photos}
            templateSlug={template?.slug || ''}
            maxPhotos={maxPhotos}
            uploadingPhoto={uploadingPhoto}
            onFilesSelected={onUploadSinglePhoto}
            onCropPhoto={onCropPhoto}
            onReplacePhoto={onReplacePhoto}
            onDeletePhoto={onDeletePhoto}
            onUpdatePhotoCaption={onUpdatePhotoCaption}
          />
        </div>
      );
    }

    // 3b. BACKGROUND SELECTED
    if (selectedElement?.type === 'background') {
      const bg = templateContent?._background || {};
      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-roseSoft text-roseAccent flex items-center justify-center">
                <Palette size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">Background Style</p>
                <p className="text-[11px] text-mutedInk">Optional overlay behind content</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Done editing background"
            >
              <X size={15} />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Solid Color
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {BG_COLOR_SWATCHES.map((sw) => {
                const active = !bg.gradient && !bg.imageUrl && (bg.color || '') === sw.value;
                return (
                  <button
                    key={sw.label}
                    type="button"
                    title={sw.label}
                    onClick={() =>
                      onUpdateBackground?.({ color: sw.value, gradient: '', imageUrl: '' })
                    }
                    className={`w-8 h-8 rounded-full border transition flex items-center justify-center ${
                      active ? 'ring-2 ring-roseAccent ring-offset-2 border-charcoal' : 'border-borderWarm'
                    }`}
                    style={{ backgroundColor: sw.value || '#FFFFFF' }}
                  >
                    {!sw.value && <span className="text-[9px] font-bold text-charcoal">Auto</span>}
                  </button>
                );
              })}
              <input
                type="color"
                aria-label="Custom background color"
                value={bg.color || '#FAF6F0'}
                onChange={(e) =>
                  onUpdateBackground?.({ color: e.target.value, gradient: '', imageUrl: '' })
                }
                className="w-8 h-8 rounded-full border border-borderWarm cursor-pointer overflow-hidden p-0 bg-transparent"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Gradient Presets
            </label>
            <div className="grid grid-cols-2 gap-2">
              {BG_GRADIENTS.map((gr) => {
                const active = bg.gradient === gr.value;
                return (
                  <button
                    key={gr.label}
                    type="button"
                    onClick={() =>
                      onUpdateBackground?.({ color: '', gradient: gr.value, imageUrl: '' })
                    }
                    className={`h-12 rounded-xl border text-[11px] font-semibold px-2.5 flex items-center justify-center transition ${
                      gr.label === 'Midnight Velvet' ? 'text-white' : 'text-charcoal'
                    } ${active ? 'ring-2 ring-roseAccent ring-offset-1 border-charcoal' : 'border-borderWarm'}`}
                    style={{ backgroundImage: gr.value }}
                  >
                    {gr.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Background Image (Optional)
            </label>
            {onUploadBackgroundImage && (
              <label className="w-full py-2.5 px-3 rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition inline-flex items-center justify-center gap-2 cursor-pointer">
                {uploadingPhoto ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={14} /> Upload Background Image
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={uploadingPhoto}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) onUploadBackgroundImage(file);
                  }}
                />
              </label>
            )}
            <input
              type="url"
              value={bg.imageUrl || ''}
              onChange={(e) =>
                onUpdateBackground?.({ color: '', gradient: '', imageUrl: e.target.value.trim() })
              }
              placeholder="Or paste image URL (https://...)"
              className="w-full px-3 py-2 rounded-xl border border-borderWarm bg-white text-xs text-charcoal"
            />
          </div>

          <button
            type="button"
            onClick={() => onUpdateBackground?.({ color: '', gradient: '', imageUrl: '' })}
            className="w-full py-2 rounded-xl border border-borderWarm text-xs font-medium text-mutedInk hover:text-charcoal hover:border-charcoal inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw size={12} /> Reset Background
          </button>
        </div>
      );
    }

    // 3c. DECORATIONS SELECTED
    if (selectedElement?.type === 'decorations') {
      const dec = templateContent?._decorations || {
        enabled: false,
        type: 'hearts',
        position: 'corners',
        opacity: 0.55,
      };
      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-stitchAccentSoft text-charcoal flex items-center justify-center">
                <Sparkles size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">Decorative Elements</p>
                <p className="text-[11px] text-mutedInk">Subtle accents around your gift</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Done editing decorations"
            >
              <X size={15} />
            </button>
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl border border-borderWarm bg-surfaceLow cursor-pointer">
            <span className="text-xs font-semibold text-charcoal">Show Decorations</span>
            <input
              type="checkbox"
              checked={Boolean(dec.enabled)}
              onChange={(e) => onUpdateDecorations?.({ ...dec, enabled: e.target.checked })}
              className="w-4 h-4 accent-roseAccent"
            />
          </label>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Motif Style
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {DECORATION_TYPES.map((dt) => {
                const active = (dec.type || 'hearts') === dt.id;
                return (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => onUpdateDecorations?.({ ...dec, enabled: true, type: dt.id })}
                    className={`py-2 px-2.5 rounded-lg border text-xs font-medium transition ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                    }`}
                  >
                    {dt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Placement
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'corners', label: 'Corners' },
                { id: 'top', label: 'Top' },
                { id: 'scatter', label: 'Scatter' },
              ].map((pos) => {
                const active = (dec.position || 'corners') === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => onUpdateDecorations?.({ ...dec, position: pos.id })}
                    className={`py-1.5 rounded-lg border text-xs font-medium transition ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              <span>Opacity</span>
              <span>{Math.round(Number(dec.opacity ?? 0.55) * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.15"
              max="1"
              step="0.05"
              value={Number(dec.opacity ?? 0.55)}
              onChange={(e) => onUpdateDecorations?.({ ...dec, opacity: Number(e.target.value) })}
              className="w-full accent-roseAccent cursor-pointer"
            />
          </div>
        </div>
      );
    }

    // 3D. ANIMATIONS PANEL
    if (selectedElement?.type === 'animations') {
      const anim = templateContent?._animations || {};
      const setAnim = (patch) => onUpdateAnimations?.({ ...anim, ...patch });
      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-roseSoft text-roseAccent flex items-center justify-center">
                <Sparkles size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">Animations</p>
                <p className="text-[11px] text-mutedInk">Respects reduced-motion automatically</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Close animations panel"
            >
              <X size={15} />
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Text Reveal
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'fade', label: 'Fade In' },
                { id: 'slide-up', label: 'Slide Up' },
                { id: 'zoom', label: 'Zoom In' },
                { id: 'typewriter', label: 'Typewriter' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAnim({ textPreset: opt.id })}
                  className={`py-2 rounded-lg border text-xs font-medium transition ${
                    (anim.textPreset || 'fade') === opt.id
                      ? 'bg-charcoal text-white border-charcoal'
                      : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Photo Reveal
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'fade', label: 'Fade' },
                { id: 'flip', label: 'Flip' },
                { id: 'zoom', label: 'Zoom' },
                { id: 'stagger', label: 'Staggered' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAnim({ photoPreset: opt.id })}
                  className={`py-2 rounded-lg border text-xs font-medium transition ${
                    (anim.photoPreset || 'fade') === opt.id
                      ? 'bg-charcoal text-white border-charcoal'
                      : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Duration ({Number(anim.duration ?? 0.7).toFixed(1)}s)
            </label>
            <input
              type="range"
              min="0.2"
              max="2.0"
              step="0.1"
              value={Number(anim.duration ?? 0.7)}
              onChange={(e) => setAnim({ duration: Number(e.target.value) })}
              className="w-full accent-roseAccent cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Delay ({Number(anim.delay ?? 0).toFixed(1)}s)
            </label>
            <input
              type="range"
              min="0"
              max="1.0"
              step="0.1"
              value={Number(anim.delay ?? 0)}
              onChange={(e) => setAnim({ delay: Number(e.target.value) })}
              className="w-full accent-roseAccent cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => onUpdateAnimations?.({})}
            className="w-full py-2 rounded-xl border border-borderWarm text-xs font-medium text-mutedInk hover:text-charcoal hover:border-charcoal transition inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw size={12} /> Reset to Original Animations
          </button>
        </div>
      );
    }

    // 3E. SECTIONS NAVIGATOR PANEL
    if (selectedElement?.type === 'sections') {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-lavenderSoft text-lavenderAccent flex items-center justify-center">
                <Layers size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">Sections</p>
                <p className="text-[11px] text-mutedInk">Jump straight to any chapter</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Close sections panel"
            >
              <X size={15} />
            </button>
          </div>

          {canvasSections.length === 0 ? (
            <p className="text-xs text-mutedInk leading-relaxed">
              Scroll the live template canvas directly to edit any section.
            </p>
          ) : (
            <div className="space-y-1.5">
              {canvasSections.map((sec, idx) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onJumpToSection?.(sec.id)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white border border-borderWarm hover:border-roseAccent hover:bg-rose-50/40 transition flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-canvas border border-borderWarm text-[10px] font-bold text-charcoal flex items-center justify-center shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-medium text-charcoal truncate">{sec.label}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-roseAccent shrink-0">Go →</span>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 3F. MUSIC PANEL
    if (selectedElement?.type === 'music') {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-borderWarm pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-roseSoft text-roseAccent flex items-center justify-center">
                <Music size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">Background Music</p>
                <p className="text-[11px] text-mutedInk">Recipients press play to listen</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-full hover:bg-surfaceLow text-mutedInk"
              aria-label="Close music panel"
            >
              <X size={15} />
            </button>
          </div>
          {onChangeMusicSelection ? (
            <MusicSelector
              value={musicSelection}
              onChange={onChangeMusicSelection}
              surpriseId={surpriseId}
            />
          ) : (
            <p className="text-xs text-mutedInk">
              Music customization is not enabled for this template.
            </p>
          )}
        </div>
      );
    }

    // 4. DEFAULT EMPTY STATE (Nothing Selected)
    const sectionFields = fields.filter((f) =>
      ['timeline', 'open-when-letters', 'reasons', 'list', 'music', 'photos'].includes(f.type)
    );
    const textFields = fields.filter(
      (f) => !['timeline', 'open-when-letters', 'reasons', 'list', 'music', 'photos'].includes(f.type)
    );

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-surfaceLow border border-borderWarm p-5 text-center space-y-2.5">
          <div className="w-10 h-10 mx-auto rounded-full bg-white border border-borderWarm flex items-center justify-center text-roseAccent">
            <Sparkles size={18} />
          </div>
          <h3 className="font-serif text-lg font-medium text-charcoal">
            Click Anything to Edit
          </h3>
          <p className="text-xs text-mutedInk leading-relaxed">
            Tap directly on any heading, letter, or photo inside the live preview — or pick a field below to customize it.
          </p>
        </div>

        {/* Text Fields Quick Picker */}
        {textFields.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Text & Details
            </p>
            <div className="flex flex-wrap gap-1.5">
              {textFields.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() =>
                    onSelectElement?.({
                      type: 'text',
                      key: f.key,
                      label: f.label,
                      multiline: f.type === 'textarea',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border border-borderWarm text-xs font-medium text-charcoal hover:border-charcoal transition"
                >
                  <Type size={11} className="text-roseAccent" />
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick Sections */}
        {sectionFields.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Quick Sections
            </p>
            <div className="flex flex-wrap gap-2">
              {sectionFields.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    if (f.type === 'photos') {
                      onSelectElement?.({ type: 'photos-manager', label: 'All Photos' });
                    } else {
                      onSelectElement?.({ type: 'section', key: f.key, label: f.label });
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-borderWarm text-xs font-medium text-charcoal hover:border-charcoal transition"
                >
                  {f.type === 'music' ? <Music size={12} /> : f.type === 'photos' ? <ImageIcon size={12} /> : <Layers size={12} />}
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Design Extras: Bulk Photos, Background & Decorations */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
            Photos &amp; Optional Styling
          </p>
          <button
            type="button"
            onClick={() => onSelectElement?.({ type: 'photos-manager', label: 'All Photos' })}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-lavenderSoft/70 border border-borderWarm text-xs font-semibold text-charcoal hover:border-charcoal transition"
          >
            <ImageIcon size={14} className="text-lavenderAccent" />
            Manage All Photos ({photos.filter((p) => p && (typeof p === 'string' ? p : p.url || p.src)).length}/{maxPhotos}) · Upload Multiple
          </button>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onSelectElement?.({ type: 'background', label: 'Background' })}
              className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-xl bg-white border border-borderWarm text-[11px] font-medium text-charcoal hover:border-charcoal transition"
            >
              <Palette size={12} className="text-roseAccent" /> BG
            </button>
            <button
              type="button"
              onClick={() => onSelectElement?.({ type: 'animations', label: 'Animations' })}
              className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-xl bg-white border border-borderWarm text-[11px] font-medium text-charcoal hover:border-charcoal transition"
            >
              <Sparkles size={12} className="text-roseAccent" /> Motion
            </button>
            <button
              type="button"
              onClick={() => onSelectElement?.({ type: 'decorations', label: 'Decorations' })}
              className="inline-flex items-center justify-center gap-1 px-2 py-2 rounded-xl bg-white border border-borderWarm text-[11px] font-medium text-charcoal hover:border-charcoal transition"
            >
              <Sparkles size={12} className="text-roseAccent" /> Extras
            </button>
          </div>
        </div>

        {/* Plan Switcher */}
        {plans.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-borderWarm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
              Selected Plan
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {plans.map((p) => {
                const isAllowed = availablePlans.includes(p.id);
                const active = selectedPlan === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!isAllowed}
                    onClick={() => onSelectPlan?.(p.id)}
                    className={`py-2 px-2 rounded-xl border text-xs font-semibold transition ${
                      !isAllowed
                        ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-70'
                        : active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                    }`}
                  >
                    <div>{p.name}</div>
                    <div className="text-[10px] opacity-80">
                      {isAllowed ? formatInr(p.price_paise) : 'Locked'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="w-full py-3 rounded-full bg-stitchAccent text-charcoal text-sm font-semibold shadow-sm hover:opacity-95 transition inline-flex items-center justify-center gap-2"
        >
          <Check size={16} /> Continue to Publish
        </button>

        {onResetTemplate && (
          <button
            type="button"
            onClick={onResetTemplate}
            className="w-full py-2 rounded-full border border-borderWarm text-xs font-medium text-mutedInk hover:text-red-700 hover:border-red-200 transition inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw size={12} /> Reset Template to Default
          </button>
        )}
      </div>
    );
  };

  if (isMobileSheet) {
    if (!selectedElement) return null;
    return (
      <div className="fixed inset-x-0 bottom-0 z-50 lg:hidden bg-white border-t border-borderWarm rounded-t-3xl shadow-2xl p-5 max-h-[65vh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-borderWarm mx-auto mb-3" />
        {renderPanelContent()}
      </div>
    );
  }

  return (
    <aside className="hidden lg:block w-[360px] shrink-0">
      <div className="sticky top-24 rounded-3xl bg-white border border-borderWarm shadow-sm p-6 max-h-[calc(100vh-7.5rem)] overflow-y-auto">
        {renderPanelContent()}
      </div>
    </aside>
  );
}
