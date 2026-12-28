import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, RotateCw, Check, Move, Crop } from 'lucide-react';
import {
  ASPECT_RATIO_PRESETS,
  PHOTO_SHAPE_PRESETS,
  normalizeCropData,
  parseAspectRatio,
} from '../../lib/templatePhotoSlots';
import CroppedPhoto from './CroppedPhoto';

const PhotoCropModal = ({
  isOpen,
  imageSrc,
  fileName = 'Photo',
  slotSpec = { index: 0, aspect: '4:3', ratio: 4 / 3, label: 'Memory Frame' },
  initialCrop = null,
  initialCaption = '',
  queueInfo = null, // e.g. { current: 1, total: 3 }
  onCancel,
  onSave,
}) => {
  const defaultAspect = slotSpec?.aspect || '4:3';
  const [crop, setCrop] = useState(() => normalizeCropData(initialCrop, defaultAspect));
  const [caption, setCaption] = useState(initialCaption || '');
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setCrop(normalizeCropData(initialCrop, slotSpec?.aspect || '4:3'));
    setCaption(initialCaption || '');
  }, [isOpen, imageSrc, initialCrop, initialCaption, slotSpec?.aspect]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen || !imageSrc) return null;

  const activeRatio = parseAspectRatio(crop.aspect || defaultAspect);

  const handlePointerDown = (e) => {
    e.preventDefault();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    setDragging(true);
    dragStartRef.current = {
      clientX,
      clientY,
      startX: crop.x,
      startY: crop.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging || !dragStartRef.current || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    const dx = clientX - dragStartRef.current.clientX;
    const dy = clientY - dragStartRef.current.clientY;

    // Invert drag direction so dragging the image right reveals the left side (natural pan)
    const sensitivity = 100 / Math.max(1, crop.zoom * 0.85);
    const nextX = Math.min(100, Math.max(0, dragStartRef.current.startX - (dx / rect.width) * sensitivity));
    const nextY = Math.min(100, Math.max(0, dragStartRef.current.startY - (dy / rect.height) * sensitivity));

    setCrop((prev) => ({
      ...prev,
      x: Math.round(nextX * 10) / 10,
      y: Math.round(nextY * 10) / 10,
    }));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleZoomChange = (nextZoom) => {
    const clamped = Math.min(3, Math.max(1, Math.round(nextZoom * 20) / 20));
    setCrop((prev) => ({ ...prev, zoom: clamped }));
  };

  const handleAspectSelect = (aspectId) => {
    setCrop((prev) => ({
      ...prev,
      aspect: aspectId,
      ratio: parseAspectRatio(aspectId),
    }));
  };

  const handleReset = () => {
    setCrop({
      x: 50,
      y: 50,
      zoom: 1,
      rotate: 0,
      shape: 'default',
      aspect: defaultAspect,
      ratio: parseAspectRatio(defaultAspect),
    });
  };

  const handleRotate = (delta) => {
    setCrop((prev) => ({
      ...prev,
      rotate: (((Number(prev.rotate || 0) + delta) % 360) + 360) % 360,
    }));
  };

  const handleShapeSelect = (shapeId) => {
    setCrop((prev) => ({
      ...prev,
      shape: shapeId,
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop and frame photo"
      className="fixed inset-0 z-[100] bg-charcoal/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="bg-white rounded-3xl border border-borderWarm shadow-2xl w-full max-w-3xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-borderWarm flex items-center justify-between gap-3 bg-canvas/70">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Crop size={16} className="text-roseAccent shrink-0" />
              <h3 className="font-serif text-lg font-semibold text-charcoal truncate">
                Frame Your Photo
              </h3>
              {queueInfo && queueInfo.total > 1 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-roseAccent text-[11px] font-semibold">
                  {queueInfo.current} of {queueInfo.total}
                </span>
              )}
            </div>
            <p className="text-xs text-mutedInk truncate mt-0.5">
              Slot {Number(slotSpec?.index || 0) + 1}: {slotSpec?.label || 'Memory Frame'} ({defaultAspect}) · {fileName}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel crop"
            className="p-2 rounded-xl hover:bg-white border border-transparent hover:border-borderWarm text-mutedInk hover:text-charcoal transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Interactive Crop Frame */}
          <div className="md:col-span-7 space-y-3">
            <div className="bg-charcoal/95 rounded-2xl p-4 flex items-center justify-center min-h-[260px] sm:min-h-[320px] relative overflow-hidden">
              <div
                ref={frameRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={(e) => {
                  e.preventDefault();
                  const delta = e.deltaY < 0 ? 0.1 : -0.1;
                  handleZoomChange(crop.zoom + delta);
                }}
                style={{
                  aspectRatio: `${activeRatio}`,
                  width: activeRatio >= 1 ? '100%' : 'auto',
                  height: activeRatio < 1 ? '280px' : 'auto',
                  maxWidth: '100%',
                  maxHeight: '300px',
                }}
                className={`relative overflow-hidden rounded-xl border-2 border-white/90 shadow-lg select-none touch-none ${
                  dragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <CroppedPhoto
                  src={imageSrc}
                  alt="Crop preview"
                  crop={crop}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
                {/* Rule-of-thirds overlay */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <div key={idx} className="border border-white/20" />
                  ))}
                </div>
              </div>
              <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-black/60 text-white text-[10px] font-medium flex items-center gap-1 whitespace-nowrap">
                <Move size={11} /> Drag to pan · Scroll to zoom
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-3 bg-canvas rounded-xl px-3.5 py-2.5 border border-borderWarm">
              <button
                type="button"
                onClick={() => handleZoomChange(crop.zoom - 0.15)}
                aria-label="Zoom out"
                className="p-1.5 rounded-lg bg-white border border-borderWarm hover:border-charcoal text-charcoal disabled:opacity-40"
                disabled={crop.zoom <= 1}
              >
                <ZoomOut size={14} />
              </button>
              <input
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={crop.zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                aria-label="Zoom level"
                className="flex-1 accent-roseAccent cursor-pointer"
              />
              <button
                type="button"
                onClick={() => handleZoomChange(crop.zoom + 0.15)}
                aria-label="Zoom in"
                className="p-1.5 rounded-lg bg-white border border-borderWarm hover:border-charcoal text-charcoal disabled:opacity-40"
                disabled={crop.zoom >= 3}
              >
                <ZoomIn size={14} />
              </button>
              <span className="text-xs font-semibold text-charcoal w-11 text-right">
                {crop.zoom.toFixed(1)}x
              </span>
              <button
                type="button"
                onClick={handleReset}
                title="Reset crop"
                className="p-1.5 rounded-lg hover:bg-white text-mutedInk hover:text-charcoal"
              >
                <RotateCcw size={14} />
              </button>
            </div>
            {/* Rotate & Quick Reset Controls */}
            <div className="flex items-center justify-between gap-2 bg-canvas rounded-xl px-3.5 py-2 border border-borderWarm">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleRotate(-90)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-borderWarm hover:border-charcoal text-[11px] font-semibold text-charcoal"
                  title="Rotate left 90°"
                >
                  <RotateCcw size={13} /> Rotate Left
                </button>
                <button
                  type="button"
                  onClick={() => handleRotate(90)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-borderWarm hover:border-charcoal text-[11px] font-semibold text-charcoal"
                  title="Rotate right 90°"
                >
                  <RotateCw size={13} /> Rotate Right
                </button>
              </div>
              <span className="text-[11px] font-mono text-mutedInk">
                {crop.rotate || 0}°
              </span>
            </div>
          </div>

          {/* Right Panel: Aspect Ratio, Shape, Final Cropped Preview & Caption */}
          <div className="md:col-span-5 space-y-4">
            {/* Aspect Ratio Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                  Frame Aspect Ratio
                </label>
                <span className="text-[11px] font-semibold text-roseAccent">
                  Template: {defaultAspect}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ASPECT_RATIO_PRESETS.filter((p) => p.id !== '16:10').map((preset) => {
                  const isTemplateDefault = preset.id === defaultAspect;
                  const isSelected = crop.aspect === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleAspectSelect(preset.id)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                        isSelected
                          ? 'bg-charcoal text-white border-charcoal'
                          : isTemplateDefault
                          ? 'bg-rose-50/70 text-roseAccent border-rose-200 hover:border-roseAccent'
                          : 'bg-white text-charcoal border-borderWarm hover:border-charcoal'
                      }`}
                    >
                      {preset.id}
                      {isTemplateDefault ? ' ★' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shape / Mask Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                Frame Shape
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {PHOTO_SHAPE_PRESETS.map((preset) => {
                  const isSelected = (crop.shape || 'default') === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleShapeSelect(preset.id)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                        isSelected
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

            {/* Final Cropped Preview */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                Final Template Preview
              </label>
              <div className="p-3 rounded-2xl bg-canvas border border-borderWarm flex flex-col items-center">
                <div
                  style={{
                    aspectRatio: `${activeRatio}`,
                    width: activeRatio >= 1 ? '140px' : 'auto',
                    height: activeRatio < 1 ? '140px' : 'auto',
                  }}
                  className="overflow-hidden rounded-xl border border-stone-200 shadow-sm bg-white"
                >
                  <CroppedPhoto
                    src={imageSrc}
                    alt="Final cropped preview"
                    crop={crop}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[11px] text-mutedInk mt-2 text-center">
                  Exact visible area in your published surprise
                </p>
              </div>
            </div>

            {/* Optional Caption */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                  Photo Caption (Optional)
                </label>
                <span className="text-[10px] text-mutedInk tabular-nums">
                  {caption.length}/120
                </span>
              </div>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={120}
                placeholder="Write a sweet memory caption..."
                className="w-full px-3 py-2 rounded-xl border border-borderWarm text-xs focus:outline-none focus:border-charcoal"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-borderWarm bg-canvas/50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-borderWarm bg-white text-xs font-semibold text-charcoal hover:bg-canvas transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave?.(crop, caption)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition"
          >
            <Check size={14} />
            {queueInfo && queueInfo.current < queueInfo.total ? 'Save & Next Photo' : 'Apply & Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PhotoCropModal;
