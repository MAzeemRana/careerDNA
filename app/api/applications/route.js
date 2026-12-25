import { NextResponse } from 'next/server';
import { getJob } from '../../../lib/data/jobs';
import { submitApplication } from '../../../lib/data/messages';
import { normalizeEmail, validEmail } from '../../../lib/auth';
import { clientKey, rateLimit } from '../../../lib/rate-limit';
import { currentUser } from '../../../lib/session';

export async function POST(request) {
  const limited = rateLimit(clientKey(request, 'apply'), { limit: 8, windowMs: 300_000 });
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Too many applications at once. Try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfter) } },
    );
  }

  const body = await request.json().catch(() => null);
  const fullName = String(body?.fullName || '').trim();
  const email = normalizeEmail(body?.email);
  const jobId = String(body?.jobId || '').trim();
  const coverNote = String(body?.coverNote || '').trim().slice(0, 4000);

  if (!jobId || !fullName || !email) {
    return NextResponse.json({ error: 'Job, name, and email are required.' }, { status: 400 });
  }
  if (!validEmail(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });

  try {
    const job = await getJob(jobId);
    if (!job) return NextResponse.json({ error: 'This job is no longer available.' }, { status: 404 });

    const user = await currentUser();
    const applicationId = await submitApplication({
      jobId,
      userId: user?.id ?? null,
      fullName,
      email,
      coverNote,
    });
    return NextResponse.json({ ok: true, applicationId }, { status: 201 });
  } catch (error) {
    console.error('Application failed:', error);
    return NextResponse.json({ error: 'We couldn’t send your application right now.' }, { status: 500 });
  }
}
