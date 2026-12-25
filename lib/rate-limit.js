// Per-instance sliding window. On serverless each instance keeps its own
// counters, so this is a speed bump against casual abuse, not a hard limit.
const buckets = new Map();

export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((at) => now - at < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [id, times] of buckets) {
      if (!times.some((at) => now - at < windowMs)) buckets.delete(id);
    }
  }
  return { ok: true };
}

export function clientKey(request, scope) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0].trim() || request.headers.get('x-real-ip') || 'local';
  return `${scope}:${ip}`;
}
