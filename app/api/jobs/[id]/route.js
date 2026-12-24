import { NextResponse } from 'next/server';
import db, { parseJob } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { id } = await params;
  const job = parseJob(db.prepare('SELECT * FROM jobs WHERE id = ?').get(id));
  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  return NextResponse.json({ job });
}
