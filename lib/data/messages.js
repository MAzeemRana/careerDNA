import { hasSupabase } from '../config';
import { getSupabaseServer } from '../supabase/server';

export async function submitApplication({ jobId, userId, fullName, email, coverNote }) {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { data, error } = await supabase
      .from('applications')
      .insert({ job_id: jobId, user_id: userId ?? null, full_name: fullName, email, cover_note: coverNote })
      .select('id')
      .single();
    if (error) throw error;
    return data.id;
  }
  const { default: db } = await import('../db');
  const result = db
    .prepare('INSERT INTO applications (job_id, user_id, full_name, email, cover_note) VALUES (?, ?, ?, ?, ?)')
    .run(jobId, userId ?? null, fullName, email, coverNote);
  return Number(result.lastInsertRowid);
}

export async function submitContactMessage({ fullName, email, phone, subject, message }) {
  if (hasSupabase()) {
    const supabase = await getSupabaseServer();
    const { error } = await supabase.from('contact_messages').insert({ full_name: fullName, email, phone, subject, message });
    if (error) throw error;
    return;
  }
  const { default: db } = await import('../db');
  db.prepare('INSERT INTO contact_messages (full_name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)')
    .run(fullName, email, phone, subject, message);
}
