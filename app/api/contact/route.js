import { NextResponse } from 'next/server';
import { submitContactMessage } from '../../../lib/data/messages';
import { normalizeEmail, validEmail } from '../../../lib/auth';
import { clientKey, rateLimit } from '../../../lib/rate-limit';

export async function POST(request) {
  const limited = rateLimit(clientKey(request, 'contact'), { limit: 5, windowMs: 300_000 });
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Too many messages at once. Try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfter) } },
    );
  }

  const body = await request.json().catch(() => null);
  const fullName = String(body?.fullName || '').trim();
  const email = normalizeEmail(body?.email);
  const phone = String(body?.phone || '').trim().slice(0, 40);
  const subject = String(body?.subject || '').trim().slice(0, 80);
  const message = String(body?.message || '').trim();

  if (!fullName || fullName.length > 100) return NextResponse.json({ error: 'Enter your name.' }, { status: 400 });
  if (!validEmail(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  if (message.length < 10) return NextResponse.json({ error: 'Add a message of at least 10 characters.' }, { status: 400 });
  if (message.length > 4000) return NextResponse.json({ error: 'Keep your message under 4,000 characters.' }, { status: 400 });

  try {
    await submitContactMessage({ fullName, email, phone, subject, message });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error('Contact message failed:', error);
    return NextResponse.json({ error: 'We couldn’t send your message right now.' }, { status: 500 });
  }
}
