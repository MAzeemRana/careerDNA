import { NextResponse } from 'next/server';
import db from '../../../lib/db';

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body || !body.jobId || !body.fullName?.trim() || !body.email?.trim()) {
    return NextResponse.json({ error: 'Job, name, and email are required.' }, { status: 400 });
  }
  const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(body.jobId);
  if (!job) return NextResponse.json({ error: 'This job is no longer available.' }, { status: 404 });
  const email = body.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  const result = db.prepare('INSERT INTO applications (job_id, full_name, email, cover_note) VALUES (?, ?, ?, ?)').run(body.jobId, body.fullName.trim(), email, (body.coverNote || '').trim());
  return NextResponse.json({ ok: true, applicationId: result.lastInsertRowid }, { status: 201 });
}
