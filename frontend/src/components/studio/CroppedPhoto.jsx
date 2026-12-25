import React from 'react';
import { normalizeCropData, getPhotoShapeStyle } from '../../lib/templatePhotoSlots';

export function getCroppedImageStyle(crop, extraStyle = {}) {
  const { x, y, zoom, rotate, shape } = normalizeCropData(crop);
  const transforms = [];
  if (zoom > 1) transforms.push(`scale(${zoom})`);
  if (rotate) transforms.push(`rotate(${rotate}deg)`);
  const shapeStyle = getPhotoShapeStyle(shape);

  return {
    objectFit: 'cover',
    objectPosition: `${x}% ${y}%`,
    ...(transforms.length > 0
      ? {
          transform: transforms.join(' '),
          transformOrigin: `${x}% ${y}%`,
        }
      : {}),
    ...shapeStyle,
    ...extraStyle,
  };
}

/**
 * Shared cropped photo renderer so the crop editor, live studio preview,
 * and published keepsake page render identical framing, zoom, rotation,
 * shape mask, and position.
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
