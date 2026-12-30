import {
  extractKeepsakeData,
  getImageDimensions,
  getImageFormatFromDataUrl,
  loadImageAsDataUrl,
} from './keepsakeContent';

const hexToRgb = (hex, fallback = [28, 25, 23]) => {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return fallback;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return fallback;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const fitContain = (srcW, srcH, boxW, boxH) => {
  const ratio = Math.min(boxW / Math.max(1, srcW), boxH / Math.max(1, srcH));
  return {
    w: srcW * ratio,
    h: srcH * ratio,
  };
};

/**
 * Generates a template-specific keepsake PDF using jsPDF.
 * Returns { fileName, missingImagesCount }.
 */
export async function generateKeepsakePdf(surprise, { activeTheme = null, unlockToken = '' } = {}) {
  const { jsPDF } = await import('jspdf');
  const data = extractKeepsakeData(surprise, activeTheme);
  const { palette, styleKey } = data;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageW - margin * 2;

  const bgRgb = hexToRgb(palette.bg, [250, 245, 246]);
  const surfaceRgb = hexToRgb(palette.surface, [255, 255, 255]);
  const textRgb = hexToRgb(palette.text, [28, 25, 23]);
  const mutedRgb = hexToRgb(palette.muted, [120, 113, 108]);
  const accentRgb = hexToRgb(palette.accent, [200, 90, 114]);
  const accentSoftRgb = hexToRgb(palette.accentSoft, [248, 227, 232]);
  const borderRgb = hexToRgb(palette.border, [234, 216, 220]);

  const paintPageBackground = () => {
    doc.setFillColor(...bgRgb);
    doc.rect(0, 0, pageW, pageH, 'F');

    if (styleKey === 'birthday-moodboard') {
      // Decorative corner collage shapes
      doc.setFillColor(...accentSoftRgb);
      doc.circle(pageW - 14, 14, 22, 'F');
      doc.circle(12, pageH - 12, 18, 'F');
      doc.setDrawColor(...accentRgb);
      doc.setLineWidth(0.4);
      doc.rect(8, 8, pageW - 16, pageH - 16);
    } else if (styleKey === 'love-scrapbook') {
      // Scrapbook dotted border frame
      doc.setDrawColor(...borderRgb);
      doc.setLineWidth(0.6);
      doc.roundedRect(9, 9, pageW - 18, pageH - 18, 4, 4);
      doc.setDrawColor(...accentRgb);
      doc.setLineWidth(0.2);
      doc.roundedRect(11, 11, pageW - 22, pageH - 22, 3, 3);
    } else {
      // Editorial romantic thin frame
      doc.setDrawColor(...borderRgb);
      doc.setLineWidth(0.4);
      doc.rect(10, 10, pageW - 20, pageH - 20);
    }
  };

  let y = 26;
  const ensureSpace = (neededMm) => {
    if (y + neededMm > pageH - 20) {
      doc.addPage();
      paintPageBackground();
      y = 24;
    }
  };

  const drawFooter = (pageNum, totalPages) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...mutedRgb);
    const footerLeft = `${data.styleLabel} · Crafted with love by ${data.senderName}`;
    doc.text(footerLeft, margin, pageH - 12);
    doc.text(`${pageNum} / ${totalPages}`, pageW - margin, pageH - 12, { align: 'right' });
  };

  // Load images safely (never crash on missing or blocked images)
  let missingImagesCount = 0;
  const loadedPhotos = [];
  for (let i = 0; i < data.photos.length; i += 1) {
    const p = data.photos[i];
    const dataUrl = await loadImageAsDataUrl(p.src, {
      slug: data.slug,
      index: p.index,
      unlockToken,
    });
    if (!dataUrl) {
      missingImagesCount += 1;
      continue;
    }
    const dims = await getImageDimensions(dataUrl);
    loadedPhotos.push({ ...p, dataUrl, dims, format: getImageFormatFromDataUrl(dataUrl) });
  }

  // Page 1: Cover / Hero
  paintPageBackground();

  // Occasion eyebrow pill
  doc.setFillColor(...accentSoftRgb);
  const occText = `${data.occasion.toUpperCase()} KEEPSAKE`;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  const pillW = Math.min(contentW, doc.getTextWidth(occText) + 16);
  doc.roundedRect((pageW - pillW) / 2, y, pillW, 7.5, 3.5, 3.5, 'F');
  doc.setTextColor(...accentRgb);
  doc.text(occText, pageW / 2, y + 5, { align: 'center' });
  y += 18;

  // Main Title
  doc.setFont('times', 'bold');
  doc.setFontSize(styleKey === 'our-love-story' ? 30 : 26);
  doc.setTextColor(...textRgb);
  const titleLines = doc.splitTextToSize(data.title, contentW - 10);
  doc.text(titleLines, pageW / 2, y, { align: 'center' });
  y += titleLines.length * 11 + 4;

  // Subtitle
  if (data.subtitle) {
    doc.setFont('times', 'italic');
    doc.setFontSize(12.5);
    doc.setTextColor(...mutedRgb);
    const subLines = doc.splitTextToSize(data.subtitle, contentW - 18);
    doc.text(subLines, pageW / 2, y, { align: 'center' });
    y += subLines.length * 6 + 4;
  }

  // Divider accent rule
  doc.setDrawColor(...accentRgb);
  doc.setLineWidth(0.5);
  doc.line(pageW / 2 - 22, y + 2, pageW / 2 + 22, y + 2);
  y += 12;

  // From / To metadata card
  doc.setFillColor(...surfaceRgb);
  doc.setDrawColor(...borderRgb);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin + 8, y, contentW - 16, data.occasionDate ? 24 : 18, 3, 3, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...mutedRgb);
  doc.text(`FOR  ${data.receiverName.toUpperCase()}`, pageW / 2, y + 7.5, { align: 'center' });
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...textRgb);
  doc.text(`With love from ${data.senderName}`, pageW / 2, y + 13.5, { align: 'center' });
  if (data.occasionDate) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...accentRgb);
    doc.text(String(data.occasionDate), pageW / 2, y + 19.5, { align: 'center' });
  }
  y += data.occasionDate ? 34 : 28;

  // Cover hero photo (if available)
  if (loadedPhotos.length > 0 && styleKey !== 'birthday-moodboard') {
    const heroPhoto = loadedPhotos[0];
    const maxBoxW = contentW - 22;
    const maxBoxH = 108;
    const fitted = fitContain(heroPhoto.dims.width, heroPhoto.dims.height, maxBoxW, maxBoxH);
    const frameW = fitted.w + 8;
    const frameH = fitted.h + (heroPhoto.caption ? 16 : 8);
    ensureSpace(frameH + 10);

    const frameX = (pageW - frameW) / 2;
    // Soft polaroid/editorial frame
    doc.setFillColor(...surfaceRgb);
    doc.setDrawColor(...borderRgb);
    doc.setLineWidth(0.4);
    doc.rect(frameX, y, frameW, frameH, 'FD');
    try {
      doc.addImage(heroPhoto.dataUrl, heroPhoto.format, frameX + 4, y + 4, fitted.w, fitted.h, undefined, 'FAST');
    } catch {
      // Skip if image binary fails jsPDF decoding
    }
    if (heroPhoto.caption) {
      doc.setFont('times', 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(...mutedRgb);
      doc.text(doc.splitTextToSize(heroPhoto.caption, frameW - 8)[0] || '', pageW / 2, y + fitted.h + 11, {
        align: 'center',
      });
    }
    y += frameH + 12;
  }

  // Main Personal Message
  if (data.mainMessage) {
    ensureSpace(34);
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...accentRgb);
    doc.text(styleKey === 'love-scrapbook' ? 'A Note From My Heart' : 'Personal Message', margin, y);
    y += 8;

    doc.setFont('times', 'normal');
    doc.setFontSize(11.5);
    doc.setTextColor(...textRgb);
    const msgLines = doc.splitTextToSize(data.mainMessage, contentW - 12);
    const lineH = 6.2;

    // Render across pages cleanly without cutting off text
    let lineIdx = 0;
    while (lineIdx < msgLines.length) {
      const availH = pageH - 26 - y;
      const linesPerChunk = Math.max(2, Math.floor((availH - 12) / lineH));
      const chunk = msgLines.slice(lineIdx, lineIdx + linesPerChunk);
      const boxH = chunk.length * lineH + 12;

      doc.setFillColor(...surfaceRgb);
      doc.setDrawColor(...borderRgb);
      doc.setLineWidth(0.35);
      doc.roundedRect(margin, y, contentW, boxH, 3, 3, 'FD');

      doc.text(chunk, margin + 6, y + 8);
      y += boxH + 10;
      lineIdx += linesPerChunk;

      if (lineIdx < msgLines.length) {
        doc.addPage();
        paintPageBackground();
        y = 24;
      }
    }
  }

  // Template-specific Photo Gallery
  const galleryPhotos = styleKey === 'birthday-moodboard' ? loadedPhotos : loadedPhotos.slice(1);
  if (galleryPhotos.length > 0) {
    ensureSpace(40);
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...accentRgb);
    const heading =
      styleKey === 'birthday-moodboard'
        ? 'Memory Moodboard'
        : styleKey === 'love-scrapbook'
        ? 'Polaroid Memories'
        : 'Captured Moments';
    doc.text(heading, margin, y);
    y += 9;

    if (styleKey === 'birthday-moodboard' || styleKey === 'love-scrapbook') {
      // 2-column collage / polaroid grid
      const colGap = 8;
      const cardW = (contentW - colGap) / 2;
      const imgMaxH = styleKey === 'birthday-moodboard' ? 62 : 58;

      for (let i = 0; i < galleryPhotos.length; i += 2) {
        const pair = galleryPhotos.slice(i, i + 2);
        const cardH = imgMaxH + 20;
        ensureSpace(cardH + 8);

        pair.forEach((photo, colIdx) => {
          const x = margin + colIdx * (cardW + colGap);
          doc.setFillColor(...surfaceRgb);
          doc.setDrawColor(...borderRgb);
          doc.setLineWidth(0.4);
          doc.rect(x, y, cardW, cardH, 'FD');

          // Decorative tape strip for scrapbook feel
          if (styleKey === 'love-scrapbook') {
            doc.setFillColor(...accentSoftRgb);
            doc.rect(x + cardW / 2 - 10, y - 2.5, 20, 5, 'F');
          }

          const innerW = cardW - 8;
          const fitted = fitContain(photo.dims.width, photo.dims.height, innerW, imgMaxH);
          const imgX = x + 4 + (innerW - fitted.w) / 2;
          const imgY = y + 4 + (imgMaxH - fitted.h) / 2;

          try {
            doc.addImage(photo.dataUrl, photo.format, imgX, imgY, fitted.w, fitted.h, undefined, 'FAST');
          } catch {
            // Skip unreadable image
          }

          if (photo.caption) {
            doc.setFont('times', 'italic');
            doc.setFontSize(8.5);
            doc.setTextColor(...mutedRgb);
            const capLines = doc.splitTextToSize(photo.caption, innerW).slice(0, 2);
            doc.text(capLines, x + cardW / 2, y + imgMaxH + 10, { align: 'center' });
          }
        });

        y += cardH + 8;
      }
    } else {
      // Editorial stacked large frames
      for (const photo of galleryPhotos) {
        const maxW = contentW - 16;
        const maxH = 88;
        const fitted = fitContain(photo.dims.width, photo.dims.height, maxW, maxH);
        const frameH = fitted.h + (photo.caption ? 16 : 8);
        ensureSpace(frameH + 10);

        const frameX = (pageW - (fitted.w + 8)) / 2;
        doc.setFillColor(...surfaceRgb);
        doc.setDrawColor(...borderRgb);
        doc.setLineWidth(0.35);
        doc.rect(frameX, y, fitted.w + 8, frameH, 'FD');
        try {
          doc.addImage(photo.dataUrl, photo.format, frameX + 4, y + 4, fitted.w, fitted.h, undefined, 'FAST');
        } catch {
          // Skip unreadable image
        }
        if (photo.caption) {
          doc.setFont('times', 'italic');
          doc.setFontSize(9.5);
          doc.setTextColor(...mutedRgb);
          doc.text(doc.splitTextToSize(photo.caption, fitted.w)[0] || '', pageW / 2, y + fitted.h + 11, {
            align: 'center',
          });
        }
        y += frameH + 10;
      }
    }
  }

  // Timeline / Milestones
  if (data.timeline.length > 0) {
    ensureSpace(30);
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...accentRgb);
    doc.text(styleKey === 'our-love-story' ? 'Chapters of Our Story' : 'Important Dates & Milestones', margin, y);
    y += 9;

    for (const item of data.timeline) {
      const textBody = [item.title, item.text].filter(Boolean).join(' — ');
      const lines = doc.splitTextToSize(textBody, contentW - 42);
      const rowH = Math.max(14, lines.length * 5.2 + 8);
      ensureSpace(rowH + 4);

      doc.setFillColor(...surfaceRgb);
      doc.setDrawColor(...borderRgb);
      doc.roundedRect(margin, y, contentW, rowH, 2.5, 2.5, 'FD');

      doc.setFillColor(...accentSoftRgb);
      doc.roundedRect(margin + 3, y + 3, 28, 8, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...accentRgb);
      doc.text(String(item.date || 'MEMORY').slice(0, 14), margin + 17, y + 8.3, { align: 'center' });

      doc.setFont('times', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(...textRgb);
      doc.text(lines, margin + 35, y + 8);
      y += rowH + 4;
    }
    y += 4;
  }

  // Reasons / Notes
  const listItems = [...data.reasons, ...data.notes];
  if (listItems.length > 0) {
    ensureSpace(26);
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...accentRgb);
    doc.text('Little Notes & Reasons', margin, y);
    y += 8;

    for (const item of listItems) {
      const lines = doc.splitTextToSize(`• ${item}`, contentW - 10);
      const h = lines.length * 5.5 + 3;
      ensureSpace(h + 2);
      doc.setFont('times', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(...textRgb);
      doc.text(lines, margin + 4, y + 4);
      y += h;
    }
    y += 6;
  }

  // Closing Message
  if (data.finalMessage) {
    const lines = doc.splitTextToSize(data.finalMessage, contentW - 16);
    ensureSpace(lines.length * 6 + 24);
    doc.setDrawColor(...accentRgb);
    doc.setLineWidth(0.35);
    doc.line(pageW / 2 - 20, y, pageW / 2 + 20, y);
    y += 9;
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(...textRgb);
    doc.text(lines, pageW / 2, y, { align: 'center' });
    y += lines.length * 6 + 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...accentRgb);
    doc.text(`Always yours, ${data.senderName}`, pageW / 2, y, { align: 'center' });
  }

  // Footers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    drawFooter(p, totalPages);
  }

  const safeSlug = String(data.slug || data.receiverName || 'surprise')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const fileName = `${safeSlug || 'memory'}-keepsake.pdf`;

  doc.save(fileName);
  return { fileName, missingImagesCount, totalPages };
}
