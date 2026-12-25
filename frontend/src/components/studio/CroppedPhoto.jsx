import React from 'react';
import { normalizeCropData } from '../../lib/templatePhotoSlots';

export function getCroppedImageStyle(crop, extraStyle = {}) {
  const { x, y, zoom } = normalizeCropData(crop);
  return {
    objectFit: 'cover',
    objectPosition: `${x}% ${y}%`,
    ...(zoom > 1
      ? {
          transform: `scale(${zoom})`,
          transformOrigin: `${x}% ${y}%`,
        }
      : {}),
    ...extraStyle,
  };
}

/**
 * Shared cropped photo renderer so the crop editor, live studio preview,
 * and published keepsake page render identical framing, zoom, and position.
 */
const CroppedPhoto = ({
  src,
  alt = 'Memory',
  crop = null,
  className = 'w-full h-full object-cover',
  style = {},
  loading = 'lazy',
  ...rest
}) => {
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      style={getCroppedImageStyle(crop, style)}
      {...rest}
    />
  );
};

export default CroppedPhoto;
