import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSlotSpecForTemplate,
  normalizeCropData,
  parseAspectRatio,
} from '../src/lib/templatePhotoSlots.js';

test('parseAspectRatio parses presets, ratios, and numeric values safely', () => {
  assert.equal(parseAspectRatio('1:1'), 1);
  assert.equal(parseAspectRatio('4:3'), 4 / 3);
  assert.equal(parseAspectRatio('16:9'), 16 / 9);
  assert.equal(parseAspectRatio('3/4'), 3 / 4);
  assert.equal(parseAspectRatio(2), 2);
  assert.equal(parseAspectRatio('invalid'), 1);
  assert.equal(parseAspectRatio(null), 1);
});

test('normalizeCropData clamps coordinates, zoom, rotation, and shape', () => {
  const norm = normalizeCropData({
    x: 150,
    y: -20,
    zoom: 5,
    rotate: -90,
    shape: 'unknown-shape',
    aspect: '3:4',
  });
  assert.equal(norm.x, 100);
  assert.equal(norm.y, 0);
  assert.equal(norm.zoom, 3);
  assert.equal(norm.rotate, 270);
  assert.equal(norm.shape, 'default');
  assert.equal(norm.aspect, '3:4');
  assert.equal(norm.ratio, 3 / 4);
});

test('getSlotSpecForTemplate returns template-specific slots and wraps safely', () => {
  const slot = getSlotSpecForTemplate('anniversary-our-love-story-149', 0);
  assert.equal(slot.aspect, '3:4');
  assert.ok(slot.label.includes('Hero Polaroid 1'));

  const fallback = getSlotSpecForTemplate('non-existent-template', 0);
  assert.equal(fallback.aspect, '4:3');
  assert.equal(fallback.label, 'Memory Frame');
});
