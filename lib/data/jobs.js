import { hasSupabase } from '../config';
import { getSupabaseServer } from '../supabase/server';

function normalize(row) {
  if (!row) return null;
  return {
    ...row,
    requirements: Array.isArray(row.requirements) ? row.requirements : JSON.parse(row.requirements || '[]'),
    tags: Array.isArray(row.tags) ? row.tags : JSON.parse(row.tags || '[]'),
    featured: Boolean(row.featured),
    is_demo: Boolean(row.is_demo),
  };
}

const escapeLike = (value) => value.replace(/[\\%_]/g, (char) => `\\${char}`);
const clampLimit = (limit) => Math.min(Math.max(Number(limit) || 100, 1), 200);

export async function listJobs({ q = '', location = '', category = '', workplace = '', limit = 100 } = {}) {
  const capped = clampLimit(limit);

  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.rpc('search_jobs', {
      p_query: q,
      p_location: location,
      p_category: category,
      p_workplace: workplace,
      p_limit: capped,
    });
    if (error) throw error;
    return (data || []).map(normalize);
  }

  const { default: db } = await import('../db');
  const rows = db.prepare(`SELECT * FROM jobs
    WHERE (@q = '' OR title LIKE @likeQ ESCAPE '\\' OR company LIKE @likeQ ESCAPE '\\' OR tags LIKE @likeQ ESCAPE '\\')
      AND (@location = '' OR location LIKE @likeLocation ESCAPE '\\' OR workplace LIKE @likeLocation ESCAPE '\\')
      AND (@category = '' OR category = @category)
      AND (@workplace = '' OR workplace = @workplace)
    ORDER BY featured DESC, posted_at DESC LIMIT @limit`).all({
    q,
    likeQ: `%${escapeLike(q)}%`,
    location,
    likeLocation: `%${escapeLike(location)}%`,
    category,
    workplace,
    limit: capped,
  });
  return rows.map(normalize);
}

export async function getJob(id) {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.from('jobs').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return normalize(data);
  }
  const { default: db } = await import('../db');
  return normalize(db.prepare('SELECT * FROM jobs WHERE id = ?').get(id));
}
