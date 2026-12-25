import { hasSupabase } from '../config';
import { getSupabaseServer } from '../supabase/server';

const DEMO_FIELDS = ['id', 'title', 'company', 'company_initials', 'category', 'location',
  'workplace', 'employment_type', 'salary_min', 'salary_max', 'currency', 'description',
  'requirements', 'tags', 'posted_at', 'featured'];

function normalize(row) {
  if (!row) return null;
  return {
    ...row,
    requirements: Array.isArray(row.requirements) ? row.requirements : JSON.parse(row.requirements || '[]'),
    tags: Array.isArray(row.tags) ? row.tags : JSON.parse(row.tags || '[]'),
    featured: Boolean(row.featured),
  };
}

const escapeLike = (value) => value.replace(/[\\%_]/g, (char) => `\\${char}`);

export async function listJobs({ q = '', location = '', category = '', workplace = '', limit = 100 } = {}) {
  const capped = Math.min(Math.max(Number(limit) || 100, 1), 200);

  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    let query = supabase.from('jobs').select('*').order('featured', { ascending: false }).order('posted_at', { ascending: false }).limit(capped);
    if (q) {
      const term = escapeLike(q);
      query = query.or(`title.ilike.%${term}%,company.ilike.%${term}%,tags.cs.${JSON.stringify([q])}`);
    }
    if (location) query = query.or(`location.ilike.%${escapeLike(location)}%,workplace.ilike.%${escapeLike(location)}%`);
    if (category) query = query.eq('category', category);
    if (workplace) query = query.eq('workplace', workplace);
    const { data, error } = await query;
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

export async function jobCounts() {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { count } = await supabase.from('jobs').select('*', { count: 'exact', head: true });
    const { count: fresh } = await supabase
      .from('jobs')
      .select('*', { count: 'exact', head: true })
      .gte('posted_at', new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10));
    return { total: count || 0, lastWeek: fresh || 0 };
  }
  const { default: db } = await import('../db');
  const total = db.prepare('SELECT COUNT(*) AS c FROM jobs').get().c;
  const lastWeek = db.prepare("SELECT COUNT(*) AS c FROM jobs WHERE posted_at >= date('now', '-7 days')").get().c;
  return { total, lastWeek };
}

export { DEMO_FIELDS };
