import { NextResponse } from 'next/server';
import { normalizeEmail, validEmail } from '../../../../lib/auth';
import { hasSupabase } from '../../../../lib/config';
import { clientKey, rateLimit } from '../../../../lib/rate-limit';
import { getSupabaseServer } from '../../../../lib/supabase/server';

export async function POST(request) {
  const limited = rateLimit(clientKey(request, 'reset'), { limit: 5, windowMs: 300_000 });
  if (!limited.ok) {
    return NextResponse.json({ error: 'Too many requests. Try again in a few minutes.' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  if (!validEmail(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });

  if (!hasSupabase()) {
    return NextResponse.json({
      ok: true,
      notice: 'Password reset needs Supabase auth. On the local SQLite driver, accounts live in this file only — there is no email to send a link to.',
    });
  }

  const supabase = await getSupabaseServer();
  const origin = new URL(request.url).origin;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    console.error('Password reset failed:', error);
    return NextResponse.json({ error: 'We couldn’t send that reset link right now.' }, { status: 500 });
  }

  // Always the same answer, so this cannot be used to test which emails exist.
  return NextResponse.json({ ok: true, notice: 'If an account exists for that address, a reset link is on its way.' });
}
