import { AppError, sanitizeText } from './errors.js';

export const extractGuestSessionId = (req, body = null) => {
  const headerVal = req?.headers?.['x-guest-session'];
  const raw = headerVal || body?.guestSessionId || '';
  const clean = sanitizeText(String(raw)).slice(0, 100);
  return clean || null;
};

export const assertSurpriseOwnerOrGuest = (surprise, user, guestSessionId) => {
  if (!surprise) {
    throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
  }

  if (surprise.user_id) {
    if (!user) {
      throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    }
    if (surprise.user_id !== user.id) {
      throw new AppError(403, 'Forbidden', 'FORBIDDEN');
    }
    return { mode: 'user', userId: user.id };
  }

  // Guest-created draft (user_id is null) — require matching stored guestSessionId.
  // Never allow an arbitrary authenticated user to access/claim an unowned draft without proof.
  const storedGuestId = surprise.guest_session_id || surprise.config?.guestSessionId || null;
  if (guestSessionId && storedGuestId && storedGuestId === guestSessionId) {
    return { mode: 'guest', guestSessionId };
  }

  if (!user && !guestSessionId) {
    throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
  }

  throw new AppError(403, 'Forbidden', 'FORBIDDEN');
};
