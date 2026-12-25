import { hasSupabase } from '../config';
import { getSupabaseServer } from '../supabase/server';

export async function listSavedJobIds(userId) {
  if (!userId) return [];
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase.from('saved_jobs').select('job_id').eq('user_id', userId);
    if (error) throw error;
    return (data || []).map((row) => row.job_id);
  }
  const { default: db } = await import('../db');
  return db.prepare('SELECT job_id FROM saved_jobs WHERE user_id = ?').all(userId).map((row) => row.job_id);
}

export async function addSavedJob(userId, jobId) {
  if (!userId) return;
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.from('saved_jobs').upsert({ user_id: userId, job_id: jobId }, { onConflict: 'user_id,job_id' });
    if (error) throw error;
    return;
  }
  const { default: db } = await import('../db');
  db.prepare('INSERT OR IGNORE INTO saved_jobs (user_id, job_id) VALUES (?, ?)').run(userId, jobId);
}

export async function removeSavedJob(userId, jobId) {
  if (!userId) return;
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.from('saved_jobs').delete().eq('user_id', userId).eq('job_id', jobId);
    if (error) throw error;
    return;
  }
  const { default: db } = await import('../db');
  db.prepare('DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?').run(userId, jobId);
}
