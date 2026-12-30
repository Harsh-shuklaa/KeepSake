import React, { useState, useRef } from 'react';
import {
  Download,
  FileText,
  Image as ImageIcon,
  Images,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { API_BASE } from '../../lib/apiClient';
import { extractKeepsakeData, loadImageAsDataUrl } from '../../lib/keepsakeContent';
import { generateKeepsakePdf } from '../../lib/keepsakePdf';

const KeepsakeCardMarkup = React.forwardRef(({ data, loadedPhotos }, ref) => {
  const { palette, styleKey } = data;
  const isMoodboard = styleKey === 'birthday-moodboard';
  const isScrapbook = styleKey === 'love-scrapbook';

  return (
    <div
      ref={ref}
      style={{
        width: '1080px',
        backgroundColor: palette.bg,
        color: palette.text,
        padding: '64px',
        fontFamily: 'Georgia, "Times New Roman", serif',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      {/* Decorative Frame */}
      <div
        style={{
          border: isScrapbook ? `3px dashed ${palette.border}` : `2px solid ${palette.border}`,
          borderRadius: isMoodboard ? '28px' : '16px',
          padding: '56px',
          backgroundColor: palette.surface,
          boxSizing: 'border-box',
        }}
      >
        {/* Eyebrow */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '8px 22px',
              borderRadius: '999px',
              backgroundColor: palette.accentSoft,
              color: palette.accent,
              fontFamily: 'Arial, sans-serif',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
            }}
          >
            {data.occasion} Keepsake
          </span>
        </div>

        {/* Title */}
        <h1
          style={{
            fontSize: '56px',
            lineHeight: 1.15,
            textAlign: 'center',
            margin: '0 0 18px',
            color: palette.text,
            fontWeight: 700,
            wordBreak: 'break-word',
          }}
        >
          {data.title}
        </h1>

        {data.subtitle && (
          <p
            style={{
              fontSize: '22px',
              fontStyle: 'italic',
              textAlign: 'center',
              color: palette.muted,
              margin: '0 0 28px',
            }}
          >
            {data.subtitle}
          </p>
        )}

        {/* From / To */}
        <div
          style={{
            textAlign: 'center',
            padding: '18px 24px',
            borderTop: `1px solid ${palette.border}`,
            borderBottom: `1px solid ${palette.border}`,
            marginBottom: '40px',
            fontFamily: 'Arial, sans-serif',
            fontSize: '16px',
            color: palette.muted,
            letterSpacing: '0.06em',
          }}
        >
          FOR <strong style={{ color: palette.text }}>{data.receiverName}</strong>
          {'  ·  '}
          FROM <strong style={{ color: palette.text }}>{data.senderName}</strong>
          {data.occasionDate ? `  ·  ${data.occasionDate}` : ''}
        </div>

        {/* Photos */}
        {loadedPhotos.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                loadedPhotos.length === 1 ? '1fr' : isMoodboard || isScrapbook ? '1fr 1fr' : '1fr 1fr',
              gap: '24px',
              marginBottom: '40px',
            }}
          >
            {loadedPhotos.slice(0, 6).map((photo, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: isScrapbook ? '16px 16px 28px' : '12px',
                  border: `1px solid ${palette.border}`,
                  borderRadius: isMoodboard ? '16px' : '6px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
                  transform: isScrapbook ? `rotate(${idx % 2 === 0 ? '-1.2' : '1.2'}deg)` : 'none',
                }}
              >
                <img
                  src={photo.dataUrl}
                  alt={photo.caption || `Memory ${idx + 1}`}
                  style={{
                    width: '100%',
                    height: loadedPhotos.length === 1 ? '480px' : '300px',
                    objectFit: 'cover',
                    borderRadius: isMoodboard ? '10px' : '2px',
                    display: 'block',
                  }}
                />
                {photo.caption && (
                  <p
                    style={{
                      margin: '12px 0 0',
                      textAlign: 'center',
                      fontSize: '16px',
                      fontStyle: 'italic',
                      color: palette.muted,
                    }}
                  >
                    {photo.caption}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Full Main Message (no silent cutoff) */}
        {data.mainMessage && (
          <div
            style={{
              padding: '32px 36px',
              backgroundColor: palette.bg,
              borderRadius: '16px',
              border: `1px solid ${palette.border}`,
              marginBottom: '36px',
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: '21px',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                color: palette.text,
              }}
            >
              {data.mainMessage}
            </p>
          </div>
        )}

        {/* Timeline highlights */}
        {data.timeline.length > 0 && (
          <div style={{ marginBottom: '36px' }}>
            <h2
              style={{
                fontSize: '24px',
                color: palette.accent,
                margin: '0 0 16px',
                textAlign: 'center',
              }}
            >
              Key Moments
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.timeline.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'baseline',
                    padding: '12px 18px',
                    borderRadius: '12px',
                    backgroundColor: palette.bg,
                    border: `1px solid ${palette.border}`,
                    fontSize: '18px',
                  }}
                >
                  <span style={{ color: palette.accent, fontWeight: 700, fontFamily: 'Arial, sans-serif', fontSize: '14px', minWidth: '110px' }}>
                    {item.date || `Chapter ${idx + 1}`}
                  </span>
                  <span style={{ color: palette.text }}>
                    {[item.title, item.text].filter(Boolean).join(' — ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Closing */}
        <div style={{ textAlign: 'center', marginTop: '36px' }}>
          {data.finalMessage && (
            <p style={{ fontSize: '20px', fontStyle: 'italic', color: palette.text, margin: '0 0 14px' }}>
              {data.finalMessage}
            </p>
          )}
          <p
            style={{
              fontFamily: 'Arial, sans-serif',
              fontSize: '14px',
              color: palette.muted,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              margin: 0,
            }}
          >
            {data.styleLabel} · Crafted with love by {data.senderName}
          </p>
        </div>
      </div>
    </div>
  );
});

KeepsakeCardMarkup.displayName = 'KeepsakeCardMarkup';

const KeepsakeDownloadBar = ({ surprise, theme = null, unlockToken = '' }) => {
  const palette = theme || {
    bg: '#FAF5F6',
    surface: '#FFFFFF',
    text: '#1C1917',
    muted: '#78716C',
    accent: '#C85A72',
    border: '#EAD8DC',
  };

  const data = extractKeepsakeData(surprise, palette);
  const offscreenRef = useRef(null);

  const [pdfLoading, setPdfLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [loadedCardPhotos, setLoadedCardPhotos] = useState([]);
  const [showPhotoDownloads, setShowPhotoDownloads] = useState(false);
  const [photoBusyIdx, setPhotoBusyIdx] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedAction, setLastFailedAction] = useState(null);

  const handleDownloadPdf = async () => {
    setErrorMsg('');
    setStatusMsg('');
    setLastFailedAction(null);
    setPdfLoading(true);
    try {
      const result = await generateKeepsakePdf(surprise, { activeTheme: palette, unlockToken });
      if (result.missingImagesCount > 0) {
        setStatusMsg(
          `Saved ${result.fileName} (${result.totalPages} pages). Note: ${result.missingImagesCount} photo(s) couldn't be loaded and were skipped.`
        );
      } else {
        setStatusMsg(`Saved ${result.fileName} (${result.totalPages} pages)!`);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'PDF generation failed. Please check your connection and try again.');
      setLastFailedAction('pdf');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDownloadImage = async () => {
    setErrorMsg('');
    setStatusMsg('');
    setLastFailedAction(null);
    setImgLoading(true);
    try {
      const resolved = [];
      let skipped = 0;
      for (const p of data.photos.slice(0, 6)) {
        const dataUrl = await loadImageAsDataUrl(p.src, {
          slug: data.slug,
          index: p.index,
          unlockToken,
        });
        if (dataUrl) resolved.push({ ...p, dataUrl });
        else skipped += 1;
      }
      setLoadedCardPhotos(resolved);

      // Wait two animation frames for the offscreen card to paint with embedded images
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      if (!offscreenRef.current) {
        throw new Error('Image export is not supported in this browser.');
      }

      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(offscreenRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: data.palette.bg,
        logging: false,
      });

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1));
      if (!blob) throw new Error('Could not generate the keepsake image.');

      const safeSlug = String(data.slug || data.receiverName || 'memory')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40);
      const fileName = `${safeSlug || 'memory'}-keepsake.png`;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setStatusMsg(
        skipped > 0
          ? `Downloaded ${fileName}. ${skipped} photo(s) couldn't be loaded.`
          : `Downloaded high-resolution ${fileName}!`
      );
    } catch (err) {
      setErrorMsg(err?.message || 'Image export failed. Please try again.');
      setLastFailedAction('image');
    } finally {
      setImgLoading(false);
    }
  };

  const handleDownloadOriginalPhoto = async (photo) => {
    setErrorMsg('');
    setStatusMsg('');
    setPhotoBusyIdx(photo.index);
    try {
      const headers = unlockToken ? { 'x-unlock-token': unlockToken } : {};
      const res = await fetch(
        `${API_BASE}/api/public/surprises/${encodeURIComponent(data.slug)}/photos/${photo.index}/download`,
        { headers }
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'This photo could not be downloaded.');
      }
      const blob = await res.blob();
      const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : blob.type === 'image/gif' ? 'gif' : 'jpg';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `memory-${photo.index + 1}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusMsg(`Downloaded memory-${photo.index + 1}.${ext}`);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not download this photo. It may have been removed.');
    } finally {
      setPhotoBusyIdx(null);
    }
  };

  return (
    <section
      aria-label="Save this memory"
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-16"
    >
      <div
        className="rounded-3xl p-6 sm:p-8 border shadow-sm space-y-5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.text }}
      >
        <div className="text-center space-y-1.5">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider"
            style={{ backgroundColor: `${palette.accent}16`, color: palette.accent }}
          >
            <Download size={12} /> Save This Memory
          </div>
          <h2 className="font-serif text-2xl font-semibold">Download Keepsake</h2>
          <p className="text-xs sm:text-sm opacity-75">
            Keep a permanent copy styled as {data.styleLabel}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={pdfLoading || imgLoading}
            className="py-3.5 px-4 rounded-2xl text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition hover:opacity-95 disabled:opacity-50"
            style={{ backgroundColor: palette.accent }}
          >
            {pdfLoading ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
            {pdfLoading ? 'Creating PDF...' : 'Download PDF'}
          </button>

          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={pdfLoading || imgLoading}
            className="py-3.5 px-4 rounded-2xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition hover:opacity-80 disabled:opacity-50"
            style={{ borderColor: palette.accent, color: palette.accent }}
          >
            {imgLoading ? <Loader2 size={16} className="animate-spin" /> : <ImageIcon size={16} />}
            {imgLoading ? 'Rendering...' : 'Download Image'}
          </button>

          <button
            type="button"
            onClick={() => setShowPhotoDownloads((prev) => !prev)}
            disabled={data.photos.length === 0}
            className="py-3.5 px-4 rounded-2xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition hover:opacity-80 disabled:opacity-40"
            style={{ borderColor: palette.border }}
          >
            <Images size={16} />
            {data.photos.length > 0 ? `Photos (${data.photos.length})` : 'No Photos'}
          </button>
        </div>

        {showPhotoDownloads && data.photos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t" style={{ borderColor: palette.border }}>
            {data.photos.map((photo) => (
              <div
                key={photo.index}
                className="rounded-xl overflow-hidden border flex flex-col"
                style={{ borderColor: palette.border }}
              >
                <img
                  src={photo.src}
                  alt={photo.caption || `Memory ${photo.index + 1}`}
                  className="w-full h-28 object-cover"
                  onError={(e) => {
                    e.currentTarget.style.opacity = '0.25';
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleDownloadOriginalPhoto(photo)}
                  disabled={photoBusyIdx === photo.index}
                  className="py-2 px-2 text-[11px] font-semibold inline-flex items-center justify-center gap-1 hover:opacity-80 disabled:opacity-50"
                  style={{ color: palette.accent }}
                >
                  {photoBusyIdx === photo.index ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Download size={12} />
                  )}
                  Save #{photo.index + 1}
                </button>
              </div>
            ))}
          </div>
        )}

        {statusMsg && (
          <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{statusMsg}</span>
          </p>
        )}

        {errorMsg && (
          <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
            <span className="flex items-start gap-2">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              {errorMsg}
            </span>
            {lastFailedAction && (
              <button
                type="button"
                onClick={lastFailedAction === 'pdf' ? handleDownloadPdf : handleDownloadImage}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-300 font-semibold hover:bg-rose-100"
              >
                <RefreshCw size={11} /> Retry
              </button>
            )}
          </div>
        )}
      </div>

      {/* Offscreen High-Resolution Keepsake Card for html2canvas */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        <KeepsakeCardMarkup ref={offscreenRef} data={data} loadedPhotos={loadedCardPhotos} />
      </div>
    </section>
  );
};

export default KeepsakeDownloadBar;
