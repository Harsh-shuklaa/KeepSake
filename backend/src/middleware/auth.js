import { AppError } from '../lib/errors.js';
import { supaAuthRequest, supaRest } from '../lib/supabaseAdmin.js';

const extractBearer = (req) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
};

export async function optionalAuth(req) {
  const token = extractBearer(req);
  if (!token) return null;
  try {
    const user = await supaAuthRequest('user', { token });
    return user?.id ? { ...user, accessToken: token } : null;
  } catch {
    return null;
  }
}

export async function requireAuth(req) {
  const token = extractBearer(req);
  if (!token) {
    throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
  }
  const user = await supaAuthRequest('user', { token });
  if (!user?.id) {
    throw new AppError(401, 'Invalid or expired token', 'UNAUTHORIZED');
  }
  return { ...user, accessToken: token };
}

export async function requireAdmin(req) {
  const user = await requireAuth(req);
  const rows = await supaRest(`admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=role`);
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new AppError(403, 'Admin privileges required', 'FORBIDDEN');
  }
  return { ...user, adminRole: rows[0].role };
}
