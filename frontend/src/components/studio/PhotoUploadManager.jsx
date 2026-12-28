import React, { useState } from 'react';
import {
  Upload,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Trash2,
  Crop,
  CheckCircle2,
  X,
} from 'lucide-react';
import { ALLOWED_IMAGE_ACCEPT } from '../../lib/imageOptimizer';
import { getSlotSpecForTemplate } from '../../lib/templatePhotoSlots';
import CroppedPhoto from './CroppedPhoto';

const PhotoUploadManager = ({
  photos = [],
  maxPhotos = 12,
  templateSlug = '',
  uploadingPhoto = false,
  uploadQueue = [], // [{ id, fileName, status: 'optimizing'|'uploading'|'done'|'error', progress: number, error?: string }]
  photoError = '',
  allowCaptions = true,
  onFilesSelected,
  onRetryItem,
  onDismissQueueItem,
  onRetryAll,
  onCropPhoto,
  onReplacePhoto,
  onMovePhoto,
  onDeletePhoto,
  onUpdateCaption,
  onReorderPhotos,
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [draggedIdx, setDraggedIdx] = useState(null);

  const isAtLimit = photos.length >= maxPhotos;
  const allowMultiple = maxPhotos > 1;

  const handleDropFiles = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    if (uploadingPhoto || isAtLimit) return;
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length > 0) {
      onFilesSelected?.(allowMultiple ? files : [files[0]]);
    }
  };

  return (
    <div className="space-y-3">
      {/* Drag-and-Drop / Click Upload Zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploadingPhoto && !isAtLimit) setIsDraggingOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
        }}
        onDrop={handleDropFiles}
        className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 border-dashed transition text-center ${
          uploadingPhoto
            ? 'border-roseAccent/50 bg-rose-50/30 cursor-wait'
            : isAtLimit
            ? 'border-borderWarm bg-stone-50 opacity-60 cursor-not-allowed'
            : isDraggingOver
            ? 'border-roseAccent bg-rose-50/50 scale-[1.01] cursor-pointer'
            : 'border-borderWarm hover:border-charcoal cursor-pointer bg-canvas'
        }`}
      >
        {uploadingPhoto ? (
          <Loader2 size={22} className="text-roseAccent mb-1.5 animate-spin" />
        ) : (
          <Upload size={22} className="text-roseAccent mb-1.5" />
        )}
        <span className="text-xs font-semibold text-charcoal">
          {uploadingPhoto
            ? 'Optimizing & Uploading Photos...'
            : isAtLimit
            ? `Photo limit reached (${photos.length}/${maxPhotos})`
            : isDraggingOver
            ? 'Drop photos here to frame & upload'
            : allowMultiple
            ? 'Drag & drop photos here, or click to browse'
            : 'Drag & drop a photo here, or click to browse'}
        </span>
        <span className="text-[11px] text-mutedInk mt-1">
          JPG, PNG, or WebP · Auto-compressed under 5MB · Interactive crop before upload
        </span>
        <input
          type="file"
          accept={ALLOWED_IMAGE_ACCEPT}
          multiple={allowMultiple}
          disabled={uploadingPhoto || isAtLimit}
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = '';
            if (files.length > 0) {
              onFilesSelected?.(allowMultiple ? files : [files[0]]);
            }
          }}
          className="hidden"
        />
      </label>

      {/* General Error Banner */}
      {photoError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-2"
        >
          <span className="flex items-start gap-1.5">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{photoError}</span>
          </span>
          {onRetryAll && (
            <button
              type="button"
              onClick={onRetryAll}
              disabled={uploadingPhoto}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 text-[11px] font-semibold hover:bg-rose-100 shrink-0 disabled:opacity-50"
            >
              <RefreshCw size={11} /> Retry
            </button>
          )}
        </div>
      )}

      {/* Individual Upload Queue Status & Progress */}
      {uploadQueue.length > 0 && (
        <div className="space-y-2">
          {uploadQueue.map((item) => (
            <div
              key={item.id}
              className={`p-2.5 rounded-xl border text-xs ${
                item.status === 'error'
                  ? 'bg-rose-50/70 border-rose-200'
                  : 'bg-canvas/70 border-borderWarm'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-charcoal truncate">{item.fileName}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.status === 'optimizing' && (
                    <span className="text-[11px] text-mutedInk">Optimizing...</span>
                  )}
                  {item.status === 'uploading' && (
                    <span className="text-[11px] font-semibold text-roseAccent">
                      {item.progress || 0}%
                    </span>
                  )}
                  {item.status === 'done' && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                      <CheckCircle2 size={12} /> Uploaded
                    </span>
                  )}
                  {item.status === 'error' && (
                    <>
                      {onRetryItem && (
                        <button
                          type="button"
                          onClick={() => onRetryItem(item.id)}
                          disabled={uploadingPhoto}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-rose-200 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <RefreshCw size={11} /> Retry
                        </button>
                      )}
                      {onDismissQueueItem && (
                        <button
                          type="button"
                          onClick={() => onDismissQueueItem(item.id)}
                          aria-label="Dismiss error"
                          className="p-1 text-rose-500 hover:text-rose-700"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
              {(item.status === 'optimizing' || item.status === 'uploading') && (
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full bg-roseAccent transition-all duration-200"
                    style={{ width: `${item.status === 'optimizing' ? 20 : Math.max(10, item.progress || 0)}%` }}
                  />
                </div>
              )}
              {item.status === 'error' && item.error && (
                <p className="mt-1 text-[11px] text-rose-700">{item.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Photos List */}
      {photos.length > 0 && (
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {photos.map((photo, idx) => {
            if (!photo || (!photo.url && !photo.src)) return null;
            const slotSpec = getSlotSpecForTemplate(templateSlug, idx);
            const activeAspect = photo.crop?.aspect || slotSpec.aspect;
            return (
              <div
                key={photo.id || idx}
                draggable={Boolean(onReorderPhotos)}
                onDragStart={() => setDraggedIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedIdx === null || draggedIdx === idx) return;
                  onReorderPhotos?.(draggedIdx, idx);
                  setDraggedIdx(null);
                }}
                className={`flex items-center gap-3 p-2.5 rounded-xl border bg-white transition ${
                  onReorderPhotos ? 'cursor-grab active:cursor-grabbing' : ''
                } ${draggedIdx === idx ? 'border-roseAccent opacity-60' : 'border-borderWarm'}`}
              >
                <div
                  className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200 relative cursor-pointer"
                  onClick={() => onCropPhoto?.(idx)}
                  title="Click to adjust crop"
                >
                  <CroppedPhoto
                    src={photo.url || photo.src}
                    alt={photo.caption || `Photo ${idx + 1}`}
                    crop={photo.crop}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-mutedInk">
                    <span className="px-1.5 py-0.5 rounded bg-canvas border border-borderWarm text-charcoal">
                      Slot {idx + 1} · {activeAspect}
                    </span>
                    <span className="truncate">{slotSpec.label}</span>
                  </div>
                  {allowCaptions && (
                    <input
                      value={photo.caption || ''}
                      onChange={(e) => onUpdateCaption?.(idx, e.target.value)}
                      placeholder="Optional caption..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-borderWarm text-xs outline-none focus:border-charcoal"
                    />
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {onCropPhoto && (
                    <button
                      type="button"
                      onClick={() => onCropPhoto(idx)}
                      title="Crop & adjust frame"
                      aria-label="Crop and adjust frame"
                      className="p-1.5 rounded-lg border border-borderWarm text-charcoal hover:bg-canvas"
                    >
                      <Crop size={13} />
                    </button>
                  )}
                  {onMovePhoto && (
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMovePhoto(idx, -1)}
                        aria-label="Move photo up"
                        className="p-1.5 rounded-md border border-borderWarm/70 hover:bg-canvas text-mutedInk hover:text-charcoal disabled:opacity-30"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === photos.length - 1}
                        onClick={() => onMovePhoto(idx, 1)}
                        aria-label="Move photo down"
                        className="p-1.5 rounded-md border border-borderWarm/70 hover:bg-canvas text-mutedInk hover:text-charcoal disabled:opacity-30"
                      >
                        <ArrowDown size={12} />
                      </button>
                    </div>
                  )}
                  {onReplacePhoto && (
                    <label
                      className="p-1.5 rounded-lg border border-borderWarm text-mutedInk hover:text-charcoal cursor-pointer"
                      title="Replace photo"
                      aria-label="Replace photo"
                    >
                      <RefreshCw size={13} />
                      <input
                        type="file"
                        accept={ALLOWED_IMAGE_ACCEPT}
                        disabled={uploadingPhoto}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onReplacePhoto(idx, file);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeletePhoto?.(idx)}
                    aria-label="Remove photo"
                    className="p-1.5 rounded-lg border border-borderWarm text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PhotoUploadManager;
