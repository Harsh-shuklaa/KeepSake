import {
  decodeSlugSafe,
  evaluateSurpriseVisibility,
  fetchSurpriseFromSupabase,
  renderFallbackOgPng,
  renderFallbackOgSvg,
} from './_ogHelpers.js';

export default async function handler(req, res) {
  const rawSlug = req.query?.slug || '';
  const slug = decodeSlugSafe(Array.isArray(rawSlug) ? rawSlug[0] : rawSlug);
  const format = String(req.query?.format || 'png').toLowerCase();

  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (!slug) {
    res.setHeader('Cache-Control', 'no-store');
    if (format === 'svg') {
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      return res.status(404).send(renderFallbackOgSvg({}));
    }
    res.setHeader('Content-Type', 'image/png');
    return res.status(404).send(renderFallbackOgPng({}));
  }

  try {
    const { row, occasionSlug } = await fetchSurpriseFromSupabase(slug);
    const visibility = evaluateSurpriseVisibility(row);

    if (!visibility.allowed) {
      res.setHeader('Cache-Control', 'no-store');
      if (format === 'svg') {
        res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
        return res.status(visibility.status).send(renderFallbackOgSvg({}));
      }
      res.setHeader('Content-Type', 'image/png');
      return res.status(visibility.status).send(renderFallbackOgPng({}));
    }

    const occasion = occasionSlug || row.config?.occasion || 'default';
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    if (format === 'svg') {
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      return res.status(200).send(
        renderFallbackOgSvg({
          senderName: row.sender_name || row.config?.senderName,
          receiverName: row.receiver_name || row.config?.receiverName,
          occasion,
        })
      );
    }
    res.setHeader('Content-Type', 'image/png');
    return res.status(200).send(renderFallbackOgPng({ occasion }));
  } catch (err) {
    console.error('[OG Image] Failed to generate fallback image:', err?.message || err);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'image/png');
    return res.status(200).send(renderFallbackOgPng({}));
  }
}
