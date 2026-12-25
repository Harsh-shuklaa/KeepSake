export const SUPPORTED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const ALLOWED_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024; // 15MB raw selection limit
export const MAX_UPLOAD_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB Supabase upload limit
export const MIN_IMAGE_DIMENSION = 40;
export const MAX_IMAGE_DIMENSION = 12000;
const TARGET_MAX_DIMENSION = 1600;
const SKIP_COMPRESSION_BYTES = 350 * 1024; // 350KB

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No image file was selected.' };
  }
  const mime = String(file.type || '').toLowerCase();
  if (!SUPPORTED_IMAGE_MIME_TYPES.has(mime)) {
    return {
      valid: false,
      error: `"${file.name || 'Selected file'}" is not a supported format. Please choose a JPG, PNG, or WebP image.`,
    };
  }
  if (!file.size || file.size <= 0) {
    return {
      valid: false,
      error: `"${file.name || 'Selected file'}" appears to be empty.`,
    };
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    return {
      valid: false,
      error: `"${file.name || 'Selected file'}" exceeds 15MB. Please choose a smaller photo.`,
    };
  }
  return { valid: true, error: '' };
}

async function decodeImageWithOrientation(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.(),
      };
    } catch {
      // Fall back to HTMLImageElement if createImageBitmap options are unsupported
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`"${file.name || 'Selected file'}" could not be decoded as a valid image.`));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Validates dimensions and optimizes large JPEG/PNG/WebP images client-side
 * without mutating the original File object.
 */
export async function optimizeImageFile(file, options = {}) {
  const {
    maxDimension = TARGET_MAX_DIMENSION,
    maxUploadBytes = MAX_UPLOAD_IMAGE_BYTES,
    quality = 0.85,
  } = options;

  const check = validateImageFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const decoded = await decodeImageWithOrientation(file);
  try {
    const { source, width, height } = decoded;
    if (!width || !height) {
      throw new Error(`"${file.name || 'Selected file'}" has invalid image dimensions.`);
    }
    if (width < MIN_IMAGE_DIMENSION || height < MIN_IMAGE_DIMENSION) {
      throw new Error(
        `"${file.name || 'Selected file'}" is too small (${width}x${height}px). Please choose a photo at least ${MIN_IMAGE_DIMENSION}px wide.`
      );
    }
    if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
      throw new Error(
        `"${file.name || 'Selected file'}" is too large (${width}x${height}px). Maximum supported dimension is ${MAX_IMAGE_DIMENSION}px.`
      );
    }

    const needsResize = width > maxDimension || height > maxDimension;
    const isAlreadyOptimized = !needsResize && file.size <= SKIP_COMPRESSION_BYTES;

    if (isAlreadyOptimized) {
      return {
        file,
        width,
        height,
        originalSize: file.size,
        optimizedSize: file.size,
        wasCompressed: false,
      };
    }

    const scale = needsResize ? Math.min(maxDimension / width, maxDimension / height) : 1;
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is unavailable in this browser.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    // Keep PNG for PNGs (preserves transparency) unless it still exceeds maxUploadBytes,
    // otherwise encode WebP/JPEG at high quality.
    const originalMime = String(file.type || 'image/jpeg').toLowerCase();
    let outputMime = originalMime === 'image/png' ? 'image/png' : originalMime === 'image/webp' ? 'image/webp' : 'image/jpeg';
    let currentQuality = quality;
    let blob = await canvasToBlob(canvas, outputMime, currentQuality);

    // If PNG is still large (> maxUploadBytes or > original when not resized), try WebP
    if (outputMime === 'image/png' && blob && (blob.size > maxUploadBytes || (!needsResize && blob.size >= file.size))) {
      const webpBlob = await canvasToBlob(canvas, 'image/webp', 0.88);
      if (webpBlob && webpBlob.size < blob.size) {
        blob = webpBlob;
        outputMime = 'image/webp';
      }
    }

    // Step down quality if still above Supabase upload limit
    while (blob && blob.size > maxUploadBytes && currentQuality > 0.45) {
      currentQuality = Math.max(0.45, currentQuality - 0.12);
      if (outputMime === 'image/png') outputMime = 'image/jpeg';
      blob = await canvasToBlob(canvas, outputMime, currentQuality);
    }

    if (!blob) {
      throw new Error(`Could not process "${file.name || 'image'}". Please try another file.`);
    }

    // If we didn't resize and the re-encoded blob isn't smaller than the original (and original fits), keep original
    if (!needsResize && blob.size >= file.size && file.size <= maxUploadBytes) {
      return {
        file,
        width,
        height,
        originalSize: file.size,
        optimizedSize: file.size,
        wasCompressed: false,
      };
    }

    if (blob.size > maxUploadBytes) {
      throw new Error(
        `"${file.name || 'Selected file'}" is still larger than 5MB after optimization. Please choose a smaller image.`
      );
    }

    const ext = outputMime === 'image/png' ? 'png' : outputMime === 'image/webp' ? 'webp' : 'jpg';
    const baseName = String(file.name || 'photo').replace(/\.[^.]+$/, '');
    const optimizedFile = new File([blob], `${baseName}.${ext}`, {
      type: outputMime,
      lastModified: Date.now(),
    });

    return {
      file: optimizedFile,
      width: targetWidth,
      height: targetHeight,
      originalSize: file.size,
      optimizedSize: optimizedFile.size,
      wasCompressed: true,
    };
  } finally {
    decoded.cleanup?.();
  }
}
