import { NextResponse } from 'next/server';
import db, { parseJob } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  const location = (searchParams.get('location') || '').trim();
  const category = (searchParams.get('category') || '').trim();
  const workplace = (searchParams.get('workplace') || '').trim();
  const limit = Math.min(Math.max(Number(searchParams.get('limit') || 100), 1), 200);
  const rows = db.prepare(`SELECT * FROM jobs
    WHERE (@q = '' OR title LIKE @likeQ OR company LIKE @likeQ OR tags LIKE @likeQ)
      AND (@location = '' OR location LIKE @likeLocation OR workplace LIKE @likeLocation)
      AND (@category = '' OR category = @category)
      AND (@workplace = '' OR workplace = @workplace)
    ORDER BY featured DESC, posted_at DESC LIMIT @limit`).all({ q, likeQ: `%${q}%`, location, likeLocation: `%${location}%`, category, workplace, limit });
  return NextResponse.json({ jobs: rows.map(parseJob), total: rows.length });
}
