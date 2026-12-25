import { NextResponse } from 'next/server';
import { addSavedJob, listSavedJobIds, removeSavedJob } from '../../../lib/data/saved';
import { currentUser } from '../../../lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ savedIds: [] });
  try {
    return NextResponse.json({ savedIds: await listSavedJobIds(user.id) });
  } catch (error) {
    console.error('Saved jobs lookup failed:', error);
    return NextResponse.json({ savedIds: [] });
  }
}

export async function POST(request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Log in to save jobs.' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const jobId = String(body?.jobId || '').trim();
  if (!jobId) return NextResponse.json({ error: 'A job id is required.' }, { status: 400 });

  try {
    if (body.saved === false) await removeSavedJob(user.id, jobId);
    else await addSavedJob(user.id, jobId);
    return NextResponse.json({ ok: true, savedIds: await listSavedJobIds(user.id) });
  } catch (error) {
    console.error('Saving job failed:', error);
    return NextResponse.json({ error: 'We couldn’t update your saved jobs right now.' }, { status: 500 });
  }
}
